
import { isLosslessNumber } from "lossless-json";
import type { USIDecodedSave } from "../types";

export interface SplicedAspect {
  name: string;
  level: number;
  highestLevel: number;
  live: boolean;
  locked: boolean;
  mastery: string;
  resistance: string;
  resistanceLevel: number;
  infusionLevel: number;
  automationMode: number;
  automationSpecific: string;
  upgradeLevels: Record<string, number>;
}

export interface CrewAdaptation {
  saveKey: string;
  level: number;
  progress: string;
  selected: boolean;
}
export interface SplicedCrewDetails {
  automationFocus: number;
  aspectPriority: number;
  autoReapply: boolean;
  autoInfusion: boolean;
  autoCheapestAdaptation: boolean;
  highestCorruption: number;
  adaptationTier: number;
  aspectOrder: string[];
  adaptations: CrewAdaptation[];
}
export interface SplicedCrewMember {
  id: number;
  saveKey: string;
  name: string;
  active: boolean;
  selectedAspect: string | null;
  aspects: SplicedAspect[];
  details?: SplicedCrewDetails;
}

const MEMBERS = [
  { id: 1, key: "splice_first", name: "Spliced Researcher" },
  { id: 2, key: "splice_second", name: "Spliced Materials Engineer" },
  { id: 3, key: "splice_third", name: "Spliced Technician" },
  { id: 4, key: "splice_fourth", name: "Spliced Phenomenologist" }
] as const;

function object(value: unknown, path: string): Record<string, unknown> {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    throw new Error(`Invalid Crew object: ${path}`);
  }

  return value as Record<string, unknown>;
}

function decimal(value: unknown, path: string): string {
  if (
    typeof value !== "number" &&
    !isLosslessNumber(value)
  ) {
    throw new Error(`Invalid Crew number: ${path}`);
  }

  const result = String(value);

  if (!/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(result)) {
    throw new Error(`Invalid Crew number: ${path}`);
  }

  return result;
}

function integer(value: unknown, path: string): number {
  const result = Number(decimal(value, path));

  if (!Number.isSafeInteger(result) || result < 0) {
    throw new Error(`Invalid Crew integer: ${path}`);
  }

  return result;
}

function boolean(value: unknown, path: string): boolean {
  if (typeof value !== "boolean") {
    throw new Error(`Invalid Crew boolean: ${path}`);
  }

  return value;
}

function extractAspect(
  name: string,
  value: unknown,
  path: string
): SplicedAspect {
  const data = object(value, path);
  const upgrades = object(
    data.upgrade_levels,
    `${path}.upgrade_levels`
  );

  return {
    name,
    level: integer(data.level, `${path}.level`),
    highestLevel: integer(
      data.highest_level,
      `${path}.highest_level`
    ),
    live: boolean(data.live, `${path}.live`),
    locked: boolean(data.locked, `${path}.locked`),
    mastery: decimal(data.mastery, `${path}.mastery`),
    resistance: decimal(data.resistance, `${path}.resistance`),
    resistanceLevel: integer(
      data.resistance_level,
      `${path}.resistance_level`
    ),
    infusionLevel: integer(
      data.resistance_upgrade_level,
      `${path}.resistance_upgrade_level`
    ),
    automationMode: integer(
      data.automation_mode,
      `${path}.automation_mode`
    ),
    automationSpecific: decimal(
      data.automation_specific,
      `${path}.automation_specific`
    ),
    upgradeLevels: Object.fromEntries(
      Object.entries(upgrades).map(([key, level]) => [
        key,
        integer(level, `${path}.upgrade_levels.${key}`)
      ])
    )
  };
}

export function extractSplicedCrew(
  save: USIDecodedSave
): SplicedCrewMember[] {
  const splice = object(save.data.Splice, "Splice");
  const crewSave = object(splice.crew_save, "Splice.crew_save");

  return MEMBERS.map(member => {
    const path = `Splice.crew_save.${member.key}`;
    const data = object(crewSave[member.key], path);
    const aspects = object(data.aspects, `${path}.aspects`);

    const extractedAspects = Object.entries(aspects).map(
      ([name, value]) =>
        extractAspect(name, value, `${path}.aspects.${name}`)
    );

    if (
      extractedAspects.length !== 4 ||
      !extractedAspects.some(aspect => aspect.name === "Discipline")
    ) {
      throw new Error(
        `Unexpected Aspect configuration for ${member.name}.`
      );
    }

    const detailFields = ["automation_mode","automation_aspect_priority","auto_reapply_upgrades",
      "auto_purchase_infusion","auto_cheapest_adaptation","highest_corruption","aspects_order","adaptation_upgrades"];
    let details: SplicedCrewDetails | undefined;
    if (detailFields.every(key => data[key] !== undefined) && splice.adaptation_tier !== undefined) {
      const order = data.aspects_order;
      if (!Array.isArray(order) || !order.every(name => typeof name === "string")) {
        throw new Error("Invalid Crew aspect order: " + path);
      }
      details = {
        automationFocus: integer(data.automation_mode, path+".automation_mode"),
        aspectPriority: integer(data.automation_aspect_priority, path+".automation_aspect_priority"),
        autoReapply: boolean(data.auto_reapply_upgrades,path+".auto_reapply_upgrades"),
        autoInfusion: boolean(data.auto_purchase_infusion,path+".auto_purchase_infusion"),
        autoCheapestAdaptation: boolean(data.auto_cheapest_adaptation,path+".auto_cheapest_adaptation"),
        highestCorruption: integer(data.highest_corruption,path+".highest_corruption"),
        adaptationTier: integer(splice.adaptation_tier,"Splice.adaptation_tier"),
        aspectOrder: [...order],
        adaptations: Object.entries(object(data.adaptation_upgrades,path+".adaptation_upgrades")).map(([saveKey,raw])=>{
          const a=object(raw,path+".adaptation_upgrades."+saveKey);
          return {saveKey,level:integer(a.amount_have,saveKey+".amount_have"),
            progress:decimal(a.progress,saveKey+".progress"),selected:boolean(a.active,saveKey+".active")};
        })
      };
    }
    const selectedAspect = data.selected_aspect;

    return {
      id: member.id,
      saveKey: member.key,
      name: member.name,
      active: boolean(data.active, `${path}.active`),

      // Preserve a supported string value; do not guess
      // if the game uses another representation.
      selectedAspect:
        typeof selectedAspect === "string"
          ? selectedAspect
          : null,

      aspects: extractedAspects,
      ...(details ? {details} : {})
    };
  });
}
