// Resource-funded Crew, Compute and Reactor upgrades use system upgrade tables.
// Legacy Crew DTO/RPC names are retained for compatibility; Humanity/Corruption
// point purchases and Spliced Crew rank allocations are separate systems.

import type { CrewDefinition } from
  "@/lib/saveImport/importDefinitions";

import type { ImportedCrewUpgrade } from
  "@/lib/saveImport/extractors/crewUpgrades";

export interface CloudCrewUpgrade {
  system_upgrade_id: number;
  current_level: number;
}

/**
 * Maps saved Core Crew, Compute and Reactor upgrade
 * levels into the shared workspace format.
 *
 * Missing player rows represent unpurchased upgrades
 * at level zero, matching the authenticated panel.
 */
export function mapCloudCrewUpgrades(
  rows: CloudCrewUpgrade[],
  definitions: CrewDefinition[]
): ImportedCrewUpgrade[] {
  const levels = new Map<number, number>();
  const validIds = new Set<number>();
  const saveKeys = new Set<string>();

  for (const definition of definitions) {
    if (
      !Number.isSafeInteger(definition.system_upgrade_id) ||
      definition.system_upgrade_id <= 0 ||
      validIds.has(definition.system_upgrade_id) ||
      !definition.game_save_key ||
      saveKeys.has(definition.game_save_key)
    ) {
      throw new Error("Invalid Crew upgrade definition.");
    }

    validIds.add(definition.system_upgrade_id);
    saveKeys.add(definition.game_save_key);
  }

  for (const row of rows) {
    if (
      !validIds.has(row.system_upgrade_id) ||
      levels.has(row.system_upgrade_id) ||
      !Number.isSafeInteger(row.current_level) ||
      row.current_level < 0 ||
      row.current_level > 2147483647
    ) {
      throw new Error(
        `Invalid cloud Crew upgrade ${row.system_upgrade_id}.`
      );
    }

    levels.set(row.system_upgrade_id, row.current_level);
  }

  return definitions.map(definition => ({
    crewUpgradeId: definition.system_upgrade_id,
    saveName: definition.game_save_key!,
    name: definition.system_upgrade_name,
    level: levels.get(definition.system_upgrade_id) ?? 0
  }));
}
