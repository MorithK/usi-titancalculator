// Resource-funded Crew, Compute and Reactor upgrades use system upgrade tables.
// Legacy Crew DTO/RPC names are retained for compatibility; Humanity/Corruption
// point purchases and Spliced Crew rank allocations are separate systems.
import Decimal from "decimal.js";
import type { ImportDefinitions } from "./importDefinitions";
import type { MappedResource } from "./resourceMapping";
import type { ImportedTitanComponent } from "./extractors/titanComponents";
import type { ImportedCrewUpgrade } from "./extractors/crewUpgrades";
import type { ImportedWarps } from "./extractors/warps";

export interface ImportChange {
  category: string;
  key: string;
  label: string;
  previous: string | null;
  incoming: string;
  status: "increase" | "decrease" | "unchanged" | "new" | "changed";
}

function classify(previous: string | null, incoming: string): ImportChange["status"] {
  if (previous === null) return "new";
  try {
    const a = new Decimal(previous);
    const b = new Decimal(incoming);
    if (a.isFinite() && b.isFinite()) {
      if (b.gt(a)) return "increase";
      if (b.lt(a)) return "decrease";
      return "unchanged";
    }
  } catch { /* values may be symbolic, e.g. a tethered Warp */ }
  return previous === incoming ? "unchanged" : "changed";
}

function item(category: string, key: string, label: string, previous: string | null, incoming: string): ImportChange {
  return { category, key, label, previous, incoming, status: classify(previous, incoming) };
}

export function buildImportChanges(
  resources: MappedResource[],
  titan: ImportedTitanComponent[],
  crew: ImportedCrewUpgrade[],
  warps: ImportedWarps,
  defs: ImportDefinitions
): ImportChange[] {
  const changes: ImportChange[] = [];
  for (const resource of resources) {
    changes.push(item("Resources", resource.gameResourceKey, resource.resourceName,
      resource.currentAmount, resource.amount));
  }
  
  /**
   * Compare Titan equipment across all physical slots.
   *
   * Imported snapshots may omit unequipped utilities, but
   * the comparison must still detect components removed
   * from the player's existing database state.
   *
   * Absence of an optional utility is represented as "Empty"
   * in the preview rather than inventing an equipped component.
   */
  const currentComponents = new Map(
    defs.current.components.map(component => [
      component.slot_number,
      component
    ])
  );
  
  const incomingComponents = new Map(
    titan.map(component => [
      component.slotNumber,
      component
    ])
  );
  
  const coreNames = new Map(
    defs.core.map(component => [
      component.core_upgrade_id,
      component.core_upgrade_name
    ])
  );
  
  /**
   * Compare all seven Titan slots.
   *
   * Slot configuration is currently fixed by the game save's
   * physical slot numbering. The database importer separately
   * validates that all five permanent slots are present.
   */
  for (const slotNumber of [1, 2, 3, 4, 5, 6, 7]) {
  
    const old = currentComponents.get(slotNumber);
    const incoming = incomingComponents.get(slotNumber);
  
    const oldId = old?.core_upgrade_id ?? null;
    const incomingId = incoming?.coreUpgradeId ?? null;
  
    /**
     * Resolve component names for the comparison.
     *
     * An absent component is displayed as Empty.
     * This ensures unequipping a utility is visible before
     * the imported game state overwrites the database state.
     */
    const oldName = oldId === null
      ? "Empty"
      : coreNames.get(oldId) ?? String(oldId);
  
    const incomingName = incoming?.name ?? "Empty";
  
    if (oldId !== incomingId) {
      changes.push(item(
        "Titan Components",
        `slot-type-${slotNumber}`,
        `Slot ${slotNumber} equipped`,
        oldName,
        incomingName
      ));
    }
  
    /**
     * Empty slots have level zero.
     *
     * Compare levels independently so that reintegration
     * resets and component upgrades remain visible.
     */
    const oldLevel = old?.current_level ?? 0;
    const incomingLevel = incoming?.level ?? 0;
  
    changes.push(item(
      "Titan Components",
      `slot-level-${slotNumber}`,
      `Slot ${slotNumber} level`,
      old ? String(oldLevel) : null,
      String(incomingLevel)
    ));
  }

  const currentCrew = new Map(defs.current.crew.map(x => [x.system_upgrade_id, x.current_level]));
  for (const incoming of crew) {
    const old = currentCrew.get(incoming.crewUpgradeId);
    changes.push(item("Crew / Compute / Reactor", incoming.saveName, incoming.name,
      old === undefined ? null : String(old), String(incoming.level)));
  }
  const warpRefs = new Map(defs.warps.map(x => [x.warp_name, x.warp_id]));
  const currentWarps = new Map(defs.current.warps.map(x => [x.warp_id, x]));
  for (const incoming of warps.warps) {
    const old = currentWarps.get(warpRefs.get(incoming.warpName) ?? -1);
    changes.push(item("Warps", `max-${incoming.warpName}`, `${incoming.warpName} max difficulty`,
      old ? String(old.max_difficulty) : null, String(incoming.maxDifficulty)));
    changes.push(item("Warps", `skein-${incoming.warpName}`, `${incoming.warpName} Skein`,
      old ? String(old.current_skein) : null, incoming.currentSkein));
    changes.push(item("Warps", `unlocked-${incoming.warpName}`, `${incoming.warpName} unlocked`,
      old ? String(old.unlocked) : null, String(incoming.unlocked)));
  }
  const nodeIds = new Map(defs.nodes.map(x => [x.save_name, x.warp_node_id]));
  const currentNodes = new Map(defs.current.nodes.map(x => [x.warp_node_id, x]));
  for (const incoming of warps.nodes) {
    const old = currentNodes.get(nodeIds.get(incoming.saveName) ?? -1);
    changes.push(item("Warp Nodes", incoming.saveName, incoming.saveName,
      old ? String(old.current_level) : null, String(incoming.level)));
  }
  const tetherName = defs.warps.find(x => x.warp_id === defs.current.tetheredWarpId)?.warp_name ?? null;
  changes.push(item("Warps", "tether", "Tethered Warp", tetherName, warps.tetheredWarpName));
  return changes;
}
