
import type { PlayerSnapshot } from "@/types/playerWorkspace";
import type { ResourceDefinition } from "@/lib/saveImport/resourceMapping";
import type { CoreDefinition, CrewDefinition, WarpDefinition, WarpNodeDefinition } from "@/lib/saveImport/importDefinitions";
import type { CoreResourceRow } from "./core/coreResourceModel";
import { mapCloudResourcesToWorkspace } from "./cloudResourceAdapter";
import { mapCloudProgression, type CloudRegionalProgression, type CloudVeilState } from "./cloudProgressionAdapter";
import { mapCloudTitanComponents, type CloudTitanComponent } from "./core/cloudTitanAdapter";
import { mapCloudCrewUpgrades, type CloudCrewUpgrade } from "./core/cloudCrewAdapter";
import { mapCloudWarps, type CloudWarpData } from "./warp/cloudWarpAdapter";
import { mapCloudCrewPoints, type CloudCrewPointState, type CloudCrewPointUpgrade } from "./cloudCrewPointAdapter";
import type { CrewPointUpgradeDefinition } from "@/lib/saveImport/extractors/crewPointUpgrades";

export interface CloudSnapshotInput {
  resources: CoreResourceRow[];  resourceDefinitions: ResourceDefinition[];

  regions: CloudRegionalProgression[];
  veil: CloudVeilState;

  titanComponents: CloudTitanComponent[];
  coreDefinitions: CoreDefinition[];

  crewUpgrades: CloudCrewUpgrade[];
  crewDefinitions: CrewDefinition[];
  /** Permanent Humanity and Corruption progression. */
  crewPointState: CloudCrewPointState | null;

  /** Player-specific permanent purchase records. */
  crewPointUpgrades: CloudCrewPointUpgrade[];

  /** Public permanent purchase reference definitions. */
  crewPointDefinitions: CrewPointUpgradeDefinition[];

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

    // Restore permanent Crew progression using the same
    // snapshot structure as the game save importer.
    crewPoints: mapCloudCrewPoints(
      input.crewPointState,
      input.crewPointUpgrades,
      input.crewPointDefinitions
    ),
    
    warps: mapCloudWarps(
      input.warpData,
      input.warpDefinitions,
      input.warpNodeDefinitions
    )
  };
}
