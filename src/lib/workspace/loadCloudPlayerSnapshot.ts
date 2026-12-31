// Resource-funded Crew, Compute and Reactor upgrades use system upgrade tables.
// Legacy Crew DTO/RPC names are retained for compatibility; Humanity/Corruption
// point purchases and Spliced Crew rank allocations are separate systems.

import { supabase } from "@/utils/supabase";

import {
  loadPublicImportDefinitions
} from "@/lib/saveImport/importDefinitions";

import {
  loadPublicResourceDefinitions
} from "@/lib/saveImport/resourceMapping";

import type { PlayerSnapshot } from "@/types/playerWorkspace";
import type { CoreResourceRow } from "./core/coreResourceModel";

import type {
  CloudSnapshotInput
} from "./cloudSnapshotAdapter";

import {
  buildCloudPlayerSnapshot
} from "./cloudSnapshotAdapter";

import { isResourceActive } from "./core/resourceActivity";
import { restoreArchivedGameSave } from "./cloudCorePlanningAdapter";
import { extractCorePlanning } from "@/lib/saveImport/extractors/corePlanning";
import { extractSynth } from "@/lib/saveImport/extractors/synth";
import { restoreSplicedCrew } from "./cloudSplicedCrewAdapter";

/**
 * Loads an authenticated player's current cloud state
 * into a shared PlayerSnapshot.
 *
 * This function only reads Supabase records.
 * It does not update PlayerWorkspace or save anything.
 */
