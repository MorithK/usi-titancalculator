import { useEffect, useState, type CSSProperties } from "react";
import { Check, ChevronDown, FlaskConical, Lock } from "lucide-react";
import { usePlayerWorkspace } from "@/hooks/usePlayerWorkspace";
import { calculateAspectRank } from "@/lib/workspace/crew/crewAspectRank";
import type { SplicedAspect, SplicedCrewMember, CrewAdaptation } from "@/lib/saveImport/extractors/splicedCrew";
import { getResourceImageSrc } from "@/utils/resourceImages";
import { formatScientific } from "@/utils/resourceMath";
import { supabase } from "@/utils/supabase";
import { adaptationBonus, adaptationSeconds, formatAdaptationDuration, individualAdaptationSpeed, type AdaptationReference } from "@/lib/workspace/crew/adaptationProjection";

const COLORS: Record<string,string> = {
  Discipline:"#cbd5e1", Zephyrion:"#f87171", Yttaldar:"#fb923c",
  Xyloquant:"#e879f9", Wraithtex:"#60a5fa", Verdanix:"#4ade80"
};
const FOCUS = ["None","Humanity","Discipline","Corruption"];
const PRIORITY = ["Rank","Level"];
const TARGET = ["Max","Specific","Resistance"];
const ADAPTATION_NAMES: Record<string,string> = {
  AMasteryGain:"Mastery Gain", AAcclimationRate:"Resistance Rate", ACorruptionCap:"Corruption Tolerance",
  ACombatSupport:"Combat Adaptation", AAlienpotency:"Alien Potency",
  S1AAFResearch:"Research Adaptation", S2ASynth:"Synth Adaptation", S3AOverdrive:"Overdrive Adaptation",
  S4AWarpChargeSpeed:"Warp Adaptation"
};
interface UpgradeReference {
  game_save_key:string;
  upgrade_name:string;
  max_rank_points:number;
  corrupted:boolean;
}
type ReferenceMap = Record<string,UpgradeReference>;

function Metric({label,value}:{label:string;value:string|number}) {
  return <div className="min-w-0">
    <div className="text-[11px] text-slate-400">{label}</div>
    <div className="font-mono text-sm font-medium text-slate-100">{value}</div>
  </div>;
}

