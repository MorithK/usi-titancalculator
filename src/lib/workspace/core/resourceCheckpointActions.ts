
import type { PlayerSnapshot } from "@/types/playerWorkspace";
import { projectResourceBalances } from "@/lib/workspace/core/resourceProjection";

/**
 * Advances a simulated snapshot's resource balances
 * to a specified point in time.
 *
 * This creates a new checkpoint without altering
 * the imported baseline or changing other player data.
 */
export function settleResourceCheckpoint(
  snapshot: PlayerSnapshot,
  atMs: number
): PlayerSnapshot {
  const asOfMs = snapshot.resourcesAsOfMs;

  // Existing static game-save snapshots remain unchanged.
  if (asOfMs === null || asOfMs === undefined) {
    return snapshot;
  }

  if (
    !Number.isSafeInteger(atMs) ||
    !Number.isSafeInteger(asOfMs) ||
    asOfMs < 0 ||
    atMs < asOfMs
  ) {
    throw new Error("Invalid resource checkpoint time.");
  }

  if (atMs === asOfMs) {
    return snapshot;
  }

  const resources = projectResourceBalances(
    {
      resources: snapshot.resources,
      farmingRegionId: snapshot.farmingRegionId,
      asOfMs
    },
    atMs
  );

  return {
    ...snapshot,
    resources,
    resourcesAsOfMs: atMs
  };
}
