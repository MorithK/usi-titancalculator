import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import Decimal from "decimal.js";
import { usePlayerWorkspace } from "@/hooks/usePlayerWorkspace";
import AffordabilityProgress from "@/components/AffordabilityProgress";
import { formatScientific } from "@/utils/resourceMath";
import { formatTimeToAfford } from "@/utils/timeToAfford";
import type { SynthRecipe, SynthSnapshot, TitanFixture, TitanModule, ModuleQueueEntry, SynthIngredient } from "@/lib/workspace/synth/types";
import { FIXTURE_LEVEL_CAP, fixturePlan } from "@/lib/workspace/synth/fixturePlanner";
import { masteryTargetCap } from "@/lib/workspace/synth/recipeProfiles";
import { planSynth, planMaterialStages } from "@/lib/workspace/synth/synthPlanner";
import { moduleDefinition, moduleNext, moduleUpgradePlan, planModuleQueue, MODULE_QUEUE_CAP } from "@/lib/workspace/synth/modulePlanner";
import { MaterialIcon, MaterialLabel, ModuleIcon, materialName, tierColour, tierTextColour } from "./SynthIcons";

const D = Decimal.clone({ precision: 50 });
const card = "rounded-xl border border-slate-800 bg-[#111827] p-4";
const field = "min-w-0 rounded-md border border-slate-700 bg-[#0f172a] px-2.5 py-2 text-sm text-white focus-visible:outline-2 focus-visible:outline-cyan-400";
const th = "px-3 py-2 text-left text-xs font-semibold text-slate-400 whitespace-nowrap";
const groupTh = "px-3 py-2 text-center text-xs font-semibold text-cyan-300 whitespace-nowrap";
const td = "border-t border-slate-800 px-3 py-2 text-sm align-middle";
const numeric = "font-mono tabular-nums whitespace-nowrap";
const primary = "rounded-md border border-cyan-500/50 bg-cyan-600/15 px-3 py-1.5 text-sm font-medium text-cyan-300 hover:bg-cyan-600/25 disabled:opacity-40";
const secondary = "rounded-md border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800";
const SEGMENTS = ["Synth","Module Crafting","Fixtures"] as const;
const fixtureIconFiles: Readonly<Record<string, string>> = {
  FixtureTitanDamage1: "_TitanDamage.svg",
  FixtureTitanDefense1: "_TitanShield.svg",
  FixtureTitanSynthSpeed1: "_Synth.svg",
  FixtureTitanOverdrive1: "_Overdrive.svg",
  FixtureStrataExpertise: "_StrataExpertiseGain.svg",
  FixtureSpecimenGain: "_Specimen.svg",
  FixtureAdaptationSpeed: "_Adaptation.svg",
};
const recipeOrder = ["TitanAlloy","DenseAlloy","Circuitry","Focuser","Booster","Housing","HardenedProcessor",
  "Stabilizer","VoidResistor","DenseContainer","Regulator","NanoFluid","Relay","Serum","CombinationMaterial",
  "ControlSurface","LiminalTincture","MachGear","GrowthPlating","Sensor","CryogenicModulator","VeilRefractor",
  "GravityPlate","SuperMaterial","FoldedMass","HexConnector","UltraMaterial"];
function recipeRank(id:string) {
  const rank = recipeOrder.indexOf(id.replace(/T\d+$/,""));
  return rank < 0 ? recipeOrder.length : rank;
}
export type SynthRates = { synth: string; fixture: string };

function toDuration(work: Decimal.Value, rate: string, slots = 1): string {
  try {
    const w = new D(work);
    if (w.isZero()) return "00:00:00";
    const speed = new D(rate);
    if (!speed.isFinite() || speed.lte(0)) return "—";
    const seconds = w.div(speed.times(slots));
    if (seconds.lt(1)) return "<1s";
    return formatTimeToAfford({ status:"waiting",seconds:seconds.ceil().toString() });
  } catch { return "—"; }
}
// Decimal.js toString is locale independent; group small integral quantities for readability.
function qty(value: string, infinite = false) {
  if (infinite) return "∞";
  const n = new D(value);
  return n.abs().lt(1e6) ? n.toDecimalPlaces(0).toNumber().toLocaleString("en-US") : formatScientific(value);
}
function multiplier(value: Decimal) { return "×" + (value.lt(10000) ? value.toFixed(2).replace(/\.00$/, "") : formatScientific(value.toString())); }

