
import type {
  ImportedProgression,
  RegionalProgression
} from "@/lib/saveImport/extractors/progression";

export interface CloudRegionalProgression {
  region_id: number;
  historical_highest: number;
  current_run_highest: number;
  cleared_sector_ids: string[];
}

export interface CloudVeilState {
  current_region_id: number;
  current_sector: number;
  current_sector_id: string;
  next_umbra_sector: number;
}

const REGION_NAMES = [
  "Surface",
  "Antumbra",
  "Penumbra",
  "Umbra"
] as const;

export function mapCloudProgression(
  cloudRegions: CloudRegionalProgression[],
  veil: CloudVeilState
): ImportedProgression {

  const regionId = veil.current_region_id;

  if (
    !Number.isInteger(regionId) ||
    regionId < 1 ||
    regionId > 4
  ) {
    throw new Error("Invalid cloud Veil region.");
  }

  if (
    !Number.isSafeInteger(veil.current_sector) ||
    veil.current_sector < 0 ||
    !Number.isSafeInteger(veil.next_umbra_sector) ||
    veil.next_umbra_sector < 0 ||
    typeof veil.current_sector_id !== "string" ||
    !veil.current_sector_id.trim()
  ) {
    throw new Error("Invalid cloud Veil sector.");
  }

  const regions: RegionalProgression[] =
    REGION_NAMES.map((name, index) => {
      const id = index + 1;
      const matches = cloudRegions.filter(
        row => row.region_id === id
      );

      if (matches.length !== 1) {
        throw new Error(
          `Missing or duplicate cloud progression for ${name}.`
        );
      }

      const row = matches[0];

      if (
        !Number.isSafeInteger(row.historical_highest) ||
        row.historical_highest < 0 ||
        !Number.isSafeInteger(row.current_run_highest) ||
        row.current_run_highest < 0 ||
        row.current_run_highest > row.historical_highest ||
        !Array.isArray(row.cleared_sector_ids) ||
        !row.cleared_sector_ids.every(
          id => typeof id === "string"
        )
      ) {
        throw new Error(
          `Invalid cloud progression for ${name}.`
        );
      }

      return {
        regionId: id,
        name,
        historicalHighest: row.historical_highest,
        currentRunHighest: row.current_run_highest,
        clearedSectorIds: [...row.cleared_sector_ids]
      };
    });

  if (cloudRegions.length !== 4) {
    throw new Error(
      "Unexpected cloud progression region records."
    );
  }

  const match =
    veil.current_sector_id.match(/_([ab])$/i);

  return {
    currentRegionId: regionId,
    currentRegionName: REGION_NAMES[regionId - 1],
    currentSector: veil.current_sector,
    currentSectorId: veil.current_sector_id,
    currentSectorVariant: match
      ? match[1].toUpperCase()
      : null,
    nextUmbraSector: veil.next_umbra_sector,
    regions
  };
}
