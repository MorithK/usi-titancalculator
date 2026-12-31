import Decimal from "decimal.js";
import type { SynthRecipe, SynthIngredient } from "./types";
import { compatibleProfile, masteryXp, outputAt, ingredientFactorAt, timeFactorsBetween, masteryTargetCap } from "./recipeProfiles";

const D = Decimal.clone({ precision: 50 });
type Goal = { type: "stock"; quantity: string } | { type: "mastery"; level: number };
type StageEstimate = { work:string; cumulative:string; error:string|null };
type State = {
  recipe: SynthRecipe;
  inventory: Decimal;
  infinite: boolean;
  level: number;
  xp: number;
  next: number | null;
  output: number;
  time: Decimal;
  inputs: { resourceId: string; amount: Decimal }[];
  profile: ReturnType<typeof compatibleProfile>;
  needsUnknownProjection: boolean;
  demanded: Decimal;
  crafts: Decimal;
  produced: Decimal;
  work: Decimal;
};
export type SynthPlanRow = {
  id: string; name: string; tier: number; infinite: boolean; stock: string;
  demand: string; crafted: string; output: string; endStock: string;
  beforeLevel: number; afterLevel: number; work: string;
};
export type SynthPlan = {
  rows: SynthPlanRow[];
  directWork: string;
  upstreamWork: string;
  totalWork: string;
  targetCrafts: string;
  targetOutput: string;
  targetLevel: number;
  error: string | null;
};

/** Recursive demand planner: consume shared inventory only once, promote
 * mastery in batches at XP boundaries, and recompute future costs. Infinite
 * materials satisfy demand without production, but may still be mastered.
 * Work/available slots is an optimistic estimate, not an event scheduler.
 */
export function planSynth(recipes: SynthRecipe[], targetId: string, goal: Goal): SynthPlan {
  return runPlan(recipes,targetId,goal);
}

/** Module costs are material consumption, not independent inventory targets.
 * All stages share the same working stock and evolving recipe mastery. */
