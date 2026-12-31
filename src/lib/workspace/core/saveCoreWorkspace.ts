import { supabase } from "@/utils/supabase";
import type { PlayerWorkspace, PlayerSnapshot } from "@/types/playerWorkspace";
import { settleResourceCheckpoint } from "./resourceCheckpointActions";
import { parseResourceValue } from "./resourceEditActions";

/** Prepare one consistent Core checkpoint; no import history or other system data. */
export function prepareCoreSave(workspace: PlayerWorkspace, userId: string, atMs: number) {
  const checkpoint = workspace.importedBaseline.cloudCheckpoint;
  if (!checkpoint || checkpoint.userId !== userId) {
    throw new Error("Load your cloud workspace or import a game save into your account before saving Core changes.");
  }
  const snapshot = settleResourceCheckpoint(workspace.simulatedState,
    Math.max(atMs, workspace.simulatedState.resourcesAsOfMs ?? atMs));
  const resources = snapshot.resources.filter(r => r.resourceTypeId >= 1 && r.resourceTypeId <= 9);
  if (resources.length !== 9 || new Set(resources.map(r=>r.resourceTypeId)).size !== 9) {
    throw new Error("The Core resource snapshot is incomplete. Reload your cloud workspace.");
  }
  const slots = Array.from({length:7}, (_,i) => {
    const component = snapshot.titanComponents.find(c => c.slotNumber === i+1);
    return {slot_number:i+1, core_upgrade_id:component?.coreUpgradeId ?? null, current_level:component?.level ?? 0};
  });
  const payload = {
    p_expected_revision: checkpoint.revision,
    p_region_id: snapshot.farmingRegionId,
    p_as_of: new Date(snapshot.resourcesAsOfMs ?? atMs).toISOString(),
    p_resources: resources.map(r => {
      if (r.perSecond === null) throw new Error("Enter a known gain rate for " + r.resourceName + " before saving (zero is allowed).");
      return {resource_type_id:r.resourceTypeId,resource_amt:parseResourceValue(r.amount),resource_gain_rate:parseResourceValue(r.perSecond)};
    }),
    p_slots: slots,
    p_upgrades: snapshot.crewUpgrades.map(u=>({system_upgrade_id:u.crewUpgradeId,current_level:u.level}))
  };
  return {snapshot, payload};
}

/** Rebase only persisted Core fields; leave unpersisted other-system state intact. */
export function acceptCoreSave(workspace: PlayerWorkspace, snapshot: PlayerSnapshot, userId:string, revision:string): PlayerWorkspace {
  const cloudCheckpoint = {userId,revision};
  const baseline = workspace.importedBaseline;
  const savedResources = new Map(snapshot.resources.filter(r=>r.resourceTypeId>=1&&r.resourceTypeId<=9).map(r=>[r.resourceTypeId,r]));
  const savedBaseline:PlayerSnapshot = {
    ...baseline,
    cloudCheckpoint,
    resources: baseline.resources.map(r=>structuredClone(savedResources.get(r.resourceTypeId)??r)),
    resourcesAsOfMs:snapshot.resourcesAsOfMs,
    farmingRegionId:snapshot.farmingRegionId,
    titanComponents:structuredClone(snapshot.titanComponents),
    appliedCoreLoadoutId:snapshot.appliedCoreLoadoutId,
    crewUpgrades:structuredClone(snapshot.crewUpgrades)
  };
  const simulatedState = {...snapshot,cloudCheckpoint};
  return {
    ...workspace,
    importedBaseline:savedBaseline,
    simulatedState,
    purchaseLedger:[],
    hasUnsavedChanges:JSON.stringify(savedBaseline)!==JSON.stringify(simulatedState)
  };
}

export async function persistCoreWorkspace(workspace:PlayerWorkspace,userId:string):Promise<PlayerWorkspace>{
  const {data:auth,error:authError}=await supabase.auth.getUser();
  if(authError||auth.user?.id!==userId)throw Error("Your signed-in account changed. Reload before saving.");
  const {snapshot,payload}=prepareCoreSave(workspace,userId,Date.now());
  const {data,error}=await supabase.rpc("save_core_workspace",payload);
  if(error)throw Error(error.message);
  if(typeof data!=="string"||!/^\d+$/.test(data))throw Error("Save response could not be verified. Reload your cloud workspace.");
  return acceptCoreSave(workspace,snapshot,userId,data);
}
