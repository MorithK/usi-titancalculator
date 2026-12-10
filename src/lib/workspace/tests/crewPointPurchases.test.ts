import { describe, expect, it } from "vitest";

import type {
  PlayerSnapshot
} from "@/types/playerWorkspace";

import type {
  CrewPointUpgradeDefinition
} from "@/lib/saveImport/extractors/crewPointUpgrades";

import {
  previewCrewPointPurchase,
  applyCrewPointPurchase
} from "../crew/crewPointPurchases";

/**
 * Synthetic reference catalog containing:
 *
 * Humanity row 1: two upgrades
 * Humanity row 2: one upgrade with prerequisites
 * Corruption row 1: one independent upgrade
 */
const definitions: CrewPointUpgradeDefinition[] = [
  {
    crew_upgrade_id: 1,
    crew_upgrade_name: "Humanity Test A",
    game_save_key: "TestHumanityA",
    upgrade_group: "Humanity",
    upgrade_row: 1,
    point_cost: 1,
    max_purchases: 1,
    prerequisite_rule_key: null
  },
  {
    crew_upgrade_id: 2,
    crew_upgrade_name: "Humanity Test B",
    game_save_key: "TestHumanityB",
    upgrade_group: "Humanity",
    upgrade_row: 1,
    point_cost: 1,
    max_purchases: 1,
    prerequisite_rule_key: null
  },
  {
    crew_upgrade_id: 3,
    crew_upgrade_name: "Humanity Test C",
    game_save_key: "TestHumanityC",
    upgrade_group: "Humanity",
    upgrade_row: 2,
    point_cost: 2,
    max_purchases: 1,
    prerequisite_rule_key: "previous_track_row_complete"
  },
  {
    crew_upgrade_id: 4,
    crew_upgrade_name: "Corruption Test A",
    game_save_key: "TestCorruptionA",
    upgrade_group: "Corruption",
    upgrade_row: 1,
    point_cost: 2,
    max_purchases: 1,
    prerequisite_rule_key: null
  }
];

/**
 * Creates independent test snapshots with configurable
 * Humanity and Corruption point balances.
 */
function makeSnapshot(
  humanity = "5",
  corruption = "6"
): PlayerSnapshot {
  return {
    resources: [
      {
        resourceTypeId: 13,
        resourceName: "Humanity Points",
        resourceType: "Crew Point",
        gameResourceKey: "HumanityPoint",
        amount: humanity,
        perSecond: "0",
        rawPerSecond: null
      },
      {
        resourceTypeId: 14,
        resourceName: "Corruption Points",
        resourceType: "Crew Point",
        gameResourceKey: "CorruptionPoint",
        amount: corruption,
        perSecond: "0",
        rawPerSecond: null
      }
    ],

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
    crewUpgrades: [],
    splicedCrew: null,

    crewPoints: {
      humanity: {
        highestCutoff: 100,
        autoPurchase: false
      },
      corruption: {
        highestCutoff: 200,
        autoPurchase: false
      },
      upgrades: definitions.map(definition => ({
        crewUpgradeId: definition.crew_upgrade_id,
        saveKey: definition.game_save_key,
        track: definition.upgrade_group,
        row: definition.upgrade_row,
        purchased: false,
        unlocked: definition.upgrade_row === 1
      }))
    },

    warps: {
      tetheredWarpName: "Rumina",
      residium: "0",
      warps: [],
      nodes: []
    }
  };
}

