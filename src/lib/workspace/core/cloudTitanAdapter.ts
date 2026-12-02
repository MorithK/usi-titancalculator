
import type { CoreDefinition } from "@/lib/saveImport/importDefinitions";
import type { ImportedTitanComponent } from "@/lib/saveImport/extractors/titanComponents";

export interface CloudTitanComponent {
  slot_number: number;
  core_upgrade_id: number | null;
  current_level: number;
}

export function mapCloudTitanComponents(
  rows: CloudTitanComponent[],
  definitions: CoreDefinition[]
): ImportedTitanComponent[] {
  const result: ImportedTitanComponent[] = [];
  const seenSlots = new Set<number>();
  const usedUtilities = new Set<number>();

  for (const row of rows) {
    const slot = row.slot_number;

    if (
      !Number.isSafeInteger(slot) ||
      slot < 1 ||
      slot > 7 ||
      seenSlots.has(slot)
    ) {
      throw new Error("Invalid or duplicate Titan slot.");
    }

    seenSlots.add(slot);

    // NULL represents an unequipped utility.
    if (row.core_upgrade_id === null) {
      if (slot < 6 || row.current_level !== 0) {
        throw new Error("Invalid empty Titan slot.");
      }
      continue;
    }

    const definition = definitions.find(
      item => item.core_upgrade_id === row.core_upgrade_id
    );

    const expectedType =
      slot <= 3 ? "Weapon" :
      slot === 4 ? "Array" :
      slot === 5 ? "Shield" :
      "Utility";

    if (
      !definition ||
      definition.component_type !== expectedType ||
      !definition.game_upgrade_prefix ||
      !definition.game_component_id ||
      !Number.isSafeInteger(row.current_level) ||
      row.current_level < 0 ||
      row.current_level > 2147483647
    ) {
      throw new Error(`Invalid Titan equipment in slot ${slot}.`);
    }

    if (expectedType === "Utility") {
      if (usedUtilities.has(row.core_upgrade_id)) {
        throw new Error("Duplicate Titan utility.");
      }
      usedUtilities.add(row.core_upgrade_id);
    }

    result.push({
      slotNumber: slot,
      coreUpgradeId: row.core_upgrade_id,
      name: definition.core_upgrade_name,
      level: row.current_level,
      gameSaveKey:
        definition.game_upgrade_prefix + String(slot - 1)
    });
  }

  // Permanent slots must always be equipped.
  for (let slot = 1; slot <= 5; slot++) {
    if (!result.some(component => component.slotNumber === slot)) {
      throw new Error(`Missing permanent Titan slot ${slot}.`);
    }
  }

  return result.sort(
    (a, b) => a.slotNumber - b.slotNumber
  );
}
