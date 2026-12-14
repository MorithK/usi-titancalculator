
import { isLosslessNumber } from "lossless-json";
import type { USIDecodedSave } from "./types";
import type { ImportedProgression } from "./extractors/progression";

/**
 * Finds the reintegration count in decoded save records.
 * Returns null when the field cannot be located unambiguously.
 */

export function extractReintegrations(
  save: USIDecodedSave
): number | null {

  // Find the PlayerInfo record by its save name.
  const playerInfo = save.data.PlayerInfo;

  if (!playerInfo) {
    return null;
  }

  // Check that misc_stats is a valid object.
  const miscStats = playerInfo.misc_stats;

  if (
    typeof miscStats !== "object" ||
    miscStats === null ||
    Array.isArray(miscStats)
  ) {
    return null;
  }

  // TypeScript now knows miscStats is an object.
  // Assert that it contains string keys with unknown values.
  const stats = miscStats as Record<string, unknown>;

  const value = stats.reintegrations;

  // The decoder uses lossless-json, so numbers may
  // be standard JavaScript numbers or LosslessNumbers.
  if (
    typeof value !== "number" &&
    !isLosslessNumber(value)
  ) {
    return null;
  }

  const count = Number(value);

  // Reintegrations must be a nonnegative whole number.
  if (!Number.isSafeInteger(count) || count < 0) {
    return null;
  }

  return count;
}

/**
 * Suggests a readable name from the game save's state.
 * Uses UTC for consistent naming across devices.
 */
export function suggestSaveHistoryName(
  save: USIDecodedSave,
  progression: ImportedProgression,
  reintegrations: number | null
): string {
  const sector =
    `${progression.currentSector}` +
    (progression.currentSectorVariant ?? "");

  const region = progression.currentRegionName;

  const gameDate = save.timestamp === null
    ? null
    : new Date(save.timestamp * 1000);

  const date =
    gameDate && !Number.isNaN(gameDate.getTime())
      ? gameDate
      : new Date();

  const timestamp = date.toISOString()
    .slice(0, 16)
    .replace(/[-:]/g, "")
    .replace("T", "_");

  const reintegrationLabel =
    reintegrations === null
      ? "Runknown"
      : `R${reintegrations}`;
          
  return [
    sector,
    region,
    reintegrationLabel,
    timestamp
  ].join("_");
}

/** Display the archived game's actual region, number and optional variant. */
export function formatArchivedSector(
  progression: Pick<ImportedProgression, "currentRegionId" | "currentSector" | "currentSectorVariant">
): string {
  const prefix = ["S", "A", "P", "U"][progression.currentRegionId - 1];
  const sector = progression.currentSector;
  if (!prefix || !Number.isSafeInteger(sector) || sector < 0) return "Unknown";
  const variant = progression.currentSectorVariant ?? "";
  if (variant !== "" && variant !== "A" && variant !== "B") return "Unknown";
  return `${prefix}${sector}${variant}`;
}