export async function loadCloudPlayerSnapshot(
  atMs: number = Date.now(),
  importString?: string
): Promise<PlayerSnapshot> {
  if (!Number.isSafeInteger(atMs) || atMs < 0) {
    throw new Error("Invalid cloud load timestamp.");
  }

  const { data: auth, error: authError } =
    await supabase.auth.getUser();

  if (authError || !auth.user) {
    throw new Error("Authentication required.");
  }

  const userId = auth.user.id;
  const initial = await supabase.from('player_saves').select('save_revision::text').eq('user_id', userId).maybeSingle();
  if (initial.error) throw new Error(initial.error.message);
  if (!initial.data) throw new Error('Import a game save first.');

  const [
    definitions,
    resourceDefinitions,
    saveResult,
    resourcesResult,
    regionsResult,
    veilResult,
    titanResult,
    crewResult,
    warpsResult,
    nodesResult,
    tetherResult,
    residiumResult,
    crewPointStateResult,
    crewPointUpgradesResult
  ] = await Promise.all([
    loadPublicImportDefinitions(),
    loadPublicResourceDefinitions(),

    supabase
      .from("player_saves")
      .select("region_id")
      .eq("user_id", userId)
      .maybeSingle(),

    supabase
      .from("player_resources")
      .select(`
        resource_type_id,
        resource_amt::text,
        resource_gain_rate::text,
        last_update
      `)
      .eq("user_id", userId)
      // Fragment, Specimen and permanent Crew point balances.
      // Skein and Residiuum are loaded through the Warp system.
      .in("resource_type_id", [
        1, 2, 3, 4,
        5, 6, 7, 8, 9,
        13, 14
      ]),

    supabase
      .from("player_region_progression")
      .select(`
        region_id,
        historical_highest,
        current_run_highest,
        cleared_sector_ids
      `)
      .eq("user_id", userId),

    supabase
      .from("player_veil_state")
      .select(`
        current_region_id,
        current_sector,
        current_sector_id,
        next_umbra_sector
      `)
      .eq("user_id", userId)
      .maybeSingle(),

    supabase
      .from("player_titan_components")
      .select("slot_number,core_upgrade_id,current_level")
      .eq("user_id", userId),

    supabase
      .from("player_system_upgrades")
      .select("system_upgrade_id,current_level")
      .eq("user_id", userId),

    supabase
      .from("player_warps")
      .select(`
        warp_id,
        unlocked,
        max_difficulty,
        num_completions,
        current_skein::text,
        lifetime_skein::text
      `)
      .eq("user_id", userId),

    supabase
      .from("player_warp_nodes")
      .select("warp_node_id,current_level,unlocked")
      .eq("user_id", userId),

    supabase
      .from("player_warp_state")
      .select("tethered_warp_id")
      .eq("user_id", userId)
      .maybeSingle(),

    supabase
      .from("player_resources")
      .select("resource_amt::text")
      .eq("user_id", userId)
      .eq("resource_type_id", 12)
      .maybeSingle(),
    
    // Permanent Crew progression and automation settings.
    supabase
      .from("player_crew_state")
      .select(`
        highest_humanity_cutoff,
        highest_corruption_cutoff,
        humanity_auto_purchase,
        corruption_auto_purchase,
        last_update,
        spliced_crew,
        spliced_crew_imported_at
      `)
      .eq("user_id", userId)
      .maybeSingle(),
    
    // Permanent Humanity and Corruption purchase states.
    supabase
      .from("player_crew_upgrades")
      .select(`
        crew_upgrade_id,
        current_level,
        unlocked
      `)
      .eq("user_id", userId)  
  ]);

  // Every private query must succeed.
  for (const result of [
    saveResult,
    resourcesResult,
    regionsResult,
    veilResult,
    titanResult,
    crewResult,
    warpsResult,
    nodesResult,
    tetherResult,
    residiumResult,
    crewPointStateResult,
    crewPointUpgradesResult
  ]) {
    if (result.error) {
      throw new Error(result.error.message);
    }
  }

  // Missing rows are not valid substitutes for imported state.
  if (
    !saveResult.data ||
    !veilResult.data ||
    !tetherResult.data ||
    !residiumResult.data ||
    !resourcesResult.data?.length
  ) {
    throw new Error(
      "Cloud player state is incomplete. Import a game save first."
    );
  }

  const farmingRegionId = saveResult.data.region_id;

  if (
    !Number.isSafeInteger(farmingRegionId) ||
    farmingRegionId < 1 ||
    farmingRegionId > 4
  ) {
    throw new Error("Invalid saved farming region.");
  }

  // Resolve resource metadata from public definitions.
  const resourceDefinitionsById = new Map(
    resourceDefinitions.map(definition => [
      definition.resource_type_id,
      definition
    ])
  );

  const resources: CoreResourceRow[] =
    resourcesResult.data.map(row => {
      const definition = resourceDefinitionsById.get(
        row.resource_type_id
      );

      if (!definition) {
        throw new Error(
          `Missing resource definition ${row.resource_type_id}.`
        );
      }

      return {
        resource_type_id: row.resource_type_id,
        resource_type: definition.resource_type,
        resource_name: definition.resource_name,
        resource_amt: row.resource_amt,
        resource_gain_rate: row.resource_gain_rate,
        last_update: row.last_update,
        gain_active: isResourceActive(
          row.resource_type_id,
          definition.resource_type,
          farmingRegionId
        )
      };
    });

  const input: CloudSnapshotInput = {
    atMs,
    farmingRegionId,

    resources,
    resourceDefinitions,

    regions: regionsResult.data ?? [],
    veil: veilResult.data,

    titanComponents: titanResult.data ?? [],
    coreDefinitions: definitions.core,

    crewUpgrades: crewResult.data ?? [],
    crewDefinitions: definitions.crew,
    
    // Permanent Crew progression and its public definitions.
    crewPointState: crewPointStateResult.data,
    crewPointUpgrades: crewPointUpgradesResult.data ?? [],
    crewPointDefinitions: definitions.crewPoints,

    warpData: {
      warps: warpsResult.data ?? [],
      nodes: nodesResult.data ?? [],
      tetheredWarpId:
        tetherResult.data.tethered_warp_id,
      residium: residiumResult.data.resource_amt
    },

    warpDefinitions: definitions.warps,
    warpNodeDefinitions: definitions.nodes
  };

  const snapshot = buildCloudPlayerSnapshot(input);
  try {
    snapshot.splicedCrew = await restoreSplicedCrew(userId, crewPointStateResult.data,
      snapshot.crewPoints, definitions.crewPoints, snapshot.progression);
  } catch (cause) {
    // A missing or malformed optional Crew snapshot must not block Core restoration.
    console.warn('Unable to restore Spliced Crew:', cause instanceof Error ? cause.message : 'Unknown error');
  }
  try {
    const archive = await restoreArchivedGameSave(userId, crewPointStateResult.data?.spliced_crew_imported_at ?? crewPointStateResult.data?.last_update, snapshot.progression, importString);
    if (archive) {
      snapshot.corePlanning = extractCorePlanning(archive);
      try { snapshot.synth = extractSynth(archive); }
      catch (cause) { console.warn("Unable to restore Synth state:", cause instanceof Error ? cause.message : "Unknown error"); }
    }
  } catch (cause) {
    console.warn("Unable to restore archived Core presets and Synth data:", cause instanceof Error ? cause.message : "Unknown error");
  }
  const final = await supabase.from("player_saves").select("save_revision::text").eq("user_id", userId).maybeSingle();
  if (final.error) throw new Error(final.error.message);
  const revision = String(initial.data.save_revision);
  if (!/^\d+$/.test(revision) || String(final.data?.save_revision) !== revision) {
    throw new Error("Cloud data changed while loading. Retry the cloud load.");
  }
  snapshot.cloudCheckpoint = { userId, revision };

  return snapshot;
}