describe("permanent Crew point purchases", () => {

  it("previews an affordable Humanity purchase", () => {
    const snapshot = makeSnapshot();

    const preview = previewCrewPointPurchase(
      snapshot, definitions, 1
    );

    expect(preview.canPurchase).toBe(true);
    expect(preview.cost).toBe("1");
    expect(preview.balanceBefore).toBe("5");
    expect(preview.balanceAfter).toBe("4");
    expect(preview.resourceTypeId).toBe(13);
  });

  it("applies a purchase without mutating its source", () => {
    const snapshot = makeSnapshot();
    const original = structuredClone(snapshot);

    const preview = previewCrewPointPurchase(
      snapshot, definitions, 1
    );

    const updated = applyCrewPointPurchase(
      snapshot, definitions, preview
    );

    expect(updated.resources[0].amount).toBe("4");

    expect(updated.crewPoints?.upgrades[0].purchased)
      .toBe(true);

    // Verify the entire original snapshot is unchanged.
    expect(snapshot).toEqual(original);
    expect(updated).not.toBe(snapshot);
  });

  it("uses only the correct track currency", () => {
    const snapshot = makeSnapshot();

    const preview = previewCrewPointPurchase(
      snapshot, definitions, 4
    );

    const updated = applyCrewPointPurchase(
      snapshot, definitions, preview
    );

    expect(updated.resources[0].amount).toBe("5");
    expect(updated.resources[1].amount).toBe("4");

    expect(updated.crewPoints?.upgrades[3].purchased)
      .toBe(true);

    expect(updated.crewPoints?.upgrades[0].purchased)
      .toBe(false);
  });

  it("allows spending the entire available balance", () => {
    const snapshot = makeSnapshot("1");

    const preview = previewCrewPointPurchase(
      snapshot, definitions, 1
    );

    expect(preview.canPurchase).toBe(true);
    expect(preview.balanceAfter).toBe("0");

    const updated = applyCrewPointPurchase(
      snapshot, definitions, preview
    );

    expect(updated.resources[0].amount).toBe("0");
  });

  it("rejects insufficient points", () => {
    const snapshot = makeSnapshot("0");

    const preview = previewCrewPointPurchase(
      snapshot, definitions, 1
    );

    expect(preview.canPurchase).toBe(false);
    expect(preview.reason)
      .toBe("Insufficient Humanity points.");
    expect(preview.balanceAfter).toBe("0");

    expect(() =>
      applyCrewPointPurchase(
        snapshot, definitions, preview
      )
    ).toThrow();
  });

  it("rejects an already purchased upgrade", () => {
    const snapshot = makeSnapshot();

    snapshot.crewPoints!.upgrades[0].purchased = true;

    const preview = previewCrewPointPurchase(
      snapshot, definitions, 1
    );

    expect(preview.canPurchase).toBe(false);
    expect(preview.reason).toBe("Already purchased.");
  });

  it("rejects a locked upgrade", () => {
    const snapshot = makeSnapshot();

    const preview = previewCrewPointPurchase(
      snapshot, definitions, 3
    );

    expect(preview.canPurchase).toBe(false);
    expect(preview.reason).toBe("Upgrade is locked.");
  });

  it("rejects an incomplete previous row", () => {
    const snapshot = makeSnapshot();

    // Unlock the target artificially to test the
    // prerequisite guard independently.
    snapshot.crewPoints!.upgrades[2].unlocked = true;
    snapshot.crewPoints!.upgrades[0].purchased = true;

    const preview = previewCrewPointPurchase(
      snapshot, definitions, 3
    );

    expect(preview.canPurchase).toBe(false);
    expect(preview.reason)
      .toBe("Complete the previous row first.");
  });

  it("allows a purchase when prerequisites are satisfied", () => {
    const snapshot = makeSnapshot();

    snapshot.crewPoints!.upgrades[0].purchased = true;
    snapshot.crewPoints!.upgrades[1].purchased = true;
    snapshot.crewPoints!.upgrades[2].unlocked = true;

    const preview = previewCrewPointPurchase(
      snapshot, definitions, 3
    );

    expect(preview.canPurchase).toBe(true);
    expect(preview.balanceAfter).toBe("3");
  });

  it("rejects unsupported prerequisite rules", () => {
    const snapshot = makeSnapshot();

    const changedDefinitions = definitions.map(def =>
      def.crew_upgrade_id === 1
        ? {
            ...def,
            prerequisite_rule_key: "unknown_rule"
          }
        : def
    );

    const preview = previewCrewPointPurchase(
      snapshot, changedDefinitions, 1
    );

    expect(preview.canPurchase).toBe(false);
    expect(preview.reason)
      .toBe("Unsupported prerequisite rule.");
  });

  it("rejects a stale balance preview", () => {
    const snapshot = makeSnapshot();

    const preview = previewCrewPointPurchase(
      snapshot, definitions, 1
    );

    // The balance has changed, although the purchase
    // is still technically affordable.
    const changed = makeSnapshot("4");

    expect(() =>
      applyCrewPointPurchase(
        changed, definitions, preview
      )
    ).toThrow("Refresh the preview");
  });

  it("rejects a stale purchase definition", () => {
    const snapshot = makeSnapshot();

    const preview = previewCrewPointPurchase(
      snapshot, definitions, 1
    );

    const changedDefinitions = definitions.map(def =>
      def.crew_upgrade_id === 1
        ? { ...def, point_cost: 2 }
        : def
    );

    expect(() =>
      applyCrewPointPurchase(
        snapshot, changedDefinitions, preview
      )
    ).toThrow("Refresh the preview");
  });

  it("prevents applying the same purchase twice", () => {
    const snapshot = makeSnapshot();

    const preview = previewCrewPointPurchase(
      snapshot, definitions, 1
    );

    const updated = applyCrewPointPurchase(
      snapshot, definitions, preview
    );

    expect(() =>
      applyCrewPointPurchase(
        updated, definitions, preview
      )
    ).toThrow("Already purchased");
  });

  it("rejects fractional point balances", () => {
    const snapshot = makeSnapshot("1.5");

    expect(() =>
      previewCrewPointPurchase(
        snapshot, definitions, 1
      )
    ).toThrow("Invalid Crew point balance");
  });

  it("rejects negative point balances", () => {
    const snapshot = makeSnapshot("-1");

    expect(() =>
      previewCrewPointPurchase(
        snapshot, definitions, 1
      )
    ).toThrow("Invalid Crew point balance");
  });

  it("rejects a missing currency", () => {
    const snapshot = makeSnapshot();

    snapshot.resources = snapshot.resources.filter(
      resource =>
        resource.gameResourceKey !== "HumanityPoint"
    );

    expect(() =>
      previewCrewPointPurchase(
        snapshot, definitions, 1
      )
    ).toThrow("Missing Crew point currency");
  });

  it("rejects unavailable Crew progression", () => {
    const snapshot = makeSnapshot();
    snapshot.crewPoints = null;

    expect(() =>
      previewCrewPointPurchase(
        snapshot, definitions, 1
      )
    ).toThrow("Crew point progression is unavailable");
  });

  it("preserves unrelated progression and settings", () => {
    const snapshot = makeSnapshot();

    const preview = previewCrewPointPurchase(
      snapshot, definitions, 1
    );

    const updated = applyCrewPointPurchase(
      snapshot, definitions, preview
    );

    expect(updated.progression)
      .toEqual(snapshot.progression);

    expect(updated.titanComponents)
      .toEqual(snapshot.titanComponents);

    expect(updated.warps)
      .toEqual(snapshot.warps);

    expect(updated.crewUpgrades)
      .toEqual(snapshot.crewUpgrades);

    expect(updated.crewPoints?.humanity)
      .toEqual(snapshot.crewPoints?.humanity);

    expect(updated.crewPoints?.corruption)
      .toEqual(snapshot.crewPoints?.corruption);
  });
});