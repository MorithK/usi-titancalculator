
import type { PlayerSnapshot } from "@/types/playerWorkspace";
import type { ResourceDefinition } from "@/lib/saveImport/resourceMapping";
import type { CoreDefinition, CrewDefinition, WarpDefinition, WarpNodeDefinition } from "@/lib/saveImport/importDefinitions";
import type { CoreResourceRow } from "./core/coreResourceModel";
import { mapCloudResourcesToWorkspace } from "./cloudResourceAdapter";
import { mapCloudProgression, type CloudRegionalProgression, type CloudVeilState } from "./cloudProgressionAdapter";
import { mapCloudTitanComponents, type CloudTitanComponent } from "./core/cloudTitanAdapter";
import { mapCloudCrewUpgrades, type CloudCrewUpgrade } from "./core/cloudCrewAdapter";
import { mapCloudWarps, type CloudWarpData } from "./warp/cloudWarpAdapter";

export interface CloudSnapshotInput {
  resources: CoreResourceRow[];  resourceDefinitions: ResourceDefinition[];

  regions: CloudRegionalProgression[];
  veil: CloudVeilState;

  titanComponents: CloudTitanComponent[];
  coreDefinitions: CoreDefinition[];

  crewUpgrades: CloudCrewUpgrade[];
  crewDefinitions: CrewDefinition[];

  warpData: CloudWarpData;
  warpDefinitions: WarpDefinition[];
  warpNodeDefinitions: WarpNodeDefinition[];

  farmingRegionId: number;
  atMs: number;
}

/**
 * Assembles a complete PlayerSnapshot from authenticated
 * player records and public reference definitions.
 *
 * All input data has already been loaded.
 * This function performs no database operations.
 */
export function buildCloudPlayerSnapshot(
  input: CloudSnapshotInput
): PlayerSnapshot {
  if (
    !Number.isSafeInteger(input.atMs) ||
    input.atMs < 0
  ) {
    throw new Error("Invalid cloud snapshot timestamp.");
  }

  if (
    !Number.isSafeInteger(input.farmingRegionId) ||
    input.farmingRegionId < 1 ||
    input.farmingRegionId > 4
  ) {
    throw new Error("Invalid cloud farming region.");
  }

  return {
    resources: mapCloudResourcesToWorkspace(
      input.resources,
      input.resourceDefinitions,
      input.atMs
      
    ),

    resourcesAsOfMs: input.atMs,

    farmingRegionId: input.farmingRegionId,

    progression: mapCloudProgression(
      input.regions,
      input.veil
    ),

    titanComponents: mapCloudTitanComponents(
      input.titanComponents,
      input.coreDefinitions
    ),

    crewUpgrades: mapCloudCrewUpgrades(
      input.crewUpgrades,
      input.crewDefinitions
    ),

    splicedCrew: null,

    // Permanent Crew progression is not yet loaded
    // from authenticated player storage.
    crewPoints: null,

    warps: mapCloudWarps(
      input.warpData,
      input.warpDefinitions,
      input.warpNodeDefinitions
    )
  };
}