function AspectCard({aspect,selected,references}:{aspect:SplicedAspect;selected:boolean;references:ReferenceMap}) {
  const discipline=aspect.name==="Discipline";
  const rank=discipline?null:calculateAspectRank(aspect.level);
  const color=COLORS[aspect.name]??"#94a3b8";
  const image=getResourceImageSrc(aspect.name);
  const previous=rank ? rank.currentRank*(rank.currentRank+1)/2 : 0;
  const pct=rank?Math.max(0,Math.min(100,100*(aspect.level-previous)/(rank.nextRankLevel-previous))):0;
  const target=TARGET[aspect.automationMode]??"Unknown";
  return <article className="rounded-lg border bg-slate-950/30 p-2 grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] items-center"
    title={"Highest level: "+aspect.highestLevel+" · Mastery: "+formatScientific(aspect.mastery)+(discipline?"":" · Resistance progress: "+formatScientific(aspect.resistance))}
    style={{borderColor:selected?color:"#334155","--aspect-color":color} as CSSProperties}>
    <div className="min-w-0 space-y-1.5">
    <div className="flex flex-wrap items-center justify-between gap-1">
      <div className="flex min-w-0 items-center gap-1.5 text-sm font-semibold" style={{color}}>
        {image?<span className="grid size-5 shrink-0 place-items-center rounded-md" style={{backgroundColor:color+"26"}}><img src={image} className="size-4 brightness-0 invert" alt=""/></span>:<FlaskConical className="size-4"/>}
        {aspect.name}
        {selected&&<Check className="size-4 shrink-0" aria-label="Selected"/>}
        {aspect.locked&&<Lock className="size-3 text-slate-400" aria-label="Locked"/>}
      </div>
      {!discipline&&<span className="text-[10px] text-slate-400"> {target}{aspect.automationMode===1?" · "+aspect.automationSpecific:""}</span>}
    </div>
    <div className={discipline?"grid grid-cols-1":"grid grid-cols-4 gap-1"}>
      <Metric label="Level" value={aspect.level}/>
      {!discipline&&<><Metric label="Rank" value={rank?.currentRank??"—"}/>
      <Metric label="Res." value={aspect.resistanceLevel}/>
      <Metric label="Inf." value={aspect.infusionLevel}/></>}
    </div>
    {rank&&<div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-800" role="progressbar" aria-label={aspect.name+" progress to next rank"} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full" style={{width:pct+"%",backgroundColor:color}}/>
      </div>
      <div className="mt-1 flex flex-wrap justify-between gap-x-2 text-[10px] text-slate-400"><span>{rank.levelsToNextRank} levels to rank {rank.nextRank}</span></div>
    </div>}
    </div>
    <div className="grid grid-cols-1 gap-1">
      {Object.entries(aspect.upgradeLevels).sort(([a],[b])=>Number(references[a]?.corrupted??a.endsWith("2"))-Number(references[b]?.corrupted??b.endsWith("2"))||a.localeCompare(b)).map(([key,level])=>{
        const def=references[key];const max=def?.max_rank_points;
        return <div key={key} className="rounded-md border border-slate-800 bg-slate-900/70 px-2 py-1" title={key}>
          <div className="flex items-start justify-between gap-2"><span className="text-xs text-slate-300 break-words">{def?.upgrade_name??key}</span><span className="shrink-0 font-mono text-xs" style={{color}}>{level}{max!==undefined?"/"+max:""}</span></div>
          {max!==undefined&&max>0&&<div className="mt-1 h-0.5 rounded-full bg-slate-800"><div className="h-full rounded-full" style={{width:Math.min(100,level/max*100)+"%",backgroundColor:color,opacity:def.corrupted?0.55:1}}/></div>}
        </div>;
      })}
    </div>
  </article>;
}
function AdaptationValue({record,memberActive}:{record?:CrewAdaptation;memberActive:boolean}) {
  if(!record)return <span className="text-slate-500">—</span>;
  return <span className={record.selected?"font-mono text-cyan-300":"font-mono text-slate-200"} title={record.selected?(memberActive?"Selected; member is spliced":"Selected adaptation"):"Saved level"}>
    {record.level}{record.selected&&<span className="ml-1 text-cyan-300">●</span>}
  </span>;
}
type AdaptationRefs=Record<string,AdaptationReference>;
function Adaptations({member,references,globalSpeed,coefficient}:{member:SplicedCrewMember;references:AdaptationRefs;globalSpeed:string;coefficient:string}) {
  const d=member.details;
  const records=(d?.adaptations??[]).filter(a=>a.saveKey.endsWith("2"));
  const keys=Object.keys(ADAPTATION_NAMES);
  records.sort((a,b)=>keys.indexOf(a.saveKey.slice(0,-1))-keys.indexOf(b.saveKey.slice(0,-1)));
  const resistanceTotal=member.aspects.filter(a=>a.name!=="Discipline").reduce((n,a)=>n+a.resistanceLevel,0);
  const speed=individualAdaptationSpeed(resistanceTotal,globalSpeed,coefficient);
  return <details className="group rounded-lg border border-slate-800 bg-slate-950/30">
    <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 p-2 text-xs focus-visible:outline-2 focus-visible:outline-cyan-400 [&::-webkit-details-marker]:hidden">
      <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-200">
        <ChevronDown className="size-4 shrink-0 -rotate-90 text-slate-400 transition-transform group-open:rotate-0" aria-hidden="true"/>
        Adaptations
      </span>
      <span className="text-slate-400">Auto cheapest: <b className={d?.autoCheapestAdaptation?"text-cyan-300":"text-slate-300"}>{d?d.autoCheapestAdaptation?"On":"Off":"—"}</b></span>
      <span className="ml-auto text-slate-400" title="Potential individual training speed at the supplied global speed and resistance coefficient. Adaptations do not progress while Spliced.">Speed: <b className="font-mono text-cyan-300">{speed?formatScientific(speed.toString())+"×":"—"}</b></span>
      <span className="text-[10px] text-slate-400">{member.active?"Paused":"Cleansed"}</span>
    </summary>
    {!d?<p className="px-3 pb-3 text-xs text-slate-400">Adaptation details were not captured in this older snapshot.</p>:
    <div className="overflow-x-auto border-t border-slate-800">
      <table className="w-full text-xs">
        <thead className="text-[10px] text-slate-400"><tr><th className="px-2 py-1.5 text-left">Adaptation</th><th className="px-1 py-1.5 text-right">Lvl</th><th className="px-1 py-1.5 text-right">Effect</th><th className="px-2 py-1.5 text-right">Time to Level</th></tr></thead>
        <tbody>{records.map(record=>{
          const ref=references[record.saveKey];
          const seconds=ref&&d.adaptationTier>=2?adaptationSeconds(ref,record,resistanceTotal,globalSpeed,coefficient):null;
          return <tr key={record.saveKey} className="border-t border-slate-800" title={"Saved progress: "+formatScientific(record.progress)+(member.active?" · Time assumes Cleansed training":"")}>
            <td className="px-2 py-1.5 text-slate-300">{ref?.adaptation_name??ADAPTATION_NAMES[record.saveKey.slice(0,-1)]??record.saveKey}</td>
            <td className="px-1 py-1.5 text-right"><AdaptationValue record={record} memberActive={member.active}/></td>
            <td className="whitespace-nowrap px-1 py-1.5 text-right font-mono text-cyan-300" title={ref?ref.bonus_name+" · "+(ref.bonus_verified?"Tier 2 contribution":"Provisional workbook formula; Tier 2 only"):"Unknown effect"}>{ref?(ref.bonus_verified?"":"~")+adaptationBonus(ref,record.level):"—"}</td>
            <td className="whitespace-nowrap px-2 py-1.5 text-right font-mono text-slate-300" title="Estimated training time at the supplied speed; not a live countdown">{d.adaptationTier<2?"Locked":seconds?"~"+formatAdaptationDuration(seconds):"—"}</td>
          </tr>;
        })}</tbody>
      </table>
    </div>}
  </details>;
}
function MemberCard({member,references,adaptationRefs,globalSpeed,coefficient}:{member:SplicedCrewMember;references:ReferenceMap;adaptationRefs:AdaptationRefs;globalSpeed:string;coefficient:string}) {
  const d=member.details;
  const allocated=member.aspects.reduce((sum,a)=>sum+Object.values(a.upgradeLevels).reduce((x,y)=>x+y,0),0);
  const discipline=member.aspects.find(a=>a.name==="Discipline");
  const alien=member.aspects.filter(a=>a.name!=="Discipline");
  const order=d?.aspectOrder??alien.map(a=>a.name);
  const ordered=[...(discipline?[discipline]:[]),...alien.slice().sort((a,b)=>(order.includes(a.name)?order.indexOf(a.name):999)-(order.includes(b.name)?order.indexOf(b.name):999))];
  const earned=alien.reduce((n,a)=>n+calculateAspectRank(a.level).currentRank,0);
  return <section className="min-w-0 rounded-xl border border-slate-700 bg-[#111827] p-3 space-y-2.5">
    <header className="flex flex-wrap items-start justify-between gap-2">
      <div><h3 className="text-lg font-semibold text-cyan-400">{member.name}</h3>
      <p className="text-xs text-slate-400">{member.active?"Spliced · Aspect training":"Cleansed · Adaptations"}</p></div>
      <span className="rounded-md border border-slate-700 px-2 py-1 text-xs text-slate-300">{member.active?"Spliced":"Cleansed"}</span>
    </header>
    <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-800 bg-slate-950/40 p-2">
      <Metric label="Rank points from levels" value={earned}/>
      <Metric label="Allocated points" value={allocated}/>
      <Metric label="Highest corruption" value={d?.highestCorruption??"—"}/>
    </div>
    <div className="rounded-lg border border-slate-800 p-2 space-y-1">
      <div className="flex items-center justify-between"><h4 className="text-sm font-semibold">Automation</h4>{!member.active&&<span className="text-xs text-slate-500">Inactive while cleansed</span>}</div>
      <div className="grid grid-cols-2 gap-2">
        <Metric label="Focus" value={d?FOCUS[d.automationFocus]??"Unknown":"—"}/>
        <Metric label="Prioritize" value={d?PRIORITY[d.aspectPriority]??"Unknown":"—"}/>
      </div>
      {d&&<div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
        <span>Auto reapply: <b className={d.autoReapply?"text-cyan-300":"text-slate-300"}>{d.autoReapply?"On":"Off"}</b></span>
        <span>Auto infusion: <b className={d.autoInfusion?"text-cyan-300":"text-slate-300"}>{d.autoInfusion?"On":"Off"}</b></span>
      </div>}
    </div>
    <div className="space-y-2"><h4 className="text-sm font-semibold text-slate-200">Discipline & Alien Aspects</h4>
      {ordered.map(aspect=><AspectCard key={aspect.name} aspect={aspect} selected={member.active&&(aspect.live||member.selectedAspect===aspect.name)} references={references}/>)}
    </div>
    <Adaptations member={member} references={adaptationRefs} globalSpeed={globalSpeed} coefficient={coefficient}/>
  </section>;
}
export default function SplicedCrewPanel() {
  const {workspace}=usePlayerWorkspace();
  const members=workspace?.simulatedState.splicedCrew;
  const [references,setReferences]=useState<ReferenceMap>({});
  const [referenceError,setReferenceError]=useState(false);
  const [adaptationRefs,setAdaptationRefs]=useState<AdaptationRefs>({});
  const [adaptationError,setAdaptationError]=useState(false);
  const [globalSpeed,setGlobalSpeed]=useState("");
  const [coefficient,setCoefficient]=useState("1.1925");
  useEffect(()=>{
    let cancelled=false;
    void supabase.from("crew_alien_aspect_upgrade_reference").select("game_save_key,upgrade_name,max_rank_points,corrupted").then(({data,error})=>{
      if(cancelled)return;
      if(error){setReferenceError(true);return;}
      setReferences(Object.fromEntries((data??[]).filter(row=>row.game_save_key).map(row=>[row.game_save_key,row])));
    });
    void supabase.from("crew_adaptation_reference").select("game_save_key,adaptation_name,bonus_name,base_cost::text,cost_scale::text,bonus_per_level::text,bonus_operation,bonus_verified,cost_verified").then(({data,error})=>{
      if(cancelled)return;
      if(error){setAdaptationError(true);return;}
      setAdaptationRefs(Object.fromEntries(((data??[]) as AdaptationReference[]).map(row=>[row.game_save_key,row])));
    });
    return()=>{cancelled=true;};
  },[]);
  if(!members)return <section className="rounded-xl border border-slate-700 p-6"><h3 className="font-semibold text-white">Spliced Crew data unavailable</h3><p className="mt-2 text-sm text-slate-400">Import a game save containing Spliced Crew progression to populate this section.</p></section>;
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-lg font-semibold text-white">Spliced Crew</h2><p className="text-xs text-slate-400">Imported progression · Rank bars show level progress toward the next rank.</p></div><span className="text-xs text-slate-400">Read-only</span></div>
    {members.some(m=>!m.details)&&<p className="rounded-lg border border-slate-700 p-3 text-sm text-slate-400">Some extra Crew details are missing from the saved snapshot. Load the corresponding archived game save to capture them.</p>}
    {referenceError&&<p className="text-xs text-amber-300">Upgrade labels could not be loaded; saved keys are shown instead.</p>}
    {adaptationError&&<p className="text-xs text-amber-300">Adaptation references unavailable.</p>}
    <div className="flex flex-wrap items-end gap-3 rounded-lg border border-slate-700 p-2 text-xs">
      <label className="space-y-1"><span className="block text-slate-400">Global Adaptation Speed</span><input value={globalSpeed} onChange={e=>setGlobalSpeed(e.target.value)} placeholder="e.g. 1.65e14" className="w-36 rounded border border-slate-700 bg-slate-900 px-2 py-1 font-mono"/></label>
      <label className="space-y-1"><span className="block text-slate-400">Resistance coefficient</span><input value={coefficient} onChange={e=>setCoefficient(e.target.value)} className="w-24 rounded border border-slate-700 bg-slate-900 px-2 py-1 font-mono"/></label>
      <span className="text-slate-400">Enter the current global speed for ETA estimates. ~ = estimate; effects show Tier 2 only.</span>
    </div>
    <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-2">
      {members.map(member=><MemberCard key={member.id} member={member} references={references} adaptationRefs={adaptationRefs} globalSpeed={globalSpeed} coefficient={coefficient}/>)}
    </div>
    <details className="rounded-lg border border-slate-700 p-3 text-xs text-slate-400"><summary className="flex cursor-pointer items-center gap-2"><ChevronDown className="size-4"/>About these values</summary><p className="mt-2">Rank points from levels exclude starting rank point bonuses and are not the available point balance. Highest corruption is the saved historical maximum, not current corruption or its cap. Adaptation dots indicate the saved selection, not guaranteed live progress. Automation settings are displayed, not executed.</p></details>
  </div>;
}
