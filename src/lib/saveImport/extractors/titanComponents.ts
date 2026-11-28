import { isLosslessNumber } from "lossless-json";
import type { USIDecodedSave } from "../types";
import type { CoreDefinition } from "../importDefinitions";


/**
 * One equipped Titan component extracted from the game save.
 *
 * The array contains only components represented in the save.
 * Permanent slots 1-5 must be present.
 * Utility slots 6-7 may be absent when unequipped.
 *
 * Missing utility slots are not assigned default equipment.
 */
export interface ImportedTitanComponent {
  slotNumber: number;
  coreUpgradeId: number;
  name: string;
  level: number;
  gameSaveKey: string;
}

/**
 * Extracts equipped Titan components from a decoded USI save.
 *
 * Game component prefixes are resolved against Supabase reference
 * definitions rather than hard-coded component IDs.
 *
 * Validation ensures:
 * - Every permanent Titan slot is present.
 * - Each physical slot appears at most once.
 * - Components match their permitted slot types.
 * - Purchased levels are valid non-negative integers.
 * - The same utility is not equipped twice.
 *
 * Missing utility records represent unequipped slots.
 *
 * @param save Decoded game save containing Titan records.
 * @param definitions Component definitions and game-save mappings.
 * @returns Equipped components ordered by physical slot number.
 * @throws If the save contains invalid or incomplete equipment.
 */
export function extractTitanComponents(
  save: USIDecodedSave,
  definitions: CoreDefinition[]
): ImportedTitanComponent[] {

  const result: ImportedTitanComponent[] = [];
  const seen = new Set<number>();

  /**
   * Match longer prefixes first to prevent shorter component
   * identifiers from incorrectly matching more specific records.
   */
  const prefixes = definitions
    .filter(def => def.game_upgrade_prefix)
    .sort(
      (a, b) =>
        b.game_upgrade_prefix!.length -
        a.game_upgrade_prefix!.length
    );

  // Game-save prefixes must identify components unambiguously.
  if (
    new Set(prefixes.map(def => def.game_upgrade_prefix)).size
      !== prefixes.length
  ) {
    throw new Error(
      "Duplicate Titan component game key mapping."
    );
  }

  /**
   * Read only Titan component records.
   * Other game systems are handled by their own extractors.
   */
  for (const record of save.records) {
    const key = record.save_name;

    if (
      typeof key !== "string" ||
      !key.startsWith("CoreTitan")
    ) {
      continue;
    }

    // Resolve the game record to its component definition.
    const definition = prefixes.find(def => {
      const prefix = def.game_upgrade_prefix!;

      return (
        key.startsWith(prefix) &&
        /^[0-6]$/.test(key.slice(prefix.length))
      );
    });

    if (!definition) {
      throw new Error(
        `Unrecognized Titan component: ${key}`
      );
    }

    /**
     * Game slot indices start at zero.
     * Calculator and database slot numbers start at one.
     */
    const slotNumber =
      Number(
        key.slice(definition.game_upgrade_prefix!.length)
      ) + 1;

    /**
     * Validate the physical slot's compatible component type.
     *
     * Weapon, Array, Shield and Utility correspond to the
     * current Titan ship layout.
     */
    const type = definition.component_type;

    const validSlot =
      slotNumber <= 3 ? type === "Weapon" :
      slotNumber === 4 ? type === "Array" :
      slotNumber === 5 ? type === "Shield" :
      slotNumber <= 7 ? type === "Utility" :
      false;

    if (!validSlot || seen.has(slotNumber)) {
      throw new Error(
        `Invalid or duplicate Titan slot: ${key}`
      );
    }

    /**
     * Preserve strict level validation.
     * An absent utility is valid, but an equipped component
     * with malformed upgrade data is not.
     */
    const value = record.amount_have;

    if (
      typeof value !== "number" &&
      !isLosslessNumber(value)
    ) {
      throw new Error(`Invalid Titan level: ${key}`);
    }

    const level = Number(value);

    if (
      !Number.isSafeInteger(level) ||
      level < 0 ||
      level > 2147483647
    ) {
      throw new Error(`Invalid Titan level: ${key}`);
    }

    seen.add(slotNumber);

    result.push({
      slotNumber,
      coreUpgradeId: definition.core_upgrade_id,
      name: definition.core_upgrade_name,
      level,
      gameSaveKey: key
    });
  }

  /**
   * The first five slots are permanent equipment.
   *
   * Both utilities are optional, so a valid import may contain
   * five, six or seven equipped components.
   *
   * Do not construct synthetic default utilities to fill gaps.
   */
  const requiredSlots = [1, 2, 3, 4, 5];

  if (
    result.length < 5 ||
    result.length > 7 ||
    requiredSlots.some(slot => !seen.has(slot))
  ) {
    throw new Error(
      "Titan save must contain all five permanent component slots."
    );
  }

  /**
   * Utility slots are interchangeable but must be unique.
   * Multiple empty slots are valid because they do not appear
   * in the equipped component list.
   */
  const utilities = result
    .filter(item => item.slotNumber >= 6)
    .map(item => item.coreUpgradeId);

  if (new Set(utilities).size !== utilities.length) {
    throw new Error(
      "Titan utilities must be distinct."
    );
  }

  // Return a stable slot order for previews and persistence.
  return result.sort(
    (a, b) => a.slotNumber - b.slotNumber
  );
}
