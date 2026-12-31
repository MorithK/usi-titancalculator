
import Decimal from "decimal.js";
import { calculateCostToLevel } from "@/utils/upgradeMath";
import type { CoreLoadout } from "@/lib/saveImport/extractors/corePlanning";
import { settleResourceCheckpoint } from "./resourceCheckpointActions";
import type { PlayerSnapshot } from "@/types/playerWorkspace";
import type { WorkspacePurchaseDefinitions } from "@/lib/workspace/core/workspacePurchasePreview";

/**
 * Changes the simulated level of an equipped Titan component.
 *
 * This is a manual adjustment, not a purchase:
 * no resources are deducted.
 *
 * Returns the original snapshot when the requested
 * change is invalid, unnecessary, or targets an empty slot.
 */
export function setTitanComponentLevel(
  snapshot: PlayerSnapshot,
  slotNumber: number,
  level: number
): PlayerSnapshot {
  if (
    !Number.isSafeInteger(slotNumber) ||
    !Number.isSafeInteger(level) ||
    level < 0 ||
    level > 2147483647
  ) {
    return snapshot;
  }

  const component = snapshot.titanComponents.find(
    item => item.slotNumber === slotNumber
  );

  if (!component || component.level === level) {
    return snapshot;
  }

  return {
    ...snapshot,
    titanComponents: snapshot.titanComponents.map(item =>
      item.slotNumber === slotNumber
        ? { ...item, level }
        : item
    )
  };
}

const D = Decimal.clone({ precision: 50 });

/** The complete cumulative cost of the installed levels is returned on removal.
 * This also provides the hypothetical refund shown in Planning mode.
 */
export function titanRefundCost(definition: {base_cost: string | number; scale: string | number}, level: number): string {
  // Protect the UI from unbounded work after arbitrary manual level edits.
  if (!Number.isSafeInteger(level) || level < 0 || level > 10000) throw Error("Cannot calculate a refund for this level (maximum supported: 10,000).");
  return calculateCostToLevel(String(definition.base_cost), String(definition.scale), 0, level);
}

/** Validate the entire proposed layout before refunding or changing a slot.
 * Simultaneous layout application avoids false duplicate-utility rejections.
 * Omitted entries are unchanged; null explicitly removes an optional utility.
 */
function applyTitanLayout(
  snapshot: PlayerSnapshot,
  changes: ReadonlyMap<number, number | null>,
  definitions: WorkspacePurchaseDefinitions,
  atMs?: number
): PlayerSnapshot {
  const surface = snapshot.progression.regions.find(r => r.regionId === 1);
  if (!surface) throw Error("Surface progression is missing.");
  const existing = new Map(snapshot.titanComponents.map(item => [item.slotNumber, item]));
  const proposed = new Map(existing);
  const refunds = new Map<number, Decimal>();

  for (const [slotNumber, componentId] of changes) {
    const slot = definitions.titanSlots.find(s => s.slot_number === slotNumber);
    const def = definitions.titan.find(d => d.core_upgrade_id === componentId);
    if (!slot || (componentId === null && slot.component_type !== "Utility") ||
        (componentId !== null && (!def || def.component_type !== slot.component_type ||
          def.sector_unlock > surface.currentRunHighest || !def.game_component_id || !def.game_upgrade_prefix))) {
      throw Error("Invalid or locked Titan component in slot " + slotNumber + ".");
    }
    const old = existing.get(slotNumber);
    if ((old?.coreUpgradeId ?? null) === componentId) continue;
    if (old) {
      const oldDef = definitions.titan.find(d => d.core_upgrade_id === old.coreUpgradeId);
      if (!oldDef) throw Error("Missing refund definition for " + old.name);
      const amount = new D(titanRefundCost(oldDef, old.level));
      if (!snapshot.resources.some(r => r.resourceTypeId === oldDef.resource_type_id))
        throw Error("Missing resource balance for " + old.name);
      refunds.set(oldDef.resource_type_id, (refunds.get(oldDef.resource_type_id) ?? new D(0)).plus(amount));
    }
    if (!def || componentId === null) proposed.delete(slotNumber);
    else proposed.set(slotNumber, {
      slotNumber, coreUpgradeId: componentId, name: def.core_upgrade_name, level: 0,
      gameSaveKey: def.game_upgrade_prefix! + String(slotNumber-1)
    });
  }

  const utilities = [...proposed.values()].filter(c => c.slotNumber >= 6).map(c => c.coreUpgradeId);
  if (utilities.length !== new Set(utilities).size) throw Error("Titan utilities must be distinct.");
  if ([...changes].every(([slot,id]) => (existing.get(slot)?.coreUpgradeId ?? null) === id)) return snapshot;
  const settled = atMs === undefined ? snapshot : settleResourceCheckpoint(snapshot, Math.max(atMs, snapshot.resourcesAsOfMs ?? atMs));
  return {
    ...settled,
    appliedCoreLoadoutId: undefined,
    resources: settled.resources.map(r => refunds.has(r.resourceTypeId) ?
      {...r, amount: new D(r.amount).plus(refunds.get(r.resourceTypeId)!).toString()} : r),
    titanComponents: [...proposed.values()].sort((a,b) => a.slotNumber-b.slotNumber)
  };
}

/** Manual equipment changes refund the outgoing levels and start the replacement
 * at level zero. Purchasing remains an explicit simulation action.
 */
export function setTitanEquipment(
  snapshot: PlayerSnapshot,
  slotNumber: number,
  componentId: number | null,
  definitions: WorkspacePurchaseDefinitions,
  atMs?: number
): PlayerSnapshot {
  return applyTitanLayout(snapshot, new Map([[slotNumber, componentId]]), definitions, atMs);
}

/** Combat presets never touch utilities; main presets represent all Core slots.
 * Saved milestone/targeting and element configuration is retained in each
 * imported preset; current calculations change only equipment and its levels.
 */
export function applyTitanLoadout(
  snapshot: PlayerSnapshot,
  loadout: CoreLoadout,
  definitions: WorkspacePurchaseDefinitions,
  atMs?: number
): PlayerSnapshot {
  const changes = new Map<number, number | null>();
  for (const slot of loadout.slots) {
    if (changes.has(slot.slotNumber) || slot.slotNumber < 1 || slot.slotNumber > (loadout.kind === "combat" ? 5 : 7))
      throw Error("Invalid loadout slot layout.");
    const matches = definitions.titan.filter(def => def.game_component_id === slot.gameComponentId);
    if (matches.length !== 1) throw Error("Unknown or ambiguous Titan component: " + slot.gameComponentId);
    changes.set(slot.slotNumber, matches[0].core_upgrade_id);
  }
  if ([1,2,3,4,5].some(n => !changes.has(n))) throw Error("Incomplete Titan loadout.");
  if (loadout.kind === "main") {
    for (const slot of [6,7]) if (!changes.has(slot)) changes.set(slot,null);
  }
  const updated = applyTitanLayout(snapshot, changes, definitions, atMs);
  // Even two presets with exactly the same equipment may have different
  // milestone selections/element layouts. Keep the chosen preset identity.
  if (updated === snapshot && snapshot.appliedCoreLoadoutId === loadout.id) return snapshot;
  return {...updated, appliedCoreLoadoutId: loadout.id};
}
