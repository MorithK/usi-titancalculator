
import { supabase } from "@/utils/supabase";
import { rateForImport } from "@/lib/workspace/core/resourceImportRate";
import type { MappedResource } from "./resourceMapping";
import type { ImportedProgression } from "./extractors/progression";
import type { ImportedTitanComponent } from "./extractors/titanComponents";
import type { ImportedWarps } from "./extractors/warps";
import type { ImportedCrewUpgrade } from "./extractors/crewUpgrades";
import type { SplicedCrewMember } from "./extractors/splicedCrew";
import type { ImportedCrewPointState } from "./extractors/crewPointUpgrades";

export interface SnapshotImportResult {
  success: boolean;
  resources_imported: number;
  regions_imported: number;
  titan_components_imported: number;
  highest_sector: number;
  region_id: number;
  imported_at: string;
  warps_imported: number;
  warp_nodes_imported: number;
  crew_upgrades_imported: number;
  spliced_crew_imported: number;
  /** Set by the application after refreshing the saved cloud state. */
  workspaceRestored?: boolean;
}

export interface SaveArchiveMetadata {
  importString: string;
  gameVersion: string;
  compatibilityVersion: number;
  gameTimestamp: number | null;
  saveName: string;
  playerNotes?: string;
  reintegrations: number | null;
  /** UI-only confirmation flag; not sent to the database. */
  restoreFromHistory?: boolean;
}

export type ApplyResourceImport = (
  resources: MappedResource[],
  progression: ImportedProgression,
  titanComponents: ImportedTitanComponent[],
  warps: ImportedWarps,
  crewUpgrades: ImportedCrewUpgrade[],
  splicedCrew: SplicedCrewMember[],
  crewPoints: ImportedCrewPointState | null,
  archive: SaveArchiveMetadata
) => Promise<SnapshotImportResult>;

export async function importPlayerSnapshot(
  resources: MappedResource[],
  progression: ImportedProgression,
  titanComponents: ImportedTitanComponent[],
  warps: ImportedWarps,
  crewUpgrades: ImportedCrewUpgrade[],
  splicedCrew: SplicedCrewMember[],
  crewPoints: ImportedCrewPointState | null,
  archive: SaveArchiveMetadata
): Promise<SnapshotImportResult> 
{ 
  if (resources.length === 0) {
    throw new Error("No mapped resources to import.");
  }
  
  /**
   * Validate the expected Titan equipment count.
   *
   * Five permanent components must always be present.
   * The two optional utility slots may be empty, producing
   * a valid import containing five, six or seven records.
   *
   * The Titan extractor performs the more detailed checks
   * for required slots, component compatibility and duplicates.
   */
  if (
    titanComponents.length < 5 ||
    titanComponents.length > 7
  ) {
    throw new Error(
      "The game save must contain five to seven Titan components."
    );
  }
  
  const payload = resources.map(resource => ({
    game_resource_key: resource.gameResourceKey,
    resource_amt: resource.amount,
    resource_gain_rate: rateForImport(resource, progression.currentRegionId),
  }));

  const progressionPayload = {
    currentRegionId: progression.currentRegionId,
    currentSector: progression.currentSector,
    currentSectorId: progression.currentSectorId,
    nextUmbraSector: progression.nextUmbraSector,
    regions: progression.regions.map(region => ({
      regionId: region.regionId,
      historicalHighest: region.historicalHighest,
      currentRunHighest: region.currentRunHighest,
      clearedSectorIds: region.clearedSectorIds,
    })),
  };

  const { data, error } = await supabase.rpc(
    "import_player_snapshot_with_crew",
    {
      p_resources: payload,
      p_progression: progressionPayload,
      p_warps: warps,
      p_titan_components: titanComponents.map(item => ({
        slotNumber: item.slotNumber,
        coreUpgradeId: item.coreUpgradeId,
        level: item.level,
      })),
      p_crew_upgrades: crewUpgrades.map(item => ({
        crewUpgradeId: item.crewUpgradeId,
        saveName: item.saveName,
        level: item.level,
      })),
      // Permanent Humanity and Corruption progression.
      // Null means the imported save did not supply this state.
      p_crew_points: crewPoints,
      p_spliced_crew: splicedCrew,
      p_import_string: archive.importString,
      p_game_version: archive.gameVersion,
      p_compatibility_version: archive.compatibilityVersion,
      p_game_timestamp: archive.gameTimestamp,
      p_save_name: archive.saveName,
      p_player_notes: archive.playerNotes?.trim() || null,
      p_reintegrations: archive.reintegrations
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  if (
    !data?.success ||
    data.regions_imported !== progression.regions.length ||
    data.titan_components_imported !== titanComponents.length ||
    data.crew_upgrades_imported !== crewUpgrades.length ||
    data.spliced_crew_imported !== splicedCrew.length ||
    data.warps_imported !== warps.warps.length ||
    data.warp_nodes_imported !== warps.nodes.length ||
    data.resources_imported !== resources.length ||
  
    // Verify that every permanent Crew purchase record
    // was included in the successful import.
    data.crew_points_imported !==
      (crewPoints?.upgrades.length ?? 0)
  ) {
    throw new Error(
      "Game save import returned incomplete results."
    );
  }
  return data as SnapshotImportResult;
}
