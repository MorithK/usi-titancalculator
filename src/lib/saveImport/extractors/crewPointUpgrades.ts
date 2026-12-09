import { isLosslessNumber } from "lossless-json";
import type { USIDecodedSave } from "../types";

export type CrewPointTrack = "Humanity" | "Corruption";

/**
 * Permanent Crew purchase definition supplied by Supabase.
 *
 * Separate from resource-funded system upgrades and
 * individual Spliced Crew Aspect upgrades.
 */
export interface CrewPointUpgradeDefinition {
  crew_upgrade_id: number;
  crew_upgrade_name: string;
  game_save_key: string;
  upgrade_group: CrewPointTrack;
  upgrade_row: number;
  point_cost: number;
  max_purchases: number;
  prerequisite_rule_key: string | null;
}

/**
 * Player-specific state of a permanent Crew purchase.
 *
 * An unlocked upgrade is not necessarily purchased.
 */
export interface ImportedCrewPointUpgrade {
  crewUpgradeId: number;
  saveKey: string;
  track: CrewPointTrack;
  row: number;
  purchased: boolean;
  unlocked: boolean;
}

/**
 * Progression of an individual permanent upgrade track.
 *
 * Available points are stored separately in the
 * shared resource system.
 */
export interface CrewPointTrackState {
  highestCutoff: number;
  autoPurchase: boolean;
}

/**
 * Complete imported Humanity and Corruption progression.
 */
export interface ImportedCrewPointState {
  humanity: CrewPointTrackState;
  corruption: CrewPointTrackState;
  upgrades: ImportedCrewPointUpgrade[];
}

/**
 * Validate a non-negative integer from a decoded save.
 *
 * Supports both ordinary JavaScript numbers and
 * LosslessNumber values produced by the save decoder.
 */
function readInteger(
  value: unknown,
  path: string
): number {
  if (
    typeof value !== "number" &&
    !isLosslessNumber(value)
  ) {
    throw new Error(`Invalid Crew point number: ${path}`);
  }

  const result = Number(value);

  if (
    !Number.isSafeInteger(result) ||
    result < 0 ||
    result > 2147483647
  ) {
    throw new Error(`Invalid Crew point integer: ${path}`);
  }

  return result;
}

/**
 * Read a boolean without silently coercing missing
 * or invalid values into false.
 */
function readBoolean(
  value: unknown,
  path: string
): boolean {
  if (typeof value !== "boolean") {
    throw new Error(`Invalid Crew point boolean: ${path}`);
  }

  return value;
}

/**
 * Extract permanent Humanity and Corruption progression.
 *
 * This function performs no database operations and does
 * not depend on authentication.
 *
 * Guest and authenticated imports therefore use exactly
 * the same extraction and validation rules.
 *
 * Returns null when the save has no Splice record.
 */
export function extractCrewPointUpgrades(
  save: USIDecodedSave,
  definitions: CrewPointUpgradeDefinition[]
): ImportedCrewPointState | null {

  const splice = save.data.Splice;

  // Older saves may not contain Spliced Crew data.
  if (!splice) {
    return null;
  }

  if (definitions.length === 0) {
    throw new Error(
      "Crew point upgrade definitions are missing."
    );
  }

  // Detect duplicate reference mappings.
  const seenKeys = new Set<string>();
  const seenIds = new Set<number>();

  const upgrades = definitions.map(definition => {

    const key = definition.game_save_key;
    const id = definition.crew_upgrade_id;

    if (
      !key ||
      seenKeys.has(key) ||
      seenIds.has(id)
    ) {
      throw new Error(
        `Invalid or duplicate Crew point mapping: ${key}`
      );
    }

    seenKeys.add(key);
    seenIds.add(id);

    const record = save.data[key];

    // Missing records must not silently become
    // unpurchased upgrades.
    if (!record) {
      throw new Error(
        `Missing Crew point upgrade record: ${key}`
      );
    }

    const level = readInteger(
      record.amount_purchased,
      `${key}.amount_purchased`
    );

    if (
      definition.max_purchases !== 1 ||
      level > definition.max_purchases
    ) {
      throw new Error(
        `Invalid Crew point purchase level: ${key}`
      );
    }

    return {
      crewUpgradeId: id,
      saveKey: key,
      track: definition.upgrade_group,
      row: definition.upgrade_row,
      purchased: level === 1,
      unlocked: readBoolean(
        record.unlocked,
        `${key}.unlocked`
      )
    };
  });

  return {
    humanity: {
      highestCutoff: readInteger(
        splice.highest_humanity_cutoff,
        "Splice.highest_humanity_cutoff"
      ),

      autoPurchase: readBoolean(
        splice.discipline_auto_buying,
        "Splice.discipline_auto_buying"
      )
    },

    corruption: {
      highestCutoff: readInteger(
        splice.highest_corruption_cutoff,
        "Splice.highest_corruption_cutoff"
      ),

      autoPurchase: readBoolean(
        splice.corruption_auto_buying,
        "Splice.corruption_auto_buying"
      )
    },

    upgrades
  };
}