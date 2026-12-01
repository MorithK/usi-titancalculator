
import { describe, expect, it } from "vitest";

import {
  mapCloudProgression,
  type CloudRegionalProgression,
  type CloudVeilState
} from "../cloudProgressionAdapter";

const regions: CloudRegionalProgression[] = [
  {
    region_id: 1,
    historical_highest: 171,
    current_run_highest: 168,
    cleared_sector_ids: ["167_a"]
  },
  {
    region_id: 2,
    historical_highest: 168,
    current_run_highest: 167,
    cleared_sector_ids: ["166_b"]
  },
  {
    region_id: 3,
    historical_highest: 168,
    current_run_highest: 167,
    cleared_sector_ids: ["166_a"]
  },
  {
    region_id: 4,
    historical_highest: 168,
    current_run_highest: 167,
    cleared_sector_ids: ["167_a", "166_b"]
  }
];

const veil: CloudVeilState = {
  current_region_id: 4,
  current_sector: 167,
  current_sector_id: "167_a",
  next_umbra_sector: 168
};

describe("cloud progression adapter", () => {
  it("maps cloud state into imported progression", () => {
    const result = mapCloudProgression(
      regions,
      veil
    );

    expect(result.currentRegionId).toBe(4);
    expect(result.currentRegionName).toBe("Umbra");
    expect(result.currentSector).toBe(167);
    expect(result.currentSectorId).toBe("167_a");
    expect(result.currentSectorVariant).toBe("A");
    expect(result.nextUmbraSector).toBe(168);

    const surface = result.regions[0];

    expect(surface.historicalHighest).toBe(171);
    expect(surface.currentRunHighest).toBe(168);

    expect(result.regions[3].clearedSectorIds)
      .toEqual(["167_a", "166_b"]);
  });

  it("preserves the original cloud records", () => {
    const result = mapCloudProgression(
      regions,
      veil
    );

    result.regions[0].clearedSectorIds.push("168");

    expect(regions[0].cleared_sector_ids)
      .toEqual(["167_a"]);
  });

  it("rejects missing region progression", () => {
    expect(() =>
      mapCloudProgression(
        regions.filter(row => row.region_id !== 3),
        veil
      )
    ).toThrow("Missing or duplicate cloud progression");
  });

  it("rejects current-run progression beyond historical", () => {
    const invalid = regions.map(row =>
      row.region_id === 1
        ? { ...row, current_run_highest: 172 }
        : row
    );

    expect(() =>
      mapCloudProgression(invalid, veil)
    ).toThrow("Invalid cloud progression");
  });
});
