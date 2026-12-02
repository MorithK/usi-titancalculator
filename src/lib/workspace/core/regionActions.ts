
import type { PlayerSnapshot } from "@/types/playerWorkspace";
import { settleResourceCheckpoint } from "@/lib/workspace/core/resourceCheckpointActions";

/**
 * Changes the simulated farming region.
 *
 * First settles accumulated resources using the OLD
 * region, then changes the region for future production.
 *
 * Static game-save snapshots remain static.
 */
export function setFarmingRegion(
  snapshot: PlayerSnapshot,
  regionId: number,
  atMs: number
): PlayerSnapshot {
  if (
    !Number.isInteger(regionId) ||
    regionId < 1 ||
    regionId > 4 ||
    snapshot.farmingRegionId === regionId
  ) {
    return snapshot;
  }

  // Settle production using the previous farming region.
  const settled = settleResourceCheckpoint(
    snapshot,
    atMs
  );

  return {
    ...settled,
    farmingRegionId: regionId
  };
}
