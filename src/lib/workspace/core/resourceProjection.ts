
import type { WorkspaceResource } from "@/types/playerWorkspace";
import { isResourceActive } from "@/lib/workspace/core/resourceActivity";
import { calculateCurrentAmountExact } from "@/utils/resourceMath";

/**
 * Resources measured at a specific moment.
 *
 * The timestamp is part of the checkpoint,
 * not an individual resource amount.
 */
export interface ResourceCheckpoint {
  resources: readonly WorkspaceResource[];
  farmingRegionId: number;
  asOfMs: number;
}

/**
 * Projects resource balances forward in time.
 *
 * Does not mutate the checkpoint or its resources.
 * Does not access Supabase or React.
 *
 * Assumes the farming region and production
 * rates remain unchanged over the interval.
 */
export function projectResourceBalances(
  checkpoint: ResourceCheckpoint,
  atMs: number
): WorkspaceResource[] {
  if (
    !Number.isSafeInteger(checkpoint.asOfMs) ||
    !Number.isSafeInteger(atMs) ||
    checkpoint.asOfMs < 0 ||
    atMs < checkpoint.asOfMs
  ) {
    throw new Error("Invalid resource projection interval.");
  }

  const asOf = new Date(checkpoint.asOfMs).toISOString();

  return checkpoint.resources.map(resource => {
    if (
      resource.perSecond === null ||
      !isResourceActive(
        resource.resourceTypeId,
        resource.resourceType,
        checkpoint.farmingRegionId
      )
    ) {
      return { ...resource };
    }

    const amount = calculateCurrentAmountExact(
      resource.amount,
      resource.perSecond,
      asOf,
      atMs
    );

    if (amount === null) {
      throw new Error(
        `Unable to project resource ${resource.resourceTypeId}.`
      );
    }

    return {
      ...resource,
      amount
    };
  });
}
