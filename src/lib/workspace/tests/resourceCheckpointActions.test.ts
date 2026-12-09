
import { describe, expect, it } from "vitest";

import type { PlayerSnapshot } from
  "@/types/playerWorkspace";

import { settleResourceCheckpoint } from
  "../core/resourceCheckpointActions";

import { setFarmingRegion } from
  "../core/regionActions";
  
  import {
    prepareWorkspacePurchasePreview
  } from "../core/timedPurchasePreview";
  
  import {
    applyWorkspacePurchase
  } from "../core/applyWorkspacePurchase";
  
  import type {
    WorkspacePurchaseDefinitions
  } from "../core/workspacePurchasePreview";
  
const start = 1_000_000;

/**
 * Minimal valid player snapshot for testing
 * resource transitions independently of other systems.
 */
function makeSnapshot(
  timed = true
): PlayerSnapshot {
  return {
    resourcesAsOfMs: timed ? start : null,
    farmingRegionId: 1,

    resources: [
      {
        resourceTypeId: 2,
        resourceType: "Fragment",
        resourceName: "Fragment 2",
        gameResourceKey: "test-2",
        amount: "1000",
        perSecond: "10",
        rawPerSecond: null
      },
      {
        resourceTypeId: 4,
        resourceType: "Fragment",
        resourceName: "Fragment 4",
        gameResourceKey: "test-4",
        amount: "1000",
        perSecond: "10",
        rawPerSecond: null
      }
    ],

    progression: {
      currentRegionId: 1,
      currentRegionName: "Surface",
      currentSector: 150,
      currentSectorId: "150",
      currentSectorVariant: null,
      nextUmbraSector: 150,
      regions: []
    },

    titanComponents: [],
    // These tests do not load individual Spliced Crew progression.
    splicedCrew: null,
    crewPoints: null,
    crewUpgrades: [],

    warps: {
      tetheredWarpName: "Test",
      residium: "0",
      warps: [],
      nodes: []
    }
  };
}

describe("resource checkpoint actions", () => {
  it("settles production and advances the timestamp", () => {
    const original = makeSnapshot();

    const settled = settleResourceCheckpoint(
      original,
      start + 30_000
    );

    expect(settled.resources[0].amount).toBe("1300");
    expect(settled.resources[1].amount).toBe("1000");
    expect(settled.resourcesAsOfMs).toBe(start + 30_000);

    // The original snapshot must remain unchanged.
    expect(original.resources[0].amount).toBe("1000");
    expect(original.resourcesAsOfMs).toBe(start);
  });

  it("settles the old region before switching", () => {
    const original = makeSnapshot();

    // Farm Surface for 30 seconds, then switch.
    const switched = setFarmingRegion(
      original,
      3,
      start + 30_000
    );

    expect(switched.farmingRegionId).toBe(3);
    expect(switched.resourcesAsOfMs).toBe(start + 30_000);
    expect(switched.resources[0].amount).toBe("1300");
    expect(switched.resources[1].amount).toBe("1000");

    // Farm Penumbra for another 20 seconds.
    const settled = settleResourceCheckpoint(
      switched,
      start + 50_000
    );

    expect(settled.resources[0].amount).toBe("1300");
    expect(settled.resources[1].amount).toBe("1200");
    expect(settled.resourcesAsOfMs).toBe(start + 50_000);
  });

  it("does not count settled production twice", () => {
    const original = makeSnapshot();

    const first = settleResourceCheckpoint(
      original,
      start + 30_000
    );

    const second = settleResourceCheckpoint(
      first,
      start + 50_000
    );

    expect(first.resources[0].amount).toBe("1300");
    expect(second.resources[0].amount).toBe("1500");
  });

  it("preserves static game-save resources", () => {
    const original = makeSnapshot(false);

    const switched = setFarmingRegion(
      original,
      3,
      start + 30_000
    );

    expect(switched.farmingRegionId).toBe(3);
    expect(switched.resourcesAsOfMs).toBeNull();
    expect(switched.resources[0].amount).toBe("1000");
    expect(switched.resources[1].amount).toBe("1000");
  });
  
  it("deducts a timed purchase without double-counting production", () => {
    const original = makeSnapshot();
  
    // Provide current-run progression for the unlock check.
    original.progression.regions = [{
      regionId: 1,
      name: "Surface",
      historicalHighest: 150,
      currentRunHighest: 150,
      clearedSectorIds: []
    }];
  
    // Equip one test component.
    original.titanComponents = [{
      slotNumber: 1,
      coreUpgradeId: 2,
      name: "Test Weapon",
      level: 0,
      gameSaveKey: "test-weapon"
    }];
  
    const definitions: WorkspacePurchaseDefinitions = {
      titan: [{
        core_upgrade_id: 2,
        core_upgrade_name: "Test Weapon",
        base_cost: "100",
        scale: "2",
        resource_type_id: 2,
        sector_unlock: 150,
        component_type: "Weapon",
        game_component_id: "test-weapon",
        game_upgrade_prefix: "test-"
      }],
      crew: [],
      titanSlots: []
    };
  
    // Preview one level after 30 seconds.
    const prepared = prepareWorkspacePurchasePreview(
      original,
      definitions,
      "titan",
      [1],
      start + 30_000,
      1
    );
  
    expect(prepared.snapshot.resources[0].amount).toBe("1300");
    expect(prepared.preview.totalLevelsBought).toBe(1);
    expect(prepared.preview.spent[2]).toBe("100");
  
    // Apply the purchase using the settled checkpoint.
    const purchased = applyWorkspacePurchase(
      prepared.snapshot,
      "titan",
      prepared.preview
    );
  
    expect(purchased.resources[0].amount).toBe("1200");
    expect(purchased.titanComponents[0].level).toBe(1);
    expect(purchased.resourcesAsOfMs).toBe(start + 30_000);
  
    // Another 20 seconds of production.
    const later = settleResourceCheckpoint(
      purchased,
      start + 50_000
    );
  
    expect(later.resources[0].amount).toBe("1400");
    expect(later.resourcesAsOfMs).toBe(start + 50_000);
  
    // Neither preparation nor purchase changes the original.
    expect(original.resources[0].amount).toBe("1000");
    expect(original.titanComponents[0].level).toBe(0);
  });
  
});
