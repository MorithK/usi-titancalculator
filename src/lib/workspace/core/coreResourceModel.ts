
import type { TitanPanelModel } from "@/lib/workspace/core/titanPanelModel";
import { isResourceActive } from "@/lib/workspace/core/resourceActivity";

/**
 * Common resource shape consumed by Core calculations.
 *
 * This is presentation/calculation data, not
 * a persistence record.
 */
export interface CoreResourceRow {
  resource_type_id: number;
  resource_type: string;
  resource_name: string;
  resource_amt: string;
  resource_gain_rate: string;
  last_update: string | null;
  gain_active: boolean;
}

/**
 * Converts workspace resources into the common
 * Core calculation format.
 *
 * No Supabase access or workspace mutation.
 */
export function buildWorkspaceCoreResources(
  model: TitanPanelModel
): CoreResourceRow[] {
  return model.resources
    .filter(resource =>
      resource.resourceType === "Fragment" ||
      resource.resourceType === "Specimen"
    )
    .filter(resource => resource.resourceTypeId !== 10)
    .map(resource => ({
      resource_type_id: resource.resourceTypeId,
      resource_type: resource.resourceType,
      resource_name: resource.resourceName,
      resource_amt: resource.amount,
      resource_gain_rate: resource.perSecond ?? "0",
      last_update: null,
      gain_active:
        resource.perSecond !== null &&
        isResourceActive(
          resource.resourceTypeId,
          resource.resourceType,
          model.farmingRegionId
        )
    }));
}
