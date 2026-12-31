import { isLosslessNumber } from "lossless-json";
import type { USIDecodedSave } from "../types";
import { isCoreBuyMode, type CoreBuyMode } from "@/lib/workspace/core/coreBuyMode";

export interface CoreLoadoutSlot {
  slotNumber: number;
  gameComponentId: string;
  selectedNodes: Record<string, string>;
  settings: Record<string, unknown>;
}

export interface CoreLoadout {
  id: string;
  name: string;
  kind: "combat" | "main";
  slots: CoreLoadoutSlot[];
  elements?: {id: string; tpl: string[]}[];
}

export interface CorePlanningImport {
  buyModes: Partial<Record<"crew" | "core" | "compute" | "reactor" | "base", CoreBuyMode>>;
  loadouts: CoreLoadout[];
}

function obj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function num(value: unknown): number {
  return typeof value === "number" || isLosslessNumber(value) ? Number(value) : NaN;
}

function plain(value: unknown): unknown {
  if (isLosslessNumber(value)) return value.toString();
  if (Array.isArray(value)) return value.map(plain);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k,v]) => [k, plain(v)]));
  return value;
}

/** Loadouts contain configurations, never purchased levels. Resolve against
 * the current reference definitions at application time, not record indexes. */
function slotsFrom(raw: unknown, kind: CoreLoadout["kind"]): CoreLoadoutSlot[] | null {
  const slots: CoreLoadoutSlot[] = [];
  const seen = new Set<number>();
  for (const [gameComponentId, entries] of Object.entries(obj(raw))) {
    if (!gameComponentId.startsWith("Titan") || !Array.isArray(entries)) return null;
    for (const entry of entries) {
      const data = obj(entry);
      const slotNumber = num(data.order) + 1;
      if (!Number.isSafeInteger(slotNumber) || slotNumber < 1 ||
          slotNumber > (kind === "combat" ? 5 : 7) || seen.has(slotNumber)) return null;
      seen.add(slotNumber);
      const selectedNodes = Object.fromEntries(Object.entries(obj(data.selected_nodes))
        .filter((pair): pair is [string,string] => typeof pair[1] === "string"));
      slots.push({ slotNumber, gameComponentId, selectedNodes, settings: obj(plain(data.settings)) });
    }
  }
  if ([1,2,3,4,5].some(slot => !seen.has(slot))) return null;
  return slots.sort((a,b) => a.slotNumber-b.slotNumber);
}

export function extractCorePlanning(save: USIDecodedSave): CorePlanningImport {
  const buyModes: CorePlanningImport["buyModes"] = {};
  const controllers = { crew: "Crew", core: "CoreController", compute: "ComputeController",
    reactor: "ReactorController", base: "BasesController" } as const;
  for (const key of Object.keys(controllers) as (keyof typeof controllers)[]) {
    const mode = num(save.data[controllers[key]]?.buy_amount);
    if (isCoreBuyMode(mode) && (mode !== -2 || key === "core")) buyModes[key] = mode;
  }
  const loadouts: CoreLoadout[] = [];
  const combat = save.data.ActiveTitanElementList;
  const names = obj(combat?.loadout_names);
  const presets = obj(combat?.loadouts);
  for (let i=1;i<=6;i++) {
    const key = "btnLoadout" + i;
    const preset = obj(presets[key]);
    const slots = slotsFrom(preset.cores, "combat");
    if (!slots) continue;
    const elements = Array.isArray(preset.elements) ? preset.elements.flatMap(raw => {
      const e = obj(raw);
      return typeof e.id === "string" && Array.isArray(e.tpl) && e.tpl.every(v => typeof v === "string")
        ? [{id:e.id,tpl:e.tpl as string[]}] : [];
    }) : [];
    loadouts.push({id:"combat:"+key, name: typeof names[key] === "string" && names[key] ? names[key] : "Loadout "+i,
      kind:"combat", slots, elements});
  }
  for (const record of save.records) {
    if (typeof record.save_name !== "string" || !/^btnLoadout\d+$/.test(record.save_name) ||
        record.locked === true || record.use_core !== true) continue;
    const slots = slotsFrom(record.loadout_core, "main");
    if (!slots) continue;
    loadouts.push({id:"main:"+record.save_name, name: typeof record.display_name === "string" && record.display_name
      ? record.display_name : record.save_name, kind:"main", slots});
  }
  return {buyModes, loadouts};
}
