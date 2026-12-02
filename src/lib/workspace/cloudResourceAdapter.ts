
import type { CoreResourceRow } from "@/lib/workspace/core/coreResourceModel";
import type { WorkspaceResource } from "@/types/playerWorkspace"; 
import type { ResourceDefinition } from "@/lib/saveImport/resourceMapping";
import { calculateCurrentAmountExact, getEffectiveGainRate } from "@/utils/resourceMath";

/**
 * Converts authenticated resource records into
 * workspace resource snapshots.
 *
 * Balances are calculated at a single point in time.
 * This function does not modify its inputs or
 * access Supabase.
 */
export function mapCloudResourcesToWorkspace(
  resources: CoreResourceRow[],
  definitions: ResourceDefinition[],
  atMs: number
): WorkspaceResource[] {
  if (!Number.isFinite(atMs)) {
    throw new Error("Invalid snapshot timestamp.");
  }

  const definitionsById = new Map(
    definitions.map(definition => [
      definition.resource_type_id,
      definition
    ])
  );

  return resources.map(resource => {
    const definition = definitionsById.get(
      resource.resource_type_id
    );

    if (!definition?.game_resource_key) {
      throw new Error(
        `Missing resource definition for ${resource.resource_type_id}.`
      );
    }

    const amount = calculateCurrentAmountExact(
      resource.resource_amt,
      getEffectiveGainRate(resource),
      resource.last_update,
      atMs
    );

    if (amount === null) {
      throw new Error(
        `Invalid resource timestamp for ${resource.resource_type_id}.`
      );
    }

    return {
      resourceTypeId: resource.resource_type_id,
      gameResourceKey: definition.game_resource_key,
      resourceName: definition.resource_name,
      resourceType: definition.resource_type,
      amount,
      // Fragment availability changes with farming region.
      // Preserve its rate for future region switches.
      //
      // Other resources use their current effective rate,
      // so an inactive Specimen cannot begin generating.
      perSecond:
        resource.resource_type === "Fragment"
          ? resource.resource_gain_rate
          : getEffectiveGainRate(resource),     
      rawPerSecond: null
    };
  });
}
