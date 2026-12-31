import Decimal from "decimal.js";
import { isLosslessNumber } from "lossless-json";
import type { USIDecodedSave } from "../types";
import type { SynthSnapshot, SynthRecipe, SynthSlot, TitanFixture } from "@/lib/workspace/synth/types";
import { TITAN_FIXTURES, FIXTURE_LEVEL_CAP } from "@/lib/workspace/synth/fixturePlanner";

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
function decimal(value: unknown): string | null {
  if (typeof value !== "number" && typeof value !== "string" && !isLosslessNumber(value)) return null;
  try {
    const n = new Decimal(String(value));
    return n.isFinite() && !n.isNegative() ? n.toString() : null;
  } catch { return null; }
}
function integer(value: unknown): number | null {
  const s = decimal(value);
  if (s === null) return null;
  const n = new Decimal(s);
  return n.isInteger() && n.lte(Number.MAX_SAFE_INTEGER) ? n.toNumber() : null;
}
function recipeName(id: string) {
  return id.replace(/T\d+$/, "").replace(/([a-z0-9])([A-Z])/g, "$1 $2");
}

/** Read only regular Titan Synth tiers with documented mechanics. Optional
 * so saves without the subsystem can still import the rest of the workspace.
 */
export function extractSynth(save: USIDecodedSave): SynthSnapshot | undefined {
  const raw = object(save.data.Recipes?.recipes_load);
  const inventory = object(save.data.PlayerInfo?.resources_load);
  const infinite = new Set(Array.isArray(save.data.PlayerInfo?.infinite_resources)
    ? save.data.PlayerInfo.infinite_resources.filter((v): v is string => typeof v === "string") : []);
  const recipes: SynthRecipe[] = [];
  for (const [id, value] of Object.entries(raw)) {
    const tierMatch = id.match(/T(18|19|20)$/);
    if (!tierMatch) continue;
    const recipe = object(value);
    const level = integer(recipe.level), xp = integer(recipe.num_crafted_this_level);
    const outputBonus = integer(recipe.result_amount);
    const maxed = String(recipe.next_level_at) === "-1";
    const nextLevelAt = maxed ? null : integer(recipe.next_level_at);
    const stock = decimal(inventory[id]);
    if (level === null || xp === null || outputBonus === null || stock === null ||
        typeof recipe.locked !== "boolean" || (!maxed && (!nextLevelAt || xp >= nextLevelAt)) ||
        !Array.isArray(recipe.cost)) continue;
    const costs = recipe.cost.map(object);
    const time = costs.find(c => c.resource === "Time");
    const timeCost = decimal(time?.amount);
    if (timeCost === null || new Decimal(timeCost).lte(0)) continue;
    const ingredients: SynthRecipe["ingredients"] = [];
    let invalid = false;
    for (const cost of costs.filter(c => c.resource !== "Time")) {
      const amount = decimal(cost.amount);
      if (typeof cost.resource !== "string" || !amount || new Decimal(amount).lte(0)) { invalid = true; break; }
      ingredients.push({ resourceId: cost.resource, amount });
    }
    if (invalid) continue;
    recipes.push({ id, tier: Number(tierMatch[1]), name: recipeName(id), level, xp, nextLevelAt,
      outputBonus, locked: recipe.locked, infinite: infinite.has(id), stock, timeCost, ingredients });
  }
  const slots: SynthSlot[] = [];
  for (const [id, rawSlot] of Object.entries(save.data)) {
    if (!/^Synth\d+$/.test(id)) continue;
    const slot = object(rawSlot);
    slots.push({ id, on: slot.on === true, locked: slot.locked === true, crafting: slot.synthing === true,
      recipeId: typeof slot.selected_recipe === "string" && slot.selected_recipe ? slot.selected_recipe : null,
      goalId: typeof slot.smart_recipe_load === "string" && slot.smart_recipe_load ? slot.smart_recipe_load : null,
      progress: decimal(slot.progress) ?? "0", progressNeeded: decimal(slot.progress_needed) ?? "0" });
  }
  slots.sort((a,b) => Number(a.id.slice(5)) - Number(b.id.slice(5)));
  const controller = save.data.Fixture;
  const selected = typeof controller?.selected_upgrade === "string" && controller.selected_upgrade
    ? controller.selected_upgrade : null;
  const fixtures: TitanFixture[] = [];
  for (const definition of TITAN_FIXTURES) {
    const record = save.data[definition.id];
    if (!record) continue;
    const level = integer(record.amount_purchased);
    const stored = decimal(record.progress);
    if (level === null || level > FIXTURE_LEVEL_CAP || stored === null || typeof record.unlocked !== "boolean") continue;
    // Active progress lives on the controller, paused progress on the record.
    // Do not sum them; a save with both is not separately validated.
    const active = selected === definition.id ? decimal(controller?.progress) : null;
    const progress = active === null ? stored : Decimal.max(stored, active).toString();
    fixtures.push({ ...definition, level, progress, unlocked: record.unlocked });
  }
  if (!recipes.length && !fixtures.length) return undefined;
  return { recipes, slots, fixtures, activeFixtureId: selected,
    fixtureAutoCheapest: controller?.auto_cheapest === true,
    fixtureQueueEnabled: controller?.use_queue === true,
    sourceTimestamp: save.timestamp };
}
