
import type { PlayerSnapshot } from "@/types/playerWorkspace";

/**
 * Changes the calculator's simulated farming region.
 *
 * Does not modify the imported progression history,
 * resource balances, or equipped components.
 *
 * Returns the original snapshot for invalid
 * or unchanged selections.
 */
export function setFarmingRegion(
  snapshot: PlayerSnapshot,
  regionId: number
): PlayerSnapshot {
  if (
    !Number.isInteger(regionId) ||
    regionId < 1 ||
    regionId > 4 ||
    snapshot.farmingRegionId === regionId
  ) {
    return snapshot;
  }

  return {
    ...snapshot,
    farmingRegionId: regionId
  };
}
