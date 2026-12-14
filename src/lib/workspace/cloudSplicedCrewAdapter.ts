import type { SplicedCrewMember } from "@/lib/saveImport/extractors/splicedCrew";
import type { ImportedCrewPointState } from "@/lib/saveImport/extractors/crewPointUpgrades";
import { extractSplicedCrew } from "@/lib/saveImport/extractors/splicedCrew";
import { extractCrewPointUpgrades, type CrewPointUpgradeDefinition } from "@/lib/saveImport/extractors/crewPointUpgrades";
import { decodeUSISave } from "@/lib/saveImport/decoder";
import { extractProgression } from "@/lib/saveImport/extractors/progression";
import { supabase } from "@/utils/supabase";

const memberKeys = ["splice_first","splice_second","splice_third","splice_fourth"];
const memberNames = ["Spliced Researcher","Spliced Materials Engineer","Spliced Technician","Spliced Phenomenologist"];
function obj(value:unknown):Record<string,unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Invalid stored Crew object.");
  return value as Record<string,unknown>;
}
const integer = (v:unknown) => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const decimal = (v:unknown) => typeof v === "string" && /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(v);

/** Validate normalized JSON at the cloud boundary. Never invent missing values. */
export function validateSplicedCrewSnapshot(value:unknown):SplicedCrewMember[] {
  if (!Array.isArray(value) || value.length !== 4) throw Error("Incomplete stored Spliced Crew.");
  const seen = new Set<string>();
  for (const raw of value) {
    const member = obj(raw);
    const index = memberKeys.indexOf(String(member.saveKey));
    if (index < 0 || seen.has(String(member.saveKey)) || member.id !== index+1 ||
        member.name !== memberNames[index] || typeof member.active !== "boolean" ||
        (member.selectedAspect !== null && typeof member.selectedAspect !== "string") ||
        !Array.isArray(member.aspects) || member.aspects.length !== 4) throw Error("Invalid stored Crew member.");
    seen.add(String(member.saveKey));
    const names = new Set<string>();
    for (const rawAspect of member.aspects) {
      const a = obj(rawAspect);
      if (typeof a.name !== "string" || !a.name || names.has(a.name) ||
          !["level","highestLevel","resistanceLevel","infusionLevel","automationMode"].every(k=>integer(a[k])) ||
          !["mastery","resistance","automationSpecific"].every(k=>decimal(a[k])) ||
          typeof a.live !== "boolean" || typeof a.locked !== "boolean" ||
          !Object.values(obj(a.upgradeLevels)).every(integer)) throw Error("Invalid stored Crew aspect.");
      names.add(a.name);
    }
    if (!names.has("Discipline")) throw Error("Missing stored Discipline aspect.");
    if (member.details !== undefined) {
      const d = obj(member.details);
      if (!["automationFocus","aspectPriority","highestCorruption","adaptationTier"].every(k=>integer(d[k])) ||
          !["autoReapply","autoInfusion","autoCheapestAdaptation"].every(k=>typeof d[k]==="boolean") ||
          !Array.isArray(d.aspectOrder) || !d.aspectOrder.every(n=>typeof n==="string") ||
          !Array.isArray(d.adaptations)) throw Error("Invalid stored Crew details.");
      const keys = new Set<string>();
      for (const rawAdaptation of d.adaptations) {
        const a = obj(rawAdaptation);
        if (typeof a.saveKey !== "string" || !a.saveKey || keys.has(a.saveKey) ||
            !integer(a.level) || !decimal(a.progress) || typeof a.selected !== "boolean")
          throw Error("Invalid stored Adaptation.");
        keys.add(a.saveKey);
      }
    }
  }
  return (value as SplicedCrewMember[]).slice().sort((a,b)=>a.id-b.id);
}

export interface CloudSplicedCrewState {
  last_update: string | null;
  spliced_crew: unknown;
  spliced_crew_imported_at: string | null;
}

export function hasCurrentSplicedSnapshot(state:CloudSplicedCrewState):boolean {
  return state.spliced_crew != null && state.last_update != null &&
    state.spliced_crew_imported_at === state.last_update;
}

/**
 * Older imports have no persisted individual Crew. Recover only a unique
 * archive whose transaction time matches the last permanent Crew import,
 * whose permanent point state matches, and whose actual sector/region match.
 * A re-used historical archive may not have a matching creation time;
 * in that case ask for an explicit re-import instead of guessing.
 */
export async function restoreSplicedCrew(
  userId:string, state:CloudSplicedCrewState|null,
  points:ImportedCrewPointState|null, definitions:CrewPointUpgradeDefinition[],
  progression:{currentRegionId:number;currentSectorId:string;currentSector:number}
):Promise<SplicedCrewMember[]|null> {
  if (!state) return null;
  const persisted = hasCurrentSplicedSnapshot(state) ? validateSplicedCrewSnapshot(state.spliced_crew) : null;
  if (persisted?.every(member=>member.details)) return persisted;
  if (!state.last_update || !points) return persisted;
  const importedAt = Date.parse(state.last_update);
  if (!Number.isFinite(importedAt)) return persisted;
  const {data,error}=await supabase.from("player_save_history")
    .select("id,import_string")
    .eq("user_id",userId)
    .gte("imported_at",new Date(importedAt-30_000).toISOString())
    .lte("imported_at",state.last_update)
    .order("imported_at",{ascending:false})
    .limit(2);
  if (error) { if (persisted) return persisted; throw Error(error.message); }
  if (data?.length !== 1) return persisted;
  try {
  const save = await decodeUSISave(data[0].import_string);
  const archivePoints = extractCrewPointUpgrades(save,definitions);
  if (JSON.stringify(archivePoints) !== JSON.stringify(points)) return persisted;
  const p = extractProgression(save);
  if (p.currentRegionId !== progression.currentRegionId ||
      p.currentSector !== progression.currentSector ||
      p.currentSectorId !== progression.currentSectorId) return persisted;
  const recovered = validateSplicedCrewSnapshot(extractSplicedCrew(save));
  if (!persisted) return recovered;
  // Only enrich existing snapshots when the original member and aspect state agrees.
  const stable = (v:unknown):string => Array.isArray(v) ? "["+v.map(stable).join(",")+"]" : v && typeof v==="object" ? "{"+Object.entries(v).filter(([k])=>k!=="details").sort(([a],[b])=>a.localeCompare(b)).map(([k,x])=>JSON.stringify(k)+":"+stable(x)).join(",")+"}" : JSON.stringify(v) ?? "undefined";
  return stable(persisted) === stable(recovered) ? recovered : persisted;
  } catch (cause) {
    if (persisted) return persisted;
    throw cause;
  }
}
