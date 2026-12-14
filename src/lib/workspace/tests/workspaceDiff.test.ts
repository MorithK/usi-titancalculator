
import { describe, expect, it } from "vitest";
import type {
  PlayerSnapshot,
  WorkspaceSource
} from "@/types/playerWorkspace";
import { createPlayerWorkspace } from "../playerWorkspace";
import { compareWorkspace } from "../workspaceDiff";

const source: WorkspaceSource = {
  gameVersion: "test",
  compatibilityVersion: 1,
  gameSaveTimestamp: null,
  importedAt: "2026-11-30T12:00:00.000Z"
};

function makeSnapshot(): PlayerSnapshot {
  return {
    resourcesAsOfMs: 1000,
    farmingRegionId: 1,

    resources: [{
      resourceTypeId: 2,
      gameResourceKey: "Veil",
      resourceName: "Veil",
      resourceType: "Fragment",
      amount: "1000",
      perSecond: "10",
      rawPerSecond: null
    }],

    titanComponents: [{
      slotNumber: 1,
      coreUpgradeId: 2,
      name: "Titan Weapon",
      level: 5,
      gameSaveKey: "weapon"
    }],

    // These tests do not load individual Spliced Crew progression.
    splicedCrew: null,
    crewPoints: null,
    crewUpgrades: [{
      crewUpgradeId: 1,
      saveName: "CrewTest",
      name: "Test Crew Upgrade",
      level: 10
    }],

    progression: {
      currentRegionId: 1,
      currentRegionName: "Surface",
      currentSector: 150,
      currentSectorId: "150",
      currentSectorVariant: null,
      nextUmbraSector: 150,
      regions: []
    },

    warps: {
      tetheredWarpName: "Test",
      residium: "0",
      warps: [],
      nodes: []
    }
  };
}

describe("workspace comparison", () => {
  it("reports no changes for a fresh workspace", () => {
    const workspace = createPlayerWorkspace(
      makeSnapshot(),
      source
    );

    const diff = compareWorkspace(workspace);

    expect(diff.hasChanges).toBe(false);
    expect(diff.changes).toEqual([]);
  });

  it("detects region, Titan, and Crew changes", () => {
    const workspace = createPlayerWorkspace(
      makeSnapshot(),
      source
    );

    workspace.simulatedState.farmingRegionId = 2;
    workspace.simulatedState.titanComponents[0].level = 8;
    workspace.simulatedState.crewUpgrades[0].level = 12;

    const diff = compareWorkspace(workspace);

    expect(diff.changes).toHaveLength(3);
    expect(diff.changes.map(item => item.category))
      .toEqual(["region", "titan", "crew"]);
  });

  it("recognizes numerically equivalent resource balances", () => {
    const workspace = createPlayerWorkspace(
      makeSnapshot(),
      source
    );

    workspace.simulatedState.resources[0].amount = "1e3";

    expect(compareWorkspace(workspace).hasChanges)
      .toBe(false);
  });

  it("detects equipment removal and balance changes", () => {
    const workspace = createPlayerWorkspace(
      makeSnapshot(),
      source
    );

    workspace.simulatedState.titanComponents = [];
    workspace.simulatedState.resources[0].amount = "750";

    const diff = compareWorkspace(workspace);

    expect(diff.changes).toContainEqual(
      expect.objectContaining({
        category: "titan",
        field: "equipment",
        after: "Empty"
      })
    );

    expect(diff.changes).toContainEqual(
      expect.objectContaining({
        category: "resource",
        before: "1000",
        after: "750"
      })
    );
  });

  it("does not mistake a changed timestamp for spending", () => {
    const workspace = createPlayerWorkspace(
      makeSnapshot(),
      source
    );

    workspace.simulatedState.resourcesAsOfMs = 5000;

    const diff = compareWorkspace(workspace);

    expect(diff.hasChanges).toBe(false);
    expect(diff.simulatedAsOfMs).toBe(5000);
  });
});

it("tracks rate-only edits including unknown rates", () => {
  const workspace = createPlayerWorkspace(makeSnapshot(), source);
  workspace.simulatedState.resources[0].perSecond = "1e1";
  expect(compareWorkspace(workspace).hasChanges).toBe(false);
  workspace.simulatedState.resources[0].perSecond = null;
  expect(compareWorkspace(workspace).changes).toEqual([
    expect.objectContaining({field:"gain per second", before:"10", after:"Unknown"})
  ]);
});
