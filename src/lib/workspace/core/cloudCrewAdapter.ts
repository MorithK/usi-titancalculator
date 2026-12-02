
import type { CrewDefinition } from
  "@/lib/saveImport/importDefinitions";

import type { ImportedCrewUpgrade } from
  "@/lib/saveImport/extractors/crewUpgrades";

export interface CloudCrewUpgrade {
  crew_upgrade_id: number;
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
      !Number.isSafeInteger(definition.crew_upgrade_id) ||
      definition.crew_upgrade_id <= 0 ||
      validIds.has(definition.crew_upgrade_id) ||
      !definition.game_save_key ||
      saveKeys.has(definition.game_save_key)
    ) {
      throw new Error("Invalid Crew upgrade definition.");
    }

    validIds.add(definition.crew_upgrade_id);
    saveKeys.add(definition.game_save_key);
  }

  for (const row of rows) {
    if (
      !validIds.has(row.crew_upgrade_id) ||
      levels.has(row.crew_upgrade_id) ||
      !Number.isSafeInteger(row.current_level) ||
      row.current_level < 0 ||
      row.current_level > 2147483647
    ) {
      throw new Error(
        `Invalid cloud Crew upgrade ${row.crew_upgrade_id}.`
      );
    }

    levels.set(row.crew_upgrade_id, row.current_level);
  }

  return definitions.map(definition => ({
    crewUpgradeId: definition.crew_upgrade_id,
    saveName: definition.game_save_key!,
    name: definition.crew_upgrade_name,
    level: levels.get(definition.crew_upgrade_id) ?? 0
  }));
}
