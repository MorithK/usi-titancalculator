
import { describe, expect, it } from "vitest";

import type { CoreResourceRow } from "../core/coreResourceModel";
import type { ResourceDefinition } from
  "@/lib/saveImport/resourceMapping";

import {
  mapCloudResourcesToWorkspace
} from "../cloudResourceAdapter";

import {
  projectResourceBalances
} from "../core/resourceProjection";

const start = Date.parse("2026-11-30T00:00:00.000Z");

const definitions: ResourceDefinition[] = [
  {
    resource_type_id: 4,
    resource_name: "Test Penumbra Fragment",
    resource_type: "Fragment",
    game_resource_key: "TestFragment4"
  },
  {
    resource_type_id: 5,
    resource_name: "Test Specimen",
    resource_type: "Specimen",
    game_resource_key: "TestSpecimen5"
  }
];

function cloudResource(
  id: number,
  type: string,
  active: boolean
): CoreResourceRow {
  return {
    resource_type_id: id,
    resource_type: type,
    resource_name: `Resource ${id}`,
    resource_amt: "1000",
    resource_gain_rate: "10",
    last_update: new Date(start).toISOString(),
    gain_active: active
  };
}

describe("cloud resource activity", () => {
  it("does not restart production for an inactive specimen", () => {
    const resources = mapCloudResourcesToWorkspace(
      [cloudResource(5, "Specimen", false)],
      definitions,
      start + 10_000
    );

    expect(resources[0].amount).toBe("1000");

    const projected = projectResourceBalances({
      resources,
      farmingRegionId: 1,
      asOfMs: start + 10_000
    }, start + 20_000);

    expect(projected[0].amount).toBe("1000");
  });

  it("retains an inactive fragment rate for later region changes", () => {
    const resources = mapCloudResourcesToWorkspace(
      [cloudResource(4, "Fragment", false)],
      definitions,
      start + 10_000
    );

    expect(resources[0].amount).toBe("1000");

    const surface = projectResourceBalances({
      resources,
      farmingRegionId: 1,
      asOfMs: start + 10_000
    }, start + 20_000);

    expect(surface[0].amount).toBe("1000");

    const penumbra = projectResourceBalances({
      resources: surface,
      farmingRegionId: 3,
      asOfMs: start + 20_000
    }, start + 30_000);

    expect(penumbra[0].amount).toBe("1100");
  });
});