function SpeedInput({ label, value, onChange }: {label:string;value:string;onChange:(v:string)=>void}) {
  let invalid = false;
  if (value.trim()) {
    try { const d = new D(value); invalid = !d.isFinite() || d.lte(0); }
    catch { invalid = true; }
  }
  return <label className="flex min-w-0 flex-col gap-1 text-xs text-slate-400">
    {label}
    <input aria-label={label} aria-invalid={invalid} placeholder="Enter in-game value" value={value} onChange={e=>onChange(e.target.value)}
      className={field + " w-44 font-mono " + (invalid ? "border-red-400" : "")} spellCheck={false}/>
    {invalid && <span className="text-red-300">Enter a positive number.</span>}
  </label>;
}

/** Keep a draft while typing; only commit valid bounded integers. */
function LevelInput({label, value, min, max, onChange, disabled=false}:{
  label:string;value:number;min:number;max:number;onChange:(n:number)=>void;disabled?:boolean
}) {
  const [draft,setDraft] = useState(String(value));
  useEffect(()=>setDraft(String(value)),[value,min,max]);
  return <input type="number" aria-label={label} min={min} max={max} value={draft} disabled={disabled}
    className={field+" w-24 font-mono"} onChange={event=>{
      const raw=event.target.value;setDraft(raw);
      const n=Number(raw);
      if (raw!=="" && Number.isInteger(n) && n>=min && n<=max) onChange(n);
    }} onBlur={()=>setDraft(String(value))} onKeyDown={event=>{if(event.key==="Enter")event.currentTarget.blur();}}/>;
}

