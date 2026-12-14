import Decimal from "decimal.js";
import { isResourceActive } from "./resourceActivity";

/**
 * An inactive regional fragment's zero/missing rate is not a new
 * measurement of its farming rate. The cloud importer already retains
 * the stored rate when passed null. Do not use the raw pre-modifier rate.
 */
export function rateForImport(
  resource: { resourceTypeId: number; resourceType: string; perSecond: string | null },
  regionId: number
): string | null {
  const rate = resource.perSecond;
  if (resource.resourceType === "Fragment" &&
      !isResourceActive(resource.resourceTypeId, resource.resourceType, regionId) &&
      (rate === null || new Decimal(rate).isZero())) return null;
  return rate;
}

/** Guests retain the last imported rate within their existing workspace. */
export function rateForGuestImport(
  resource: { resourceTypeId: number; resourceType: string; perSecond: string | null },
  regionId: number,
  previousRate: string | null
): string | null {
  const rate = rateForImport(resource, regionId);
  if (resource.resourceType === "Fragment" &&
      !isResourceActive(resource.resourceTypeId, resource.resourceType, regionId)) {
    return rate ?? previousRate;
  }
  return rate;
}
