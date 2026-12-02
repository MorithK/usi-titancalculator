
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

/**
 * Changes equipment in one Titan slot.
 *
 * Returns the original snapshot for invalid,
 * locked, duplicate or unchanged selections.
 *
 * Never modifies the imported baseline,
 * deducts resources or accesses Supabase.
 */
export function setTitanEquipment(
  snapshot: PlayerSnapshot,
  slotNumber: number,
  componentId: number | null,
  definitions: WorkspacePurchaseDefinitions
): PlayerSnapshot {
  if (
    !Number.isSafeInteger(slotNumber) ||
    (componentId !== null &&
      (!Number.isSafeInteger(componentId) ||
        componentId <= 0))
  ) {
    return snapshot;
  }

  const slotDefinition = definitions.titanSlots.find(
    slot => slot.slot_number === slotNumber
  );

  if (!slotDefinition) {
    return snapshot;
  }

  // Only utilities may be unequipped.
  if (
    componentId === null &&
    slotDefinition.component_type !== "Utility"
  ) {
    return snapshot;
  }

  const selectedDefinition =
    componentId === null
      ? null
      : definitions.titan.find(
          item => item.core_upgrade_id === componentId
        );

  if (componentId !== null && !selectedDefinition) {
    return snapshot;
  }

  // A component must match its physical slot.
  if (
    selectedDefinition &&
    selectedDefinition.component_type !==
      slotDefinition.component_type
  ) {
    return snapshot;
  }

  // Use current-run progression, not historical unlocks.
  const surface = snapshot.progression.regions.find(
    region => region.regionId === 1
  );

  if (
    !surface ||
    (selectedDefinition &&
      surface.currentRunHighest <
        selectedDefinition.sector_unlock)
  ) {
    return snapshot;
  }

  const existing = snapshot.titanComponents.find(
    item => item.slotNumber === slotNumber
  );

  // No change needed.
  if (
    (existing?.coreUpgradeId ?? null) === componentId
  ) {
    return snapshot;
  }

  // Prevent duplicate equipped utilities.
  if (
    componentId !== null &&
    slotDefinition.component_type === "Utility" &&
    snapshot.titanComponents.some(
      item =>
        item.slotNumber !== slotNumber &&
        item.coreUpgradeId === componentId
    )
  ) {
    return snapshot;
  }

  if (
    selectedDefinition &&
    (!selectedDefinition.game_upgrade_prefix ||
      !selectedDefinition.game_component_id)
  ) {
    return snapshot;
  }

  const remaining = snapshot.titanComponents.filter(
    item => item.slotNumber !== slotNumber
  );

  // An empty utility has no equipped-component record.
  if (componentId === null) {
    return {
      ...snapshot,
      titanComponents: remaining
    };
  }

  if (!selectedDefinition) {
    return snapshot;
  }

  const gameSaveKey =
    selectedDefinition.game_upgrade_prefix! +
    String(slotNumber - 1);

  return {
    ...snapshot,
    titanComponents: [
      ...remaining,
      {
        slotNumber,
        coreUpgradeId: componentId,
        name: selectedDefinition.core_upgrade_name,
        level: 0,
        gameSaveKey
      }
    ].sort(
      (a, b) => a.slotNumber - b.slotNumber
    )
  };
}
