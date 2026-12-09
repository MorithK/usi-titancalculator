// These fixtures represent resource-funded system upgrades, not Crew point purchases.

import { describe, expect, it } from "vitest";

import {
  buildCloudPlayerSnapshot,
  type CloudSnapshotInput
} from "../cloudSnapshotAdapter";

import {
  createPlayerWorkspace,
  updateSimulation
} from "../playerWorkspace";

import { setFarmingRegion } from "../core/regionActions";
import { settleResourceCheckpoint } from "../core/resourceCheckpointActions";

import type { WorkspaceSource } from "@/types/playerWorkspace";

const start = Date.parse("2026-11-30T00:00:00.000Z");
const checkpoint = start + 30_000;

const source: WorkspaceSource = {
  gameVersion: "cloud-test",
  compatibilityVersion: 0,
  gameSaveTimestamp: null,
  importedAt: new Date(checkpoint).toISOString()
};

function makeInput(): CloudSnapshotInput {
  return {
    atMs: checkpoint,
    farmingRegionId: 3, // Penumbra

    resources: [
      {
        resource_type_id: 4,
        resource_type: "Fragment",
        resource_name: "Test Fragment",
        resource_amt: "1000",
        resource_gain_rate: "10",
        last_update: new Date(start).toISOString(),
        gain_active: true
      },
      {
        resource_type_id: 5,
        resource_type: "Specimen",
        resource_name: "Test Specimen",
        resource_amt: "1000",
        resource_gain_rate: "10",
        last_update: new Date(start).toISOString(),
        gain_active: false
      }
    ],

    resourceDefinitions: [
      {
        resource_type_id: 4,
        resource_name: "Test Fragment",
        resource_type: "Fragment",
        game_resource_key: "TestFragment4"
      },
      {
        resource_type_id: 5,
        resource_name: "Test Specimen",
        resource_type: "Specimen",
        game_resource_key: "TestSpecimen5"
      }
    ],

    regions: [
      {
        region_id: 1,
        historical_highest: 171,
        current_run_highest: 168,
        cleared_sector_ids: []
      },
      {
        region_id: 2,
        historical_highest: 168,
        current_run_highest: 167,
        cleared_sector_ids: []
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
    ],

    veil: {
      current_region_id: 4,
      current_sector: 167,
      current_sector_id: "167_a",
      next_umbra_sector: 168
    },

    titanComponents: [
      { slot_number: 1, core_upgrade_id: 2, current_level: 10 },
      { slot_number: 2, core_upgrade_id: 2, current_level: 20 },
      { slot_number: 3, core_upgrade_id: 2, current_level: 30 },
      { slot_number: 4, core_upgrade_id: 4, current_level: 5 },
      { slot_number: 5, core_upgrade_id: 5, current_level: 7 },
      { slot_number: 6, core_upgrade_id: null, current_level: 0 }
    ],

    coreDefinitions: [
      {
        core_upgrade_id: 2,
        core_upgrade_name: "Test Weapon",
        component_type: "Weapon",
        game_component_id: "weapon",
        game_upgrade_prefix: "CoreTitanWeapon"
      },
      {
        core_upgrade_id: 4,
        core_upgrade_name: "Test Array",
        component_type: "Array",
        game_component_id: "array",
        game_upgrade_prefix: "CoreTitanArray"
      },
      {
        core_upgrade_id: 5,
        core_upgrade_name: "Test Shield",
        component_type: "Shield",
        game_component_id: "shield",
        game_upgrade_prefix: "CoreTitanShield"
      }
    ],

    crewUpgrades: [
      { system_upgrade_id: 1, current_level: 12 }
    ],

    crewDefinitions: [
      {
        system_upgrade_id: 1,
        system_upgrade_name: "Test Crew Upgrade",
        game_save_key: "TestCrewUpgrade"
      },
      {
        system_upgrade_id: 2,
        system_upgrade_name: "Test Reactor Upgrade",
        game_save_key: "TestReactorUpgrade"
      }
    ],

    // This fixture has not imported permanent Crew progression.
    crewPointState: null,
    crewPointUpgrades: [],
    crewPointDefinitions: [],

    warpData: {
      warps: [{
        warp_id: 3,
        unlocked: true,
        max_difficulty: 172,
        num_completions: 4,
        current_skein: "123.456",
        lifetime_skein: "98765.4321"
      }],
      nodes: [{
        warp_node_id: 7,
        current_level: 6,
        unlocked: true
      }],
      tetheredWarpId: null, // Rumina
      residium: "1.09e91"
    },

    warpDefinitions: [{
      warp_id: 3,
      warp_name: "Test Warp",
      game_save_key: "TestWarp",
      skein_resource_key: "TestSkein"
    }],

    warpNodeDefinitions: [{
      warp_node_id: 7,
      warp_id: 3,
      node_name: "Test Node",
      save_name: "TestWarpNode",
      max_level: 10
    }]
  };
}

describe("cloud snapshot integration", () => {
  it("assembles all supported systems", () => {
    const snapshot = buildCloudPlayerSnapshot(makeInput());

    expect(snapshot.resources).toHaveLength(2);
    expect(snapshot.resources[0].amount).toBe("1300");
    expect(snapshot.resources[1].amount).toBe("1000");
    expect(snapshot.resourcesAsOfMs).toBe(checkpoint);

    expect(snapshot.titanComponents).toHaveLength(5);
    expect(snapshot.titanComponents[0].level).toBe(10);
    expect(snapshot.titanComponents.some(
      item => item.slotNumber === 6
    )).toBe(false);

    expect(snapshot.crewUpgrades.map(item => item.level))
      .toEqual([12, 0]);

    expect(snapshot.warps.tetheredWarpName).toBe("Rumina");
    expect(snapshot.warps.residium).toBe("1.09e91");
    expect(snapshot.warps.nodes[0].level).toBe(6);
  });

  it("keeps farming selection separate from recorded progression", () => {
    const snapshot = buildCloudPlayerSnapshot(makeInput());

    expect(snapshot.farmingRegionId).toBe(3);
    expect(snapshot.progression.currentRegionId).toBe(4);
    expect(snapshot.progression.currentSectorVariant).toBe("A");

    const surface = snapshot.progression.regions[0];

    expect(surface.historicalHighest).toBe(171);
    expect(surface.currentRunHighest).toBe(168);
  });

  it("creates independent baseline and simulated snapshots", () => {
    const snapshot = buildCloudPlayerSnapshot(makeInput());
    const workspace = createPlayerWorkspace(snapshot, source);

    expect(workspace.hasUnsavedChanges).toBe(false);
    expect(workspace.importedBaseline).not.toBe(
      workspace.simulatedState
    );

    workspace.simulatedState.resources[0].amount = "999";
    workspace.simulatedState.titanComponents[0].level = 99;

    expect(workspace.importedBaseline.resources[0].amount)
      .toBe("1300");

    expect(workspace.importedBaseline.titanComponents[0].level)
      .toBe(10);

    expect(snapshot.resources[0].amount).toBe("1300");
  });

  it("settles production before switching regions", () => {
    const snapshot = buildCloudPlayerSnapshot(makeInput());
    const workspace = createPlayerWorkspace(snapshot, source);

    const updated = updateSimulation(
      workspace,
      current => setFarmingRegion(
        current,
        1, // Surface
        checkpoint + 20_000
      )
    );

    expect(updated.hasUnsavedChanges).toBe(true);

    // Penumbra production continues for 20 seconds.
    expect(updated.simulatedState.resources[0].amount)
      .toBe("1500");

    expect(updated.simulatedState.farmingRegionId).toBe(1);

    // Recorded game progression remains Umbra.
    expect(updated.simulatedState.progression.currentRegionId)
      .toBe(4);

    // Another 20 seconds in Surface cannot produce Fragment 4.
    const later = settleResourceCheckpoint(
      updated.simulatedState,
      checkpoint + 40_000
    );

    expect(later.resources[0].amount).toBe("1500");

    // Inactive Specimen remains inactive throughout.
    expect(later.resources[1].amount).toBe("1000");

    // The imported baseline is unchanged.
    expect(updated.importedBaseline.resources[0].amount)
      .toBe("1300");

    expect(updated.importedBaseline.farmingRegionId).toBe(3);
  });

  it("rejects invalid cloud records rather than building partial state", () => {
    const input = makeInput();

    input.titanComponents = input.titanComponents.filter(
      component => component.slot_number !== 1
    );

    expect(() =>
      buildCloudPlayerSnapshot(input)
    ).toThrow("Missing permanent Titan slot 1");   
  });

  it("restores permanent Crew point progression", () => {
    const input = makeInput();
  
    input.crewPointState = {
      highest_humanity_cutoff: 1441,
      highest_corruption_cutoff: 2685,
      humanity_auto_purchase: true,
      corruption_auto_purchase: false
    };
  
    input.crewPointDefinitions = [{
      crew_upgrade_id: 34,
      crew_upgrade_name: "Starting Rank Points",
      game_save_key: "Humanity9StartingRankPoints",
      upgrade_group: "Humanity",
      upgrade_row: 9,
      point_cost: 3,
      max_purchases: 1,
      prerequisite_rule_key: "previous_track_row_complete"
    }];
  
    input.crewPointUpgrades = [{
      crew_upgrade_id: 34,
      current_level: 1,
      unlocked: true
    }];
  
    const snapshot = buildCloudPlayerSnapshot(input);
  
    expect(snapshot.crewPoints?.humanity.highestCutoff)
      .toBe(1441);
  
    expect(snapshot.crewPoints?.corruption.highestCutoff)
      .toBe(2685);
  
    expect(snapshot.crewPoints?.humanity.autoPurchase)
      .toBe(true);
  
    expect(snapshot.crewPoints?.corruption.autoPurchase)
      .toBe(false);
  
    expect(snapshot.crewPoints?.upgrades).toEqual([{
      crewUpgradeId: 34,
      saveKey: "Humanity9StartingRankPoints",
      track: "Humanity",
      row: 9,
      purchased: true,
      unlocked: true
    }]);
  });
});
