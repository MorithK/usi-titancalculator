// These fixtures represent resource-funded system upgrades, not Crew point purchases.

import { describe, expect, it } from "vitest";

import type { PlayerSnapshot } from
  "@/types/playerWorkspace";

import type { CrewPurchaseDefinition } from
  "../core/workspacePurchasePreview";

import { getCrewAffordability } from
  "../core/crewAffordability";

const definition: CrewPurchaseDefinition = {
  system_upgrade_id: 1,
  system_upgrade_name: "Test Upgrade",
  base_cost: "10",
  scale: "1.5",
  resource_type_id: 1,
  upgrade_group: "Compute",
  sector_unlock: null
};

function makeSnapshot(): PlayerSnapshot {
  return {
    resources: [1, 3, 5, 6, 7, 8, 9].map(id => ({
      resourceTypeId: id,
      gameResourceKey: `Resource${id}`,
      resourceName: `Resource ${id}`,
      resourceType: id <= 4 ? "Fragment" : "Specimen",
      amount: "0",
      perSecond: "2",
      rawPerSecond: null
    })),
    resourcesAsOfMs: null,
    farmingRegionId: 1,
    progression: {
      currentRegionId: 1,
      currentRegionName: "Surface",
      currentSector: 150,
      currentSectorId: "150",
      currentSectorVariant: null,
      nextUmbraSector: 150,
      regions: [{
        regionId: 1,
        name: "Surface",
        historicalHighest: 150,
        currentRunHighest: 150,
        clearedSectorIds: []
      }]
    },
    titanComponents: [],
    // These tests do not load individual Spliced Crew progression.
    splicedCrew: null,
    crewPoints: null,
    crewUpgrades: [{
      crewUpgradeId: 1,
      saveName: "TestUpgrade",
      name: "Test Upgrade",
      level: 0
    }],
    warps: {
      tetheredWarpName: "Rumina",
      residium: "0",
      warps: [],
      nodes: []
    }
  };
}

describe("shared Crew affordability", () => {
  it("calculates scaled next cost and waiting time", () => {
    const snapshot = makeSnapshot();

    snapshot.crewUpgrades[0].level = 2;
    snapshot.resources[0].amount = "5";
    snapshot.resources[0].perSecond = "3";

    const result = getCrewAffordability(
      snapshot,
      definition
    );

    expect(result.nextCost).toBe("23");
    expect(result.remaining[1]).toBe("18");
    expect(result.time).toEqual({
      status: "waiting",
      seconds: "6"
    });
  });

  it("does not project an inactive Fragment", () => {
    const snapshot = makeSnapshot();

    const result = getCrewAffordability(snapshot, {
      ...definition,
      resource_type_id: 3
    });

    expect(result.time).toEqual({
      status: "unreachable"
    });
  });

  it("uses production after changing farming region", () => {
    const snapshot = makeSnapshot();
    snapshot.farmingRegionId = 2;

    const result = getCrewAffordability(snapshot, {
      ...definition,
      resource_type_id: 3
    });

    expect(result.time).toEqual({
      status: "waiting",
      seconds: "5"
    });
  });

  it("uses the slowest of five Specimen requirements", () => {
    const snapshot = makeSnapshot();

    const result = getCrewAffordability(snapshot, {
      ...definition,
      resource_type_id: 10
    });

    expect(result.time).toEqual({
      status: "waiting",
      seconds: "5"
    });

    expect(Object.keys(result.remaining)).toHaveLength(5);
  });

  it("identifies upgrades locked in the current run", () => {
    const snapshot = makeSnapshot();

    const result = getCrewAffordability(snapshot, {
      ...definition,
      sector_unlock: 155
    });

    expect(result.status).toBe("locked");
    expect(result.nextCost).toBeNull();
  });

  it("does not invent a rate for missing resource data", () => {
    const snapshot = makeSnapshot();
    snapshot.resources[0].perSecond = null;

    const result = getCrewAffordability(
      snapshot,
      definition
    );

    expect(result.time).toEqual({
      status: "invalid"
    });
  });
});