export function planMaterialStages(recipes:SynthRecipe[], stages:SynthIngredient[][]) {
  return runPlan(recipes, null, {type:"materials",stages});
}
function runPlan(recipes:SynthRecipe[], targetId:string|null, goal:Goal|{type:"materials";stages:SynthIngredient[][]}): SynthPlan & {stages:StageEstimate[]} {
  const states = new Map<string, State>(recipes.map(recipe => [recipe.id, {
    recipe, inventory:new D(recipe.stock), infinite:recipe.infinite, level:recipe.level, xp:recipe.xp, next:recipe.nextLevelAt,
    output:1+recipe.outputBonus, time:new D(recipe.timeCost),
    inputs:recipe.ingredients.map(i=>({...i,amount:new D(i.amount)})),
    profile:compatibleProfile(recipe), needsUnknownProjection:false,
    demanded:new D(0), crafts:new D(0), produced:new D(0), work:new D(0)
  }]));
  const target = targetId===null?undefined:states.get(targetId);
  const stages:StageEstimate[]=[];
  const totalWork=()=>[...states.values()].reduce((sum,s)=>sum.plus(s.work),new D(0));
  let completedStageWork=new D(0);
  let error: string | null = null;
  const stack = new Set<string>();
  let operations = 0;
  function advance(s: State) {
    const prior = s.level;
    s.level++;
    s.xp = 0;
    if (!s.profile) {
      // The saved cost and XP suffice through the very next mastery level.
      // Future changes are unknown and must not be silently extrapolated.
      s.needsUnknownProjection = true;
      s.next = null;
      return;
    }
    for (const factor of timeFactorsBetween(s.profile, prior, s.level)) {
      s.time = factor === 2/3 ? s.time.times(2).div(3) : s.time.times(factor);
    }
    const oldFactor = ingredientFactorAt(s.profile,prior);
    const newFactor = ingredientFactorAt(s.profile,s.level);
    if (oldFactor !== newFactor) {
      s.inputs = s.inputs.map(input=>({...input, amount: input.amount.times(newFactor).div(oldFactor).round()}));
    }
    s.output = 1 + outputAt(s.profile,s.level);
    s.next = masteryXp(s.level,s.profile.cap);
    // Verified tier infinity milestones: Combination makes the first eleven
    // materials infinite for T18-T20; Super completes T18 and T19. T20 Super
    // and Ultra rewards have not yet been verified.
    if (s.level === 1) {
      const family = s.recipe.id.replace(/T\d+$/, "");
      const early = new Set(["TitanAlloy","DenseAlloy","Focuser","Booster","Circuitry","HardenedProcessor",
        "Housing","Stabilizer","VoidResistor","DenseContainer","CombinationMaterial"]);
      for (const entry of states.values()) {
        if (entry.recipe.tier !== s.recipe.tier) continue;
        if ((family === "CombinationMaterial" && early.has(entry.recipe.id.replace(/T\d+$/, ""))) ||
            (family === "SuperMaterial" && s.recipe.tier <= 19)) entry.infinite = true;
      }
    }
  }
  function spend(id: string, quantity: Decimal) {
    const s = states.get(id);
    if (!s) throw Error("Ingredient data is missing: " + id);
    s.demanded = s.demanded.plus(quantity);
    if (s.infinite) return;
    while (!s.infinite && s.inventory.lt(quantity)) {
      const count = quantity.minus(s.inventory).div(s.output).ceil();
      craft(s,count);
    }
    if (!s.infinite) s.inventory = s.inventory.minus(quantity);
  }
  function craft(s: State, desired: Decimal) {
    if (++operations > 150000) throw Error("Planning limit reached; reduce the target.");
    if (s.recipe.locked) throw Error(s.recipe.name + " T" + s.recipe.tier + " is locked in the imported save.");
    if (s.needsUnknownProjection) throw Error("Future mastery changes for " + s.recipe.name + " T" + s.recipe.tier + " are not verified.");
    if (stack.has(s.recipe.id)) throw Error("Circular recipe dependency: " + s.recipe.name);
    const count = s.next === null ? desired : D.min(desired, s.next-s.xp);
    if (count.lte(0) || !count.isFinite()) throw Error("Invalid craft amount.");
    stack.add(s.recipe.id);
    try {
      for (const input of s.inputs) spend(input.resourceId, input.amount.times(count));
    } finally { stack.delete(s.recipe.id); }
    const output = count.times(s.output);
    s.crafts = s.crafts.plus(count);
    s.produced = s.produced.plus(output);
    s.work = s.work.plus(s.time.times(count));
    if (!s.infinite) s.inventory = s.inventory.plus(output);
    if (s.next !== null) {
      s.xp += count.toNumber();
      if (s.xp >= s.next) advance(s);
    }
  }
  try {
    if (goal.type==="materials") {
      for (const stage of goal.stages) {
        if (error) { stages.push({work:"0",cumulative:completedStageWork.toString(),error:"Not estimated after blocked entry."}); continue; }
        const before=totalWork();
        try {
          for (const ingredient of stage) {
            const quantity=new D(ingredient.amount);
            if (!quantity.isFinite()||quantity.lt(0)||!quantity.isInteger()||quantity.gt("1e300"))
              throw Error("Invalid material requirement.");
            if (quantity.gt(0)) spend(ingredient.resourceId,quantity);
          }
          const cumulative=totalWork();
          stages.push({work:cumulative.minus(before).toString(),cumulative:cumulative.toString(),error:null});
          completedStageWork=cumulative;
        } catch (cause) {
          error=cause instanceof Error?cause.message:"Unable to plan module materials.";
          stages.push({work:"0",cumulative:completedStageWork.toString(),error});
        }
      }
    } else if (!target) throw Error("Select an imported recipe.");
    else if (goal.type === "stock") {
      const quantity = new D(goal.quantity);
      if (!quantity.isFinite() || quantity.lt(0) || !quantity.isInteger() || quantity.gt("1e300"))
        throw Error("Enter a non-negative whole material quantity.");
      target.demanded = quantity;
      if (!target.infinite) {
        while (!target.infinite && target.inventory.lt(quantity)) craft(target,quantity.minus(target.inventory).div(target.output).ceil());
      }
    } else {
      if (!Number.isInteger(goal.level) || goal.level < target.level || goal.level > masteryTargetCap(target.recipe))
        throw Error("Select a supported mastery target.");
      while (target.level < goal.level) {
        if (target.next === null) throw Error("No further verified mastery data.");
        craft(target,new D(target.next-target.xp));
      }
    }
  } catch (cause) { error = cause instanceof Error ? cause.message : "Unable to plan this target."; }
  const rows = [...states.values()].filter(s=>s===target || s.demanded.gt(0) || s.crafts.gt(0))
    .map(s=>({ id:s.recipe.id,name:s.recipe.name,tier:s.recipe.tier,infinite:s.infinite,stock:s.recipe.stock,
      demand:s.demanded.toString(),crafted:s.crafts.toString(),output:s.produced.toString(),
      endStock:s.inventory.toString(),beforeLevel:s.recipe.level,afterLevel:s.level,work:s.work.toString() }));
  const direct = target?.work ?? new D(0);
  const total = goal.type==="materials"?completedStageWork:totalWork();
  return { rows, directWork:direct.toString(),upstreamWork:total.minus(direct).toString(),totalWork:total.toString(),
    targetCrafts:target?.crafts.toString() ?? "0",targetOutput:target?.produced.toString() ?? "0",
    targetLevel:target?.level ?? 0,error,stages };
}
