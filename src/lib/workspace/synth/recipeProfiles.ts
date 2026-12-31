import type { SynthRecipe } from "./types";

type Step = readonly [level: number, factor: number];
interface Profile {
  cap: number;
  timeSteps: Step[];
  ingredientSteps: Step[];
  outputSteps: readonly [level: number, increment: number][];
}

const time = (levels: number[], factor: number): Step[] => levels.map(level => [level, factor]);
const early: Profile = {
  cap: 80,
  timeSteps: [...time([5,10,20,25,30], 0.8), ...time([45,50,65,70], 2/3), [80,0.5]],
  ingredientSteps: [[15,0.8],[35,0.6],[55,0.4]],
  outputSteps: [[40,1],[60,1],[75,1]]
};
const late: Profile = {
  cap: 80,
  timeSteps: [...time([5,10,20,30,40], 0.8), ...time([50,60,70], 2/3), [80,0.5]],
  ingredientSteps: [[25,0.8],[45,0.6],[65,0.4]],
  outputSteps: [[15,1],[35,1],[55,1],[75,2]]
};
const root: Profile = {
  cap:80, timeSteps:[...time([5,10,20,30],0.8), ...time([40,50,60,70],2/3), [80,0.5]],
  ingredientSteps:[], outputSteps:[[37,1],[75,2]]
};
const relay: Profile = {
  ...late,
  timeSteps:[...time([5,10,20,30,40],0.8), ...time([50,60,65,70],2/3), [80,0.5]],
  ingredientSteps:[[25,0.7],[45,0.4]]
};
const single: Profile = { cap:1, timeSteps:[], ingredientSteps:[], outputSteps:[] };

export function masteryProfile(recipe: SynthRecipe): Profile | null {
  const family = recipe.id.replace(/T\d+$/, "");
  if (["CombinationMaterial","SuperMaterial","UltraMaterial"].includes(family)) return single;
  if (family === "TitanAlloy") return root;
  if (["DenseAlloy","Circuitry","Focuser","Booster","Housing","HardenedProcessor","Stabilizer",
    "VoidResistor","DenseContainer","Regulator","NanoFluid"].includes(family)) return early;
  if (["Relay","Serum"].includes(family)) return relay;
  if (["ControlSurface","LiminalTincture","MachGear","GrowthPlating","Sensor","CryogenicModulator","VeilRefractor","GravityPlate"].includes(family)) {
    return recipe.tier === 18 && ["MachGear","GrowthPlating"].includes(family)
      ? { ...late, timeSteps: late.timeSteps.filter(([level]) => level !== 80) }
      : late;
  }
  return null;
}

/** The XP curve and milestone factors are documented estimates, anchored
 * at each recipe's imported current threshold, time, inputs and output.
 */
export function masteryXp(level: number, cap: number): number | null {
  if (level >= cap) return null;
  return cap === 1 ? 100 : Math.round(30 * 1.5 ** Math.floor(level / 5));
}

export function outputAt(profile: Profile, level: number) {
  return profile.outputSteps.reduce((sum, [at, bonus]) => sum + (level >= at ? bonus : 0), 0);
}
export function ingredientFactorAt(profile: Profile, level: number) {
  return profile.ingredientSteps.filter(([at]) => level >= at).at(-1)?.[1] ?? 1;
}
export function timeFactorsBetween(profile: Profile, from: number, to: number): number[] {
  return profile.timeSteps.filter(([level]) => level > from && level <= to).map(([, factor]) => factor);
}

/** Only extrapolate profiles that agree with the save's observed XP/output. */
export function compatibleProfile(recipe: SynthRecipe): Profile | null {
  const p = masteryProfile(recipe);
  if (!p || recipe.level > p.cap || masteryXp(recipe.level,p.cap) !== recipe.nextLevelAt ||
      outputAt(p,recipe.level) !== recipe.outputBonus) return null;
  return p;
}

export function masteryTargetCap(recipe: SynthRecipe): number {
  if (recipe.nextLevelAt === null) return recipe.level;
  return compatibleProfile(recipe)?.cap ?? recipe.level + 1;
}
