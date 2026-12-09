import type {
  CrewPointUpgradeDefinition,
  ImportedCrewPointState
} from "@/lib/saveImport/extractors/crewPointUpgrades";

/**
 * Permanent Crew progression stored in Supabase.
 */
export interface CloudCrewPointState {
  highest_humanity_cutoff: number;
  highest_corruption_cutoff: number;
  humanity_auto_purchase: boolean;
  corruption_auto_purchase: boolean;
}

/**
 * Individual permanent Crew purchase stored in Supabase.
 *
 * A nullable unlock status allows us to detect records
 * that have not been fully populated.
 */
export interface CloudCrewPointUpgrade {
  crew_upgrade_id: number;
  current_level: number;
  unlocked: boolean | null;
}

/**
 * Converts authenticated Crew progression into the
 * same structure produced by the game save extractor.
 *
 * This function is pure and performs no database writes.
 */
export function mapCloudCrewPoints(
  state: CloudCrewPointState | null,
  purchases: CloudCrewPointUpgrade[],
  definitions: CrewPointUpgradeDefinition[]
): ImportedCrewPointState | null {

  // Accounts that have not imported permanent Crew
  // progression do not have a Crew state record.
  if (state === null) {
    if (purchases.length > 0) {
      throw new Error(
        "Crew purchases exist without progression state."
      );
    }

    return null;
  }

  // Validate progression before constructing the snapshot.
  if (
    !Number.isSafeInteger(state.highest_humanity_cutoff) ||
    state.highest_humanity_cutoff < 0 ||
    !Number.isSafeInteger(state.highest_corruption_cutoff) ||
    state.highest_corruption_cutoff < 0 ||
    typeof state.humanity_auto_purchase !== "boolean" ||
    typeof state.corruption_auto_purchase !== "boolean"
  ) {
    throw new Error("Invalid cloud Crew progression.");
  }

  // An imported Crew snapshot must contain every
  // supported permanent purchase definition.
  if (
    definitions.length === 0 ||
    purchases.length !== definitions.length
  ) {
    throw new Error(
      "Cloud Crew point progression is incomplete. " +
      "Import a game save first."
    );
  }

  // Index player purchases by their reference ID.
  const purchasesById = new Map(
    purchases.map(purchase => [
      purchase.crew_upgrade_id,
      purchase
    ])
  );

  if (purchasesById.size !== purchases.length) {
    throw new Error("Duplicate cloud Crew purchases.");
  }

  // Combine static definitions with player progression.
  const upgrades = definitions.map(definition => {

    const purchase = purchasesById.get(
      definition.crew_upgrade_id
    );

    if (!purchase) {
      throw new Error(
        `Missing cloud Crew purchase: ${
          definition.game_save_key
        }`
      );
    }

    if (
      definition.max_purchases !== 1 ||
      (
        purchase.current_level !== 0 &&
        purchase.current_level !== 1
      ) ||
      typeof purchase.unlocked !== "boolean"
    ) {
      throw new Error(
        `Invalid cloud Crew purchase: ${
          definition.game_save_key
        }`
      );
    }

    return {
      crewUpgradeId: definition.crew_upgrade_id,
      saveKey: definition.game_save_key,
      track: definition.upgrade_group,
      row: definition.upgrade_row,
      purchased: purchase.current_level === 1,
      unlocked: purchase.unlocked
    };
  });

  return {
    humanity: {
      highestCutoff: state.highest_humanity_cutoff,
      autoPurchase: state.humanity_auto_purchase
    },

    corruption: {
      highestCutoff: state.highest_corruption_cutoff,
      autoPurchase: state.corruption_auto_purchase
    },

    upgrades
  };
}