
import Decimal from "decimal.js";
import type {
  //PlayerSnapshot,
  PlayerWorkspace
} from "@/types/playerWorkspace";

export interface WorkspaceChange {
  category: "region" | "titan" | "crew" | "resource";
  id: number;
  name: string;
  field: string;
  before: string;
  after: string;
}

export interface WorkspaceDiff {
  changes: WorkspaceChange[];
  hasChanges: boolean;
  baselineAsOfMs: number | null;
  simulatedAsOfMs: number | null;
}

/**
 * Compares checkpoint values, not live projected values.
 *
 * A resource difference does not necessarily indicate
 * spending because the checkpoints may represent
 * different moments in time.
 */
export function compareWorkspace(
  workspace: PlayerWorkspace
): WorkspaceDiff {
  const baseline = workspace.importedBaseline;
  const simulated = workspace.simulatedState;
  const changes: WorkspaceChange[] = [];

  if (baseline.farmingRegionId !== simulated.farmingRegionId) {
    const names = ["", "Surface", "Antumbra", "Penumbra", "Umbra"];

    changes.push({
      category: "region",
      id: 0,
      name: "Farming Region",
      field: "region",
      before: names[baseline.farmingRegionId] ?? "Unknown",
      after: names[simulated.farmingRegionId] ?? "Unknown"
    });
  }

  // Compare equipment by physical slot, not array position.
  const originalSlots = new Map(
    baseline.titanComponents.map(item => [item.slotNumber, item])
  );
  const currentSlots = new Map(
    simulated.titanComponents.map(item => [item.slotNumber, item])
  );

  const slotNumbers = new Set([
    ...originalSlots.keys(),
    ...currentSlots.keys()
  ]);

  for (const slotNumber of [...slotNumbers].sort((a, b) => a - b)) {
    const before = originalSlots.get(slotNumber);
    const after = currentSlots.get(slotNumber);

    if (before?.coreUpgradeId !== after?.coreUpgradeId) {
      changes.push({
        category: "titan",
        id: slotNumber,
        name: `Titan Slot ${slotNumber}`,
        field: "equipment",
        before: before?.name ?? "Empty",
        after: after?.name ?? "Empty"
      });
    }

    if ((before?.level ?? 0) !== (after?.level ?? 0)) {
      changes.push({
        category: "titan",
        id: slotNumber,
        name: after?.name ?? before?.name ?? `Slot ${slotNumber}`,
        field: "level",
        before: String(before?.level ?? 0),
        after: String(after?.level ?? 0)
      });
    }
  }

  // Compare Crew upgrades by their stable database IDs.
  const originalCrew = new Map(
    baseline.crewUpgrades.map(item => [item.crewUpgradeId, item])
  );

  for (const upgrade of simulated.crewUpgrades) {
    const before = originalCrew.get(upgrade.crewUpgradeId);

    if ((before?.level ?? 0) !== upgrade.level) {
      changes.push({
        category: "crew",
        id: upgrade.crewUpgradeId,
        name: upgrade.name,
        field: "level",
        before: String(before?.level ?? 0),
        after: String(upgrade.level)
      });
    }
  }

  // Compare exact numeric values rather than string formats.
  const originalResources = new Map(
    baseline.resources.map(item => [item.resourceTypeId, item])
  );

  for (const resource of simulated.resources) {
    const before = originalResources.get(resource.resourceTypeId);

    if (!before) continue;

    if (!new Decimal(before.amount).eq(resource.amount)) {
      changes.push({
        category: "resource",
        id: resource.resourceTypeId,
        name: resource.resourceName,
        field: "checkpoint balance",
        before: before.amount,
        after: resource.amount
      });
    }
    const rateChanged = before.perSecond === null || resource.perSecond === null
      ? before.perSecond !== resource.perSecond
      : !new Decimal(before.perSecond).eq(resource.perSecond);
    if (rateChanged) {
      changes.push({
        category: "resource",
        id: resource.resourceTypeId,
        name: resource.resourceName,
        field: "gain per second",
        before: before.perSecond ?? "Unknown",
        after: resource.perSecond ?? "Unknown"
      });
    }
  }

  return {
    changes,
    hasChanges: changes.length > 0,
    baselineAsOfMs: baseline.resourcesAsOfMs ?? null,
    simulatedAsOfMs: simulated.resourcesAsOfMs ?? null
  };
}
