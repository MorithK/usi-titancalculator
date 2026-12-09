// These fixtures represent resource-funded system upgrades, not Crew point purchases.

import { describe, expect, it } from "vitest";

import type { PlayerSnapshot } from "@/types/playerWorkspace";
import type {
  WorkspacePurchaseDefinitions
} from "../core/workspacePurchasePreview";

import {
  buildWorkspacePurchasePreview
} from "../core/workspacePurchasePreview";

import {
  applyWorkspacePurchase
} from "../core/applyWorkspacePurchase";

const definitions: WorkspacePurchaseDefinitions = {
  titan: [],
  titanSlots: [],
  crew: [
    {
      system_upgrade_id: 1,
      system_upgrade_name: "Test Compute",
      base_cost: "10",
      scale: "1",
      resource_type_id: 1,
      upgrade_group: "Compute",
      sector_unlock: null
    },
    {
      system_upgrade_id: 2,
      system_upgrade_name: "Test Reactor",
      base_cost: "10",
      scale: "1",
      resource_type_id: 10,
      upgrade_group: "Reactor",
      sector_unlock: null
    }
  ]
};

function makeSnapshot(): PlayerSnapshot {
  return {
    resources: [1, 5, 6, 7, 8, 9].map(id => ({
      resourceTypeId: id,
      resourceName: `Resource ${id}`,
      resourceType: id === 1 ? "Fragment" : "Specimen",
      gameResourceKey: `TestResource${id}`,
      amount: "100",
      perSecond: "0",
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
    crewUpgrades: [
      {
        crewUpgradeId: 1,
        saveName: "TestCompute",
        name: "Test Compute",
        level: 0
      },
      {
        crewUpgradeId: 2,
        saveName: "TestReactor",
        name: "Test Reactor",
        level: 0
      }
    ],
    warps: {
      tetheredWarpName: "Rumina",
      residium: "0",
      warps: [],
      nodes: []
    }
  };
}

describe("shared workspace Crew purchasing", () => {
  it("purchases a Compute upgrade using its resource", () => {
    const snapshot = makeSnapshot();

    const preview = buildWorkspacePurchasePreview(
      snapshot,
      definitions,
      "crew",
      [1],
      1
    );

    expect(preview.totalLevelsBought).toBe(1);

    const updated = applyWorkspacePurchase(
      snapshot,
      "crew",
      preview
    );

    expect(updated.crewUpgrades[0].level).toBe(1);
    expect(updated.resources[0].amount).toBe("90");

    expect(snapshot.crewUpgrades[0].level).toBe(0);
    expect(snapshot.resources[0].amount).toBe("100");
  });

  it("deducts a Reactor purchase from all five Specimens", () => {
    const snapshot = makeSnapshot();

    const preview = buildWorkspacePurchasePreview(
      snapshot,
      definitions,
      "crew",
      [2],
      1
    );

    const updated = applyWorkspacePurchase(
      snapshot,
      "crew",
      preview
    );

    expect(updated.crewUpgrades[1].level).toBe(1);

    for (const id of [5, 6, 7, 8, 9]) {
      expect(updated.resources.find(
        resource => resource.resourceTypeId === id
      )?.amount).toBe("90");
    }

    expect(updated.resources[0].amount).toBe("100");
  });

  it("rejects a stale Crew purchase preview", () => {
    const snapshot = makeSnapshot();

    const preview = buildWorkspacePurchasePreview(
      snapshot,
      definitions,
      "crew",
      [1],
      1
    );

    const changed: PlayerSnapshot = {
      ...snapshot,
      crewUpgrades: snapshot.crewUpgrades.map(upgrade =>
        upgrade.crewUpgradeId === 1
          ? { ...upgrade, level: 5 }
          : upgrade
      )
    };

    expect(() =>
      applyWorkspacePurchase(changed, "crew", preview)
    ).toThrow("Refresh the preview");
  });

  it("does not change unrelated Titan or Warp state", () => {
    const snapshot = makeSnapshot();

    const preview = buildWorkspacePurchasePreview(
      snapshot,
      definitions,
      "crew",
      [1],
      1
    );

    const updated = applyWorkspacePurchase(
      snapshot,
      "crew",
      preview
    );

    expect(updated.titanComponents)
      .toEqual(snapshot.titanComponents);

    expect(updated.warps).toEqual(snapshot.warps);
    expect(updated.progression).toEqual(snapshot.progression);
  });
});