function RecipePlanner({snapshot, speed, setSpeed}: {snapshot:SynthSnapshot;speed:string;setSpeed:(v:string)=>void}) {
  const tiers = useMemo(()=>[...new Set(snapshot.recipes.map(r=>r.tier))].sort((a,b)=>b-a),[snapshot.recipes]);
  const initialTier = tiers.find(t=>snapshot.recipes.some(r=>r.tier===t && !r.locked)) ?? tiers[0] ?? 18;
  const [tier,setTier] = useState(initialTier);
  const [showCompleted,setShowCompleted] = useState(false);
  const [showLocked,setShowLocked] = useState(false);
  const [slotCount,setSlotCount] = useState(Math.max(1,Math.min(4,snapshot.slots.filter(s=>!s.locked).length || 4)));
  const slotMax = Math.max(1,snapshot.slots.filter(s=>!s.locked).length || 4);
  const [selectedId,setSelectedId] = useState("");
  const [goalMode,setGoalMode] = useState<"mastery"|"stock">("mastery");
  const [targetLevel,setTargetLevel] = useState<number|null>(null);
  const [targetStock,setTargetStock] = useState("1000");
  const visible = snapshot.recipes.filter(r=>r.tier===tier && (showLocked || !r.locked) &&
    (showCompleted || !(r.infinite && r.nextLevelAt===null))).sort((a,b)=>recipeRank(a.id)-recipeRank(b.id)||a.name.localeCompare(b.name));
  const selected = visible.find(r=>r.id===selectedId) ?? visible.find(r=>!r.locked && r.nextLevelAt!==null) ?? visible[0];
  const cap = selected ? masteryTargetCap(selected) : 0;
  const level = selected ? Math.min(cap, Math.max(selected.level,targetLevel ?? selected.level+1)) : 0;
  const targetId = selected?.id;
  const plan = useMemo(()=>targetId ? planSynth(snapshot.recipes,targetId,
    goalMode==="mastery" ? {type:"mastery",level} : {type:"stock",quantity:targetStock}) : null,
    [snapshot.recipes,targetId,goalMode,level,targetStock]);
  const fixtureGain = plan?.rows.reduce((sum,row) =>
    /^(Combination|Super|Ultra)MaterialT|^(FoldedMass|HexConnector)T/.test(row.id) ? sum :
      sum + (row.afterLevel-row.beforeLevel)*({18:100,19:400,20:1600}[row.tier] ?? 0),0) ?? 0;
  const select = (recipe:SynthRecipe) => { setSelectedId(recipe.id); setTargetLevel(null); };

  return <div className="space-y-4">
    <section className={card}>
      <div className="flex flex-wrap items-end gap-3">
        <SpeedInput label="Synth Speed" value={speed} onChange={setSpeed}/>
        <label className="flex flex-col gap-1 text-xs text-slate-400">Synth slots
          <select className={field} value={slotCount} onChange={e=>setSlotCount(Number(e.target.value))}>
            {Array.from({length:slotMax},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}
          </select>
        </label>
        <div className="flex flex-wrap items-center gap-2">
          {tiers.map(t=><button key={t} type="button" aria-pressed={tier===t} className="rounded-md border px-3 py-1.5 text-sm font-medium" style={{color:tierTextColour(t),borderColor:tier===t?tierColour(t):"#334155",backgroundColor:tier===t?tierColour(t)+"22":"transparent"}}
            onClick={()=>{setTier(t);setTargetLevel(null);setSelectedId("");}}>T{t}</button>)}
        </div>
        <label className="flex items-center gap-2 py-2 text-sm text-slate-300"><input type="checkbox" checked={showCompleted} onChange={e=>setShowCompleted(e.target.checked)} className="accent-cyan-500"/>Show completed</label>
        <label className="flex items-center gap-2 py-2 text-sm text-slate-300"><input type="checkbox" checked={showLocked} onChange={e=>setShowLocked(e.target.checked)} className="accent-cyan-500"/>Show locked</label>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {snapshot.slots.filter(s=>!s.locked).map(s=><span key={s.id} className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-400">
          {s.id}: <span className="text-slate-200">{s.on && s.recipeId && snapshot.recipes.some(r=>r.id===s.recipeId)?<MaterialLabel id={s.recipeId} size={18} tierLabel/>:s.on?(s.recipeId||"Idle"):"Off"}</span>
        </span>)}
      </div>
    </section>
    <section className={card}>
      <h3 className="mb-3 font-semibold text-white">Crafting target</h3>
      {selected ? <>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-0 flex-col gap-1 text-xs text-slate-400">Recipe
            <span className="inline-flex items-center gap-2"><MaterialIcon id={selected.id} size={30}/>
              <select aria-label="Target recipe" className={field} value={selected.id} onChange={e=>{const r=visible.find(r=>r.id===e.target.value);if(r)select(r);}}>
                {visible.map(r=><option key={r.id} value={r.id}>{r.name}{r.locked?" (locked)":""}</option>)}
              </select></span>
          </label>
          <div className="flex rounded-md border border-slate-700 bg-slate-900 p-0.5">
            {(["mastery","stock"] as const).map(mode=><button type="button" key={mode} aria-pressed={mode===goalMode}
              className={`rounded px-3 py-2 text-sm ${mode===goalMode?"bg-cyan-700 text-white":"text-slate-400 hover:text-white"}`}
              onClick={()=>setGoalMode(mode)}>{mode==="mastery"?"Mastery":"Materials"}</button>)}
          </div>
          {goalMode==="mastery" ? <label className="flex flex-col gap-1 text-xs text-slate-400">Target level
            <LevelInput key={selected.id} label="Target mastery level" min={selected.level} max={cap} value={level}
              onChange={setTargetLevel}/>
          </label> : <label className="flex flex-col gap-1 text-xs text-slate-400">Target stock
            <input aria-label="Target stock" value={targetStock} onChange={e=>setTargetStock(e.target.value)} className={field+" w-36 font-mono"}/>
          </label>}
          {goalMode==="mastery" && <button type="button" className={secondary} onClick={()=>setTargetLevel(cap)} disabled={level===cap}>Max</button>}
        </div>
        {plan && <>
          {plan.error ? <p role="status" className="mt-3 rounded border border-amber-500/30 bg-amber-400/5 p-3 text-sm text-amber-300">{plan.error} No complete ETA is available.</p> :
          <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {[
              ["Target crafts",qty(plan.targetCrafts)],["Direct crafting",toDuration(plan.directWork,speed,slotCount)],
              ["Ingredient crafting",toDuration(plan.upstreamWork,speed,slotCount)],["Total estimate",toDuration(plan.totalWork,speed,slotCount)]
            ].map(([label,value])=><div key={label} className="rounded-md border border-slate-700 bg-slate-900/60 p-3">
              <p className="text-xs text-slate-400">{label}</p><p className="mt-1 font-mono text-sm font-semibold text-cyan-300">{value}</p>
            </div>)}
          </div>}
          {!plan.error && fixtureGain>0 && <p className="mt-3 text-xs text-slate-400">Estimated flat Recipe Fixture Speed gained: <span className="font-mono text-cyan-300">+{fixtureGain.toLocaleString("en-US")}</span></p>}
          {!plan.error && <div className="mt-3 overflow-x-auto">
            <table className="w-full whitespace-nowrap">
              <thead><tr><th className={th}>Material</th><th className={th}>Inventory</th><th className={th}>Demand</th><th className={th}>Crafts</th><th className={th}>Produced</th><th className={th}>Mastery</th><th className={th}>Time share</th></tr></thead>
              <tbody>{plan.rows.map(row=><tr key={row.id}>
                <td className={td}><MaterialLabel id={row.id} name={row.name} tierLabel/></td>
                <td className={td+" "+numeric}>{qty(row.stock,snapshot.recipes.find(r=>r.id===row.id)?.infinite)}</td>
                <td className={td+" "+numeric}>{qty(row.demand)}</td><td className={td+" "+numeric+" text-cyan-300"}>{qty(row.crafted)}</td>
                <td className={td+" "+numeric}>{qty(row.output)}</td>
                <td className={td+" "+numeric}>{row.beforeLevel}{row.afterLevel!==row.beforeLevel?" → "+row.afterLevel:""}</td>
                <td className={td+" "+numeric}>{toDuration(row.work,speed,slotCount)}</td>
              </tr>)}</tbody>
            </table>
          </div>}
          <p className="mt-3 text-xs text-slate-500">Fixed-speed workload estimate shared across {slotCount} slots; actual automation, unlock timing, scheduling and in-flight crafts are not simulated. Already reserved ingredients are excluded from imported inventory. Future mastery uses the documented estimated curves; rates are entered manually from the game.</p>
        </>}
      </> : <p className="text-sm text-slate-400">No recipes match these filters. Enable completed or locked recipes to inspect them.</p>}
    </section>
    <section className={card}>
      <h3 className="mb-3 font-semibold" style={{color:tierTextColour(tier)}}>T{tier} recipes</h3>
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap">
          <thead><tr><th className={th}>Recipe</th><th className={th}>Level</th><th className={th}>XP</th><th className={th}>Stock</th><th className={th}>Output</th><th className={th}>Time / craft</th><th className={th}>Next mastery (direct)</th></tr></thead>
          <tbody>{visible.map(recipe=>{
            const nextWork = recipe.nextLevelAt===null?null:new D(recipe.timeCost).times(recipe.nextLevelAt-recipe.xp);
            return <tr key={recipe.id} className={selected?.id===recipe.id?"bg-cyan-400/5":""}>
              <td className={td}><button type="button" onClick={()=>select(recipe)} className="text-left font-medium hover:underline" style={{color:tierTextColour(recipe.tier)}}><MaterialLabel id={recipe.id} name={recipe.name}/></button>
                {recipe.locked && <span className="ml-2 text-xs text-slate-500">Locked</span>}
              </td>
              <td className={td+" "+numeric}>{recipe.level}</td><td className={td+" "+numeric}>{recipe.nextLevelAt===null?"Max":qty(String(recipe.xp))+" / "+qty(String(recipe.nextLevelAt))}</td>
              <td className={td+" "+numeric}>{qty(recipe.stock,recipe.infinite)}</td><td className={td+" "+numeric}>{1+recipe.outputBonus}</td>
              <td className={td+" "+numeric} title={formatScientific(recipe.timeCost)+" time units"}>{toDuration(recipe.timeCost,speed)}</td>
              <td className={td+" "+numeric}>{recipe.locked?"—":nextWork ? toDuration(nextWork,speed,slotCount):"Max"}</td>
            </tr>;
          })}</tbody>
        </table>
      </div>
    </section>
  </div>;
}

function ModuleName({module}: {module:TitanModule}) {
  const definition=moduleDefinition(module.id);
  return <span className="inline-flex items-center gap-2">
    {definition&&<ModuleIcon file={definition.icon} active={module.active} locked={module.locked}/>}
    <span className="font-medium text-slate-100">{module.name}</span>
  </span>;
}
function ModuleIngredients({ingredients, recipes}: {ingredients:SynthIngredient[];recipes:SynthRecipe[]}) {
  return <div className="space-y-1.5">{ingredients.map(i=>{
    const resource=recipes.find(r=>r.id===i.resourceId);
    const available=resource?.infinite?i.amount:resource?.stock??"0";
    const affordable=resource?.infinite||new D(available).gte(i.amount);
    return <div key={i.resourceId} className="flex items-center gap-2" title={materialName(i.resourceId)+" "+i.resourceId.match(/T\d+$/)?.[0]+": available / cost"}>
      <MaterialLabel id={i.resourceId} tierLabel size={20}/>
      <span className={"ml-auto text-right font-mono text-xs "+(affordable?"text-emerald-300":"text-slate-400")}>{resource?qty(resource.stock,resource.infinite):"—"} / {qty(i.amount)}</span>
    </div>;
  })}</div>;
}
function ModuleCraftingPanel({snapshot,speed,setSpeed,queue,setQueue}: {snapshot:SynthSnapshot;speed:string;setSpeed:(v:string)=>void;queue:ModuleQueueEntry[];setQueue:Dispatch<SetStateAction<ModuleQueueEntry[]>>}) {
  const modules=useMemo(()=>snapshot.modules??[],[snapshot.modules]);
  const slotMax=Math.max(1,snapshot.slots.filter(s=>!s.locked).length||4);
  const [slotCount,setSlotCount]=useState(slotMax);
  const rows=useMemo(()=>modules.map(module=>{
    const next=moduleNext(module);
    if (!next||module.locked) return {module,next,ingredients:[] as SynthIngredient[],work:"0",error:null as string|null};
    const upgrade=moduleUpgradePlan(module);
    const plan=planMaterialStages(snapshot.recipes,[upgrade.ingredients]);
    return {module,next,ingredients:upgrade.ingredients,work:plan.totalWork,error:plan.error};
  }),[modules,snapshot.recipes]);
  const estimate=useMemo(()=>planModuleQueue(modules,snapshot.recipes,queue),[modules,snapshot.recipes,queue]);
  const eligible=rows.filter(r=>r.next&&!r.next.tierUp&&!r.module.locked);
  const addOne=(id:string)=>setQueue(prev=>prev.length<MODULE_QUEUE_CAP?[...prev,{moduleId:id,count:1}]:prev);
  const addAll=(craftable:boolean)=>setQueue(prev=>{
    const candidates=eligible.filter(r=>(!craftable||!r.error)&&!prev.some(e=>e.moduleId===r.module.id));
    return [...prev,...candidates.map(r=>({moduleId:r.module.id,count:1}))].slice(0,MODULE_QUEUE_CAP);
  });
  const reorder=(index:number,delta:number)=>setQueue(prev=>{
    const next=[...prev]; const to=index+delta;
    if(to<0||to>=next.length)return prev;
    [next[index],next[to]]=[next[to],next[index]];return next;
  });
  if (!modules.length) return <section className={card}><h3 className="font-semibold text-white">Module crafting</h3>
    <p className="mt-2 text-sm text-slate-400">No Titan module data found. Reload the cloud workspace or import a save with Titan modules.</p></section>;
  return <div className="space-y-4">
    <section className={card}>
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <SpeedInput label="Synth Speed" value={speed} onChange={setSpeed}/>
        <label className="flex flex-col gap-1 text-xs text-slate-400">Synth slots
          <select className={field} value={slotCount} onChange={e=>setSlotCount(Number(e.target.value))}>
            {Array.from({length:slotMax},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}
          </select>
        </label>
        <div className="ml-auto flex flex-wrap items-center gap-3 text-xs text-slate-400">
          <span><strong className="text-emerald-300">{modules.filter(m=>m.active).length}</strong> active</span>
          <span>Queue: {snapshot.moduleQueueEnabled?"On":"Off"}</span>
          <span>Repeat: {snapshot.moduleQueueRepeat?"On":"Off"}</span>
          {snapshot.activeModuleCraft&&<span>Crafting: <strong className="text-cyan-300">{moduleDefinition(snapshot.activeModuleCraft)?.name}</strong></span>}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap">
          <thead><tr><th className={th}>Module</th><th className={th}>Status</th><th className={th}>Level</th><th className={th}>Next upgrade</th><th className={th}>Materials · available / cost</th><th className={th}>Time to craft</th><th className={th}></th></tr></thead>
          <tbody>{rows.map(({module,next,ingredients,work,error})=><tr key={module.id} className={module.locked?"opacity-60":""}>
            <td className={td}><ModuleName module={module}/></td>
            <td className={td}><span className={module.locked?"text-slate-500":module.active?"text-emerald-300":"text-slate-400"}>{module.locked?"Locked":module.active?"Active":"Inactive"}</span></td>
            <td className={td+" "+numeric}>T{module.tier} · {module.level}/10</td>
            <td className={td+" "+numeric}>{next?next.tierUp?<span className="text-amber-300">Tier + → T{next.targetTier}</span>:module.level+" → "+next.targetLevel:"Maxed"}</td>
            <td className={td}>{ingredients.length?<ModuleIngredients ingredients={ingredients} recipes={snapshot.recipes}/>:"—"}</td>
            <td className={td+" "+numeric} title={error??undefined}>{module.locked||!next?"—":error?<span className="text-amber-300">Blocked</span>:new D(work).isZero()?<span className="text-emerald-300">Ready</span>:toDuration(work,speed,slotCount)}</td>
            <td className={td}>{!module.locked&&next&&!next.tierUp&&<button type="button" disabled={queue.length>=MODULE_QUEUE_CAP} className={secondary+" disabled:opacity-30"} onClick={()=>addOne(module.id)}>+ Queue</button>}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-slate-500">Tier-up requirements are shown separately; automatic tier transitions are not estimated. Hover over Blocked for the reason.</p>
    </section>
    <section className={card}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-white">Module queue <span className="font-normal text-xs text-slate-400">{queue.length}/{MODULE_QUEUE_CAP} entries</span></h3>
        <div className="flex flex-wrap gap-2">
          <button className={secondary} type="button" onClick={()=>addAll(false)} disabled={queue.length>=MODULE_QUEUE_CAP}>Add all</button>
          <button className={primary} type="button" onClick={()=>addAll(true)} disabled={queue.length>=MODULE_QUEUE_CAP}>Add all craftable</button>
          <button className={secondary} type="button" onClick={()=>setQueue(snapshot.moduleQueue??[])}>Restore save</button>
          <button className={secondary} type="button" onClick={()=>setQueue([])}>Clear</button>
        </div>
      </div>
      {queue.length?<div className="overflow-x-auto"><table className="w-full whitespace-nowrap">
        <thead><tr><th className={th}>Module</th><th className={th}>Upgrades</th><th className={th}>Target</th><th className={th}>Entry estimate</th><th className={th}>Cumulative</th><th className={th}>Order</th></tr></thead>
        <tbody>{estimate.rows.map((r,index)=>{
          const module=modules.find(m=>m.id===r.entry.moduleId);
          return <tr key={index} className="align-middle">
            <td className={td}>{module?<ModuleName module={module}/>:r.entry.moduleId}</td>
            <td className={td}><LevelInput label={r.entry.moduleId+" queue count "+(index+1)} value={r.entry.count} min={1} max={10}
              onChange={count=>setQueue(prev=>prev.map((e,i)=>i===index?{...e,count}:e))}/></td>
            <td className={td+" "+numeric}>{r.target}</td>
            <td className={td+" "+numeric}>{r.error?<span className="text-amber-300" title={r.error}>Blocked</span>:toDuration(r.work,speed,slotCount)}</td>
            <td className={td+" "+numeric}>{r.error?"—":toDuration(r.cumulative,speed,slotCount)}</td>
            <td className={td}><div className="flex gap-1">
              <button className={secondary+" disabled:opacity-30"} title="Move up" aria-label={"Move entry "+(index+1)+" up"} disabled={!index} onClick={()=>reorder(index,-1)}>↑</button>
              <button className={secondary+" disabled:opacity-30"} title="Move down" aria-label={"Move entry "+(index+1)+" down"} disabled={index===queue.length-1} onClick={()=>reorder(index,1)}>↓</button>
              <button className={secondary} title="Remove" aria-label={"Remove entry "+(index+1)} onClick={()=>setQueue(prev=>prev.filter((_,i)=>i!==index))}>×</button>
            </div></td>
          </tr>;
        })}</tbody>
      </table></div>:<p className="py-3 text-sm text-slate-400">Add module upgrades to estimate a crafting queue.</p>}
      {estimate.rows.some(r=>r.error)&&<p role="status" className="mt-2 text-xs text-amber-300">{estimate.rows.find(r=>r.error)?.error} No complete queue ETA.</p>}
      {queue.length>0&&<div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-3 text-sm">
        <span className="text-slate-400">{estimate.complete?"One queue pass":"Work through last complete entry"}</span><strong className="font-mono text-cyan-300">{toDuration(estimate.totalWork,speed,slotCount)}</strong>
      </div>}
      <p className="mt-3 text-xs text-slate-500">One-pass planning only. Shared materials are spent once, with recipe mastery changes included; repeat, automatic tier-up and failure removal are not simulated. Craftability means obtainable using the imported recipe state, not just stock on hand. Speed and slots are fixed. Changes never alter the game save.</p>
    </section>
  </div>;
}

function FixturePanel({snapshot,speed,setSpeed}: {snapshot:SynthSnapshot;speed:string;setSpeed:(v:string)=>void}) {
  const [targets,setTargets] = useState<Record<string,number>>({});
  const fixtures = snapshot.fixtures;
  const getTarget = (f:TitanFixture) => Math.max(f.level,Math.min(FIXTURE_LEVEL_CAP,targets[f.id]??Math.min(FIXTURE_LEVEL_CAP,f.level+1)));
  const plans = fixtures.map(f=>({f,plan:fixturePlan(f,getTarget(f))}));
  const total = plans.filter(({f})=>f.unlocked).reduce((sum,{plan})=>sum.plus(plan.remaining),new D(0));
  const nextAll = () => setTargets({});
  const maxAll = () => setTargets(Object.fromEntries(fixtures.map(f=>[f.id,FIXTURE_LEVEL_CAP])));
  return <section className={card}>
    <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
      <SpeedInput label="Fixture Creation Speed" value={speed} onChange={setSpeed}/>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={secondary} onClick={nextAll}>Next level</button>
        <button type="button" className={secondary} onClick={maxAll}>Max all</button>
      </div>
    </div>
    <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
      <span>Auto cheapest: <strong className="text-slate-200">{snapshot.fixtureAutoCheapest?"On":"Off"}</strong></span>
      <span>Queue: <strong className="text-slate-200">{snapshot.fixtureQueueEnabled?"On":"Off"}</strong></span>
      <span>Selected: <strong className="text-slate-200">{fixtures.find(f=>f.id===snapshot.activeFixtureId)?.name ?? "None"}</strong></span>
    </div>
    {!fixtures.length ? <p className="text-sm text-slate-400">No Titan Fixture state was found in this export.</p> : <div className="overflow-x-auto">
      <table className="w-full whitespace-nowrap">
        <thead>
          <tr>
            <th rowSpan={2} className={th}>Row 4 Fixture</th>
            <th rowSpan={2} className={th}>Level</th>
            <th rowSpan={2} className={th}>Current effect</th>
            <th colSpan={3} className={groupTh}>Next Level</th>
            <th colSpan={5} className={groupTh+" border-l border-slate-700"}>Target</th>
          </tr>
          <tr>
            <th className={th}>Cost</th><th className={th}>Remaining</th><th className={th}>Time to next</th>
            <th className={th+" border-l border-slate-700"}>Level</th><th className={th}>Effect</th>
            <th className={th}>Cost</th><th className={th}>Remaining</th><th className={th}>Time to target</th>
          </tr>
        </thead>
        <tbody>{plans.map(({f,plan})=>{
          const maxed=f.level===FIXTURE_LEVEL_CAP;
          const iconFile=fixtureIconFiles[f.id];
          const nextFullTime=toDuration(plan.nextCost,speed);
          const nextRemainingTime=toDuration(plan.nextRemaining,speed);
          const targetFullTime=toDuration(plan.total,speed);
          const targetRemainingTime=toDuration(plan.remaining,speed);
          return <tr key={f.id} className={f.unlocked?"":"opacity-50"}>
            <td className={td+" font-medium text-white"}>
              <div className="flex items-center gap-2">
                {iconFile && <img src={`${import.meta.env.BASE_URL}images/usi-icons/svg/${iconFile}`} alt=""
                  className="size-7 shrink-0 rounded-sm border border-amber-400/70 object-contain"/>}
                <span>{f.name}</span>
                {snapshot.activeFixtureId===f.id && <span className="text-xs text-cyan-300">Active</span>}
              </div>
            </td>
            <td className={td+" "+numeric}>{f.level} / 50</td><td className={td+" "+numeric}>{multiplier(plan.currentEffect)}</td>
            <td className={td+" "+numeric+" text-cyan-300"} title={maxed?undefined:"Full creation requirement before saved progress"}>{maxed?"Max":formatScientific(plan.nextCost.toString())}</td>
            <td className={td} title={"Saved progress: "+formatScientific(plan.credited.toString())}>
              {maxed?"Max":<AffordabilityProgress currentAmount={plan.credited.toString()} targetCost={plan.nextCost.toString()} resourceName={f.name+" next level creation"}/>}
            </td>
            <td className={td+" "+numeric}>
              {!f.unlocked?"Locked":maxed?"Max":<>
                {nextRemainingTime}
                {plan.credited.gt(0) && nextFullTime!=="—" && <span className="block text-xs text-slate-400" title="Full creation time before saved progress">Full: {nextFullTime}</span>}
              </>}
            </td>
            <td className={td+" border-l border-slate-700"}><LevelInput label={f.name+" target level"} min={f.level} max={50} disabled={!f.unlocked} value={getTarget(f)}
              onChange={n=>setTargets(old=>({...old,[f.id]:n}))}/></td>
            <td className={td+" "+numeric+" text-cyan-300"}>{multiplier(plan.targetEffect)}</td>
            <td className={td+" "+numeric+" text-cyan-300"} title="Full creation requirement for the chosen target">{formatScientific(plan.total.toString())}</td>
            <td className={td}><AffordabilityProgress currentAmount={plan.total.minus(plan.remaining).toString()} targetCost={plan.total.toString()} resourceName={f.name+" target creation"}/></td>
            <td className={td+" "+numeric} title={f.unlocked?"Full target time before saved progress: "+targetFullTime:undefined}>
              {f.unlocked?targetRemainingTime:"—"}
            </td>
          </tr>;
        })}</tbody>
      </table>
    </div>}
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3">
      <div><p className="text-xs text-slate-400">Total remaining creation work</p><p className="font-mono text-cyan-300">{formatScientific(total.toString())}</p></div>
      <div><p className="text-xs text-slate-400">Sequential time to targets</p><p className="font-mono text-cyan-300">{toDuration(total,speed)}</p></div>
    </div>
    <p className="mt-3 text-xs text-slate-500">Cost shows the full creation requirement. Remaining and progress bars credit saved active or paused progress; full creation time is shown when progress exists. Estimates use the entered Fixture Creation Speed at a constant rate, one Fixture at a time. No Synth materials are consumed.</p>
  </section>;
}

export default function WorkspaceSynthPanel({rates,onRateChange}: {rates:SynthRates;onRateChange:(key:keyof SynthRates,value:string)=>void}) {
  const {workspace} = usePlayerWorkspace();
  const snapshot = workspace?.simulatedState.synth;
  const [view,setView] = useState<(typeof SEGMENTS)[number]>("Synth");
  const [queue,setQueue]=useState<ModuleQueueEntry[]>(()=>snapshot?.moduleQueue??[]);
  useEffect(()=>setQueue(snapshot?.moduleQueue??[]),[snapshot?.sourceTimestamp,snapshot?.moduleQueue]);
  if (!snapshot) return <section className={card}>
    <h3 className="font-semibold text-white">Synth &amp; Fixtures</h3>
    <p className="mt-2 text-sm text-slate-400">Import a game save or reload the cloud workspace to populate recipes and Fixture progress. If the original archive cannot be matched, load a save from Save Game Import.</p>
  </section>;
  return <div className="min-w-0 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex rounded-md border border-slate-700 bg-slate-900 p-0.5">
        {SEGMENTS.map(v=><button key={v} type="button" aria-pressed={view===v} className={`rounded px-4 py-2 text-sm ${view===v?"bg-cyan-700 text-white":"text-slate-400 hover:text-white"}`} onClick={()=>setView(v)}>{v}</button>)}
      </div>
      <span className="text-xs text-slate-500">Imported inventory · planning only</span>
    </div>
    {view==="Synth" ? <RecipePlanner snapshot={snapshot} speed={rates.synth} setSpeed={v=>onRateChange("synth",v)}/>
      : view==="Module Crafting"?<ModuleCraftingPanel key={snapshot.sourceTimestamp??"modules"} snapshot={snapshot} speed={rates.synth} setSpeed={v=>onRateChange("synth",v)} queue={queue} setQueue={setQueue}/>
      : <FixturePanel snapshot={snapshot} speed={rates.fixture} setSpeed={v=>onRateChange("fixture",v)}/>}
  </div>;
}
