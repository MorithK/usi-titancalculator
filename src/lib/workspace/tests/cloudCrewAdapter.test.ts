// These fixtures represent resource-funded system upgrades, not Crew point purchases.

import { describe, expect, it } from "vitest";

import type { CrewDefinition } from
  "@/lib/saveImport/importDefinitions";

import {
  mapCloudCrewUpgrades
} from "../core/cloudCrewAdapter";

const definitions: CrewDefinition[] = [
  {
    system_upgrade_id: 1,
    system_upgrade_name: "Crew Upgrade",
    game_save_key: "TestCrewUpgrade"
  },
  {
    system_upgrade_id: 2,
    system_upgrade_name: "Compute Upgrade",
    game_save_key: "TestComputeUpgrade"
  },
  {
    system_upgrade_id: 3,
    system_upgrade_name: "Reactor Upgrade",
    game_save_key: "TestReactorUpgrade"
  }
];

describe("cloud Core Crew upgrade adapter", () => {
  it("maps saved upgrade levels", () => {
    const result = mapCloudCrewUpgrades(
      [
        { system_upgrade_id: 1, current_level: 12 },
        { system_upgrade_id: 2, current_level: 7 },
        { system_upgrade_id: 3, current_level: 4 }
      ],
      definitions
    );

    expect(result.map(item => item.level))
      .toEqual([12, 7, 4]);

    expect(result[0].saveName).toBe("TestCrewUpgrade");
  });

  it("defaults missing player upgrades to level zero", () => {
    const result = mapCloudCrewUpgrades(
      [{ system_upgrade_id: 1, current_level: 12 }],
      definitions
    );

    expect(result.map(item => item.level))
      .toEqual([12, 0, 0]);
  });

  it("rejects duplicate player upgrades", () => {
    expect(() =>
      mapCloudCrewUpgrades(
        [
          { system_upgrade_id: 1, current_level: 2 },
          { system_upgrade_id: 1, current_level: 3 }
        ],
        definitions
      )
    ).toThrow("Invalid cloud Crew upgrade");
  });

  it("rejects invalid upgrade levels", () => {
    expect(() =>
      mapCloudCrewUpgrades(
        [{ system_upgrade_id: 1, current_level: -1 }],
        definitions
      )
    ).toThrow("Invalid cloud Crew upgrade");
  });

  it("rejects unknown upgrade IDs", () => {
    expect(() =>
      mapCloudCrewUpgrades(
        [{ system_upgrade_id: 999, current_level: 1 }],
        definitions
      )
    ).toThrow("Invalid cloud Crew upgrade");
  });
});
