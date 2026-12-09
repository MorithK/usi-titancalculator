
/**
 * Determines whether a resource is produced in
 * the selected farming region.
 *
 * Region IDs:
 * 1 = Surface
 * 2 = Antumbra
 * 3 = Penumbra
 * 4 = Umbra
 */
export function isResourceActive(
  resourceTypeId: number,
  resourceType: string,
  regionId: number
): boolean {
  if (
    !Number.isInteger(regionId) ||
    regionId < 1 ||
    regionId > 4
  ) {
    return false;
  }

  // Crew points are earned through progression thresholds,
  // not continuous resource production.
  if (resourceType === "Crew Point") {
    return false;
  }
  
  // Other non-fragment resources are not region-restricted.
  if (resourceType !== "Fragment") {
    return true;
  }

  switch (regionId) {
    case 1:
      return resourceTypeId === 1 ||
             resourceTypeId === 2;

    case 2:
      return resourceTypeId === 1 ||
             resourceTypeId === 3;

    case 3:
      return resourceTypeId === 1 ||
             resourceTypeId === 4;

    case 4:
      return resourceTypeId >= 1 &&
             resourceTypeId <= 4;

    default:
      return false;
  }
}
