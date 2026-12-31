import Decimal from "decimal.js";
import type { SynthIngredient, SynthRecipe, TitanModule, ModuleQueueEntry } from "./types";
import { planMaterialStages } from "./synthPlanner";

const D = Decimal.clone({ precision: 50 });
const definitions = [
  { id:"TitanDamageAmplifier", name:"Titan Damage Amplifier", icon:"_TitanDamage.svg", materials:["DenseAlloy","Focuser"], amount:[6,3], growth:2, materialStart:18 },
  { id:"TitanShieldAmplifier", name:"Titan Shield Amplifier", icon:"_TitanShield.svg", materials:["DenseAlloy","Booster"], amount:[6,3], growth:2, materialStart:18 },
  { id:"ComputeThroughputter", name:"Compute Throughputter", icon:"_ComputeThroughput.svg", materials:["Circuitry","HardenedProcessor"], amount:[6,3], growth:2, materialStart:18 },
  { id:"OverdriveBooster", name:"Overdrive Booster", icon:"_Overdrive.svg", materials:["VoidResistor","Stabilizer"], amount:[6,3], growth:2, materialStart:18 },
  { id:"PartsRefiner", name:"Parts Refiner", icon:"_AdvancedResources.svg", materials:["DenseContainer","Stabilizer"], amount:[6,3], growth:2, materialStart:18 },
  { id:"SynthSpeeder", name:"Synth Speeder", icon:"_Synth.svg", materials:["GrowthPlating","MachGear"], amount:[6,6], growth:3, materialStart:18 },
  { id:"FixtureFixer", name:"Fixture Fixer", icon:"_Fixture.svg", materials:["Circuitry","Housing"], amount:[6,3], growth:2, materialStart:18 },
  { id:"ResearchAssistor", name:"Research Assistor", icon:"_Research.svg", materials:["Relay","Regulator"], amount:[6,3], growth:3, materialStart:18 },
  { id:"SpecimenExaminer", name:"Specimen Examiner", icon:"_SpecimenResearch.svg", materials:["Sensor","MachGear"], amount:[6,2], growth:3, materialStart:19 },
  { id:"AdaptationEngine", name:"Adaptation Engine", icon:"_Adaptation.svg", materials:["Serum","NanoFluid"], amount:[6,3], growth:3, materialStart:18 },
  { id:"MasteryImbuer", name:"Mastery Imbuer", icon:"_AspectMastery.svg", materials:["CryogenicModulator","GrowthPlating"], amount:[6,2], growth:3, materialStart:19 },
] as const;
export const TITAN_MODULES = definitions;
export const MODULE_LEVEL_CAP = 10;
export const MODULE_QUEUE_CAP = 20;

export function moduleDefinition(id: string) { return definitions.find(m=>m.id===id); }

/** Only known Titan module tiers: original nine use T18-20, late two T19-20.
 * Cost curves are evidence-based fits; manual tier-up uses next-tier material
 * entry prices, not the exponential at level 10. */
export function moduleNext(m: TitanModule) {
  const def=moduleDefinition(m.id);
  if (!def || m.tier<1 || m.tier>21-def.materialStart || m.level<0 || m.level>MODULE_LEVEL_CAP) return null;
  const tierUp=m.level===MODULE_LEVEL_CAP;
  const targetTier=m.tier+(tierUp?1:0);
  const materialTier=def.materialStart+targetTier-1;
  if (materialTier>20) return null;
  return { tierUp, targetTier, targetLevel:tierUp?1:m.level+1, materialTier };
}
export function moduleUpgradePlan(m:TitanModule, count=1) {
  const next=moduleNext(m);
  const def=moduleDefinition(m.id);
  if (!next || !def) throw Error(m.name+" is maxed or its tier is not supported.");
  if (m.locked) throw Error(m.name+" is locked.");
  const maxCount=next.tierUp?1:MODULE_LEVEL_CAP-m.level;
  if (!Number.isInteger(count)||count<1||count>maxCount)
    throw Error("Target crosses an unverified automatic tier boundary; plan the tier-up separately.");
  const coefficient=next.tierUp?new D(1):new D(def.growth).pow(m.level).times(new D(def.growth).pow(count).minus(1)).div(def.growth-1);
  const ingredients: SynthIngredient[]=def.materials.map((family,i)=>({resourceId:family+"T"+next.materialTier,amount:coefficient.times(def.amount[i]).toString()}));
  return { ...next, targetLevel:next.tierUp?1:m.level+count, maxCount, ingredients };
}

/** One ordered queue pass only. No automatic tier-up, repeated rotation,
 * failed-entry removal or changing speeds. Reuse one inventory/workload model
 * for all successful stages; stop at the first unplannable entry. */
export function planModuleQueue(modules: TitanModule[], recipes: SynthRecipe[], entries: ModuleQueueEntry[]) {
  const simulated = new Map(modules.map(m=>[m.id,{...m}]));
  const stages: SynthIngredient[][]=[];
  const planned: {entry:ModuleQueueEntry; target:string; error:string|null}[]=[];
  let blocked=false;
  for (const entry of entries) {
    if (blocked) { planned.push({entry,target:"—",error:"Not estimated after blocked entry."}); continue; }
    const m=simulated.get(entry.moduleId);
    try {
      if (!m) throw Error("Module not imported.");
      // Queue tier-up automation is not verified; manual next upgrade remains available.
      if (moduleNext(m)?.tierUp) throw Error("Manual tier-up required for this estimate.");
      const p=moduleUpgradePlan(m,entry.count);
      stages.push(p.ingredients);
      planned.push({entry,target:`T${p.targetTier} L${p.targetLevel}`,error:null});
      simulated.set(m.id,{...m,tier:p.targetTier,level:p.targetLevel});
    } catch (e) {
      blocked=true;
      planned.push({entry,target:"—",error:e instanceof Error?e.message:"Unsupported module target."});
    }
  }
  const work=planMaterialStages(recipes,stages);
  const rows=planned.map((p,i)=>({...p,work:work.stages[i]?.work??"0",cumulative:work.stages[i]?.cumulative??"0",
    error:p.error??work.stages[i]?.error??null}));
  return {rows,totalWork:work.totalWork,complete:rows.every(r=>!r.error)};
}
