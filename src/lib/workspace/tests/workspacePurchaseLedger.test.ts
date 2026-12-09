// These fixtures represent resource-funded system upgrades, not Crew point purchases.

import { describe, expect, it } from "vitest";

import type {
  PlayerSnapshot,
  WorkspaceSource
} from "@/types/playerWorkspace";

import {
  createPlayerWorkspace,
  resetSimulation
} from "../playerWorkspace";

import {
  buildWorkspacePurchasePreview,
  type WorkspacePurchaseDefinitions
} from "../core/workspacePurchasePreview";

import {
  applyRecordedPurchase,
  summarizeRecordedSpending
} from "../core/workspacePurchaseLedger";

const source: WorkspaceSource = {
  gameVersion: "test",
  compatibilityVersion: 1,
  gameSaveTimestamp: null,
  importedAt: "2026-11-30T12:00:00.000Z"
};

const definitions: WorkspacePurchaseDefinitions = {
  titan: [],
  titanSlots: [],
  crew: [{
    system_upgrade_id: 1,
    system_upgrade_name: "Test Compute",
    base_cost: "10",
    scale: "1",
    resource_type_id: 1,
    upgrade_group: "Compute",
    sector_unlock: null
  }]
};

function makeSnapshot(): PlayerSnapshot {
  return {
    resourcesAsOfMs: null,
    farmingRegionId: 1,

    resources: [{
      resourceTypeId: 1,
      gameResourceKey: "TestResource",
      resourceName: "Test Resource",
      resourceType: "Fragment",
      amount: "100",
      perSecond: "0",
      rawPerSecond: null
    }],

    titanComponents: [],

    // These tests do not load individual Spliced Crew progression.
    splicedCrew: null,
    crewPoints: null,
    crewUpgrades: [{
      crewUpgradeId: 1,
      saveName: "TestCompute",
      name: "Test Compute",
      level: 0
    }],

    progression: {
      currentRegionId: 1,
      currentRegionName: "Surface",
      currentSector: 150,
      currentSectorId: "150",
      currentSectorVariant: null,
      nextUmbraSector: 150,
      regions: [
        {
          regionId: 1,
          name: "Surface",
          historicalHighest: 150,
          currentRunHighest: 150,
          clearedSectorIds: []
        }
      ]
    },

    warps: {
      tetheredWarpName: "Rumina",
      residium: "0",
      warps: [],
      nodes: []
    }
  };
}

describe("workspace purchase ledger", () => {
  it("records accepted purchases and spending", () => {
    const workspace = createPlayerWorkspace(
      makeSnapshot(),
      source
    );

    const preview = buildWorkspacePurchasePreview(
      workspace.simulatedState,
      definitions,
      "crew",
      [1],
      1
    );

    const updated = applyRecordedPurchase(
      workspace,
      workspace.simulatedState,
      "crew",
      preview,
      5000
    );

    expect(updated.purchaseLedger).toHaveLength(1);
    expect(updated.purchaseLedger[0].spent).toEqual({
      1: "10"
    });

    expect(updated.purchaseLedger[0].upgrades[0])
      .toMatchObject({
        id: 1,
        beforeLevel: 0,
        afterLevel: 1,
        levelsBought: 1
      });

    expect(updated.simulatedState.resources[0].amount)
      .toBe("90");

    expect(workspace.purchaseLedger).toEqual([]);
    expect(workspace.simulatedState.resources[0].amount)
      .toBe("100");
  });

  it("rejects stale purchases without recording them", () => {
    const workspace = createPlayerWorkspace(
      makeSnapshot(),
      source
    );

    const original = workspace.simulatedState;

    const preview = buildWorkspacePurchasePreview(
      original,
      definitions,
      "crew",
      [1],
      1
    );

    const first = applyRecordedPurchase(
      workspace, original, "crew", preview, 5000
    );

    const stale = applyRecordedPurchase(
      first, original, "crew", preview, 6000
    );

    expect(stale).toBe(first);
    expect(stale.purchaseLedger).toHaveLength(1);
  });

  it("accumulates spending across purchases", () => {
    const initial = createPlayerWorkspace(
      makeSnapshot(),
      source
    );

    const firstPreview = buildWorkspacePurchasePreview(
      initial.simulatedState,
      definitions,
      "crew",
      [1],
      1
    );

    const first = applyRecordedPurchase(
      initial,
      initial.simulatedState,
      "crew",
      firstPreview,
      5000
    );

    const secondPreview = buildWorkspacePurchasePreview(
      first.simulatedState,
      definitions,
      "crew",
      [1],
      1
    );

    const second = applyRecordedPurchase(
      first,
      first.simulatedState,
      "crew",
      secondPreview,
      6000
    );

    expect(second.purchaseLedger).toHaveLength(2);
    expect(second.purchaseLedger[1].sequence).toBe(2);

    expect(
      summarizeRecordedSpending(second.purchaseLedger)
    ).toEqual({ 1: "20" });
  });

  it("clears transaction history on reset", () => {
    const initial = createPlayerWorkspace(
      makeSnapshot(),
      source
    );

    const preview = buildWorkspacePurchasePreview(
      initial.simulatedState,
      definitions,
      "crew",
      [1],
      1
    );

    const purchased = applyRecordedPurchase(
      initial,
      initial.simulatedState,
      "crew",
      preview,
      5000
    );

    const reset = resetSimulation(purchased);

    expect(reset.purchaseLedger).toEqual([]);
    expect(reset.hasUnsavedChanges).toBe(false);
    expect(reset.simulatedState.resources[0].amount)
      .toBe("100");
  });
});
