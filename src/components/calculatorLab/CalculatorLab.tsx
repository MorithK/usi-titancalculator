import { useState } from 'react'
import BonusResolverPanel from './BonusResolverPanel'
import { calculate } from '@/lib/calculatorLab/engine.mjs'
import { decodeUSISave } from '@/lib/saveImport/decoder'
import type { USIDecodedSave } from '@/lib/saveImport/types'

type Values = Record<string, string>
type Field = { key: string; label: string; initial: string; choices?: readonly string[]; multiline?: boolean }
type Panel = { id: string; name: string; group: string; confidence: string; description: string; limits: string; fields: Field[] }
type Result = { label: string; value: number | string; unit: string }
const f = (key: string, label: string, initial: string, choices?: readonly string[]): Field => ({ key, label, initial, choices })
const panels: Panel[] = [
 {id:'focus', name:'Focus comparison',group:'Planning',confidence:'Scenario',description:'Compare two constant-rate configurations over the same time budget.',limits:'Does not discover an optimal loadout or simulate changing bonuses. Enter measured or calculated rates.',fields:[f('base','Current target stat','3.29e160'),f('rate','Current production / sec','1000'),f('duration','Session length (seconds)','3600'),f('factor','Focused rate / current rate','2'),f('setup','Switching overhead (seconds)','60')]},
 {id:'resource',name:'Resource goals',group:'Planning',confidence:'Formula',description:'Afford one or more geometric-cost purchases from a resource balance.',limits:'Constant rate and one resource; use existing Core and Crew panels for actual multi-resource purchases.',fields:[f('stock','Available balance','1e12'),f('rate','Production / second','1e9'),f('cost','Next level cost','2e12'),f('growth','Cost growth per level','1.5'),f('count','Levels requested','5')]},
 {id:'stats',name:'Stat reconciliation',group:'Planning',confidence:'Formula',description:'Paste a game stat breakdown to reconstruct its flat and grouped multiplicative contributions.',limits:'Supports one stat at a time with flat additions and multiplicative rows. Group counts are labels, not additional factors. Rounded inputs cannot reproduce exact internal values.',fields:[{...f('extract','Game stat extract','Titan Damage: 90\nBase: 4\n\nMultiplicative Multipliers\n2x Shard: Titan Shard XV: x22.5\nTotal Multiplicative Bonus: 22.5\nStat Total: 90'),multiline:true}]},
 {id:'synth',name:'Synth production',group:'Synth',confidence:'Formula',description:'Calculate direct production, material demand and fully supplied slot ETA.',limits:'Constant speed, no mastery changes, fresh slots and fully supplied ingredients. Import a recipe to use its saved current cost; base output is assumed 1 for T18–20.',fields:[f('speed','Synth Speed','3.29e160'),f('time','Time requirement per craft','1e161'),f('output','Output per craft','1'),f('slots','Active slots','4'),f('quantity','Target inventory','100'),f('stock','Current inventory','0'),f('primary','Primary units per craft','5000'),f('secondary','Secondary units per craft','5000')]},
 {id:'chain',name:'Material dependency planner',group:'Synth',confidence:'Experimental work estimate',description:'Plan multiple material demands against shared inventory and the current saved recipe graph.',limits:'Decode a save first. Fixed current recipe costs and output, with no future mastery, unlocking, reservation or slot scheduling. Locked recipes block the plan. Targets are quantities to consume, not inventory destinations.',fields:[f('speed','Synth Speed','3.29e160'),f('slots','Active slots','4'),{...f('targets','Material demands (recipe ID: quantity)','GrowthPlatingT20: 6\nMachGearT20: 6'),multiline:true}]},
 {id:'mastery',name:'Recipe mastery',group:'Synth',confidence:'Corroborated model',description:'Compare a quantity target with pre-mastering a final ingredient recipe. Accounts for XP, time, material and output milestones.',limits:'Only T19 Veil Refractor / Gravity Plate profile. Ideal total slot-work divided by slots; does not schedule prerequisites, reservations, partial crafts or infinity events.',fields:[f('mode','Goal type','quantity',['quantity','mastery']),f('level','Starting mastery','38'),f('xp','Starting XP','29'),f('target','Target mastery (mastery mode)','80'),f('quantity','Target inventory (quantity mode)','500000'),f('stock','Starting inventory','13600'),f('time','Level 0 time cost','8e159'),f('speed','Synth Speed','3.29e160'),f('slots','Active slots','4')]},
 {id:'modules',name:'Titan modules',group:'Synth',confidence:'Mixed evidence',description:'Calculate within-tier material requirements and supported module effects. At the cap, show next-tier entry quantities.',limits:'No Smart Craft queue simulation or automatic tier crossing. T3 within-tier and some late-module effects are extrapolated. Effect requires an equipped module; unmapped effects remain unknown.',fields:[f('module','Module','speeder',['speeder','damage','shield','compute','overdrive','parts','fixture','research','adaptation','mastery','examiner']),f('tier','Current tier','2'),f('level','Current level','8'),f('count','Levels to purchase within tier','2')]},
 {id:'fixture',name:'Titan fixtures',group:'Synth',confidence:'Corroborated formula',description:'Row 4 fixture progress requirement, constant-rate ETA and projected stat gain.',limits:'Enter effective creation work per second. Progress applies only to the currently selected fixture. No auto-cheapest scheduler.',fields:[f('level','Current level','25'),f('target','Target level','30'),f('progress','Stored progress','0'),f('rate','Effective creation work / second','1e43'),f('factor','Effect per level','1.2',['1.2','1.05','1.3'])]},
 {id:'compute',name:'Strata node',group:'Compute',confidence:'Experimental ETA',description:'BKazooie cost formula, both complexity variants, seventh-power penalty and growing-expertise ETA.',limits:'Cost weight is independent of visual column. Complexity offset unresolved; ETA holds gain/tick constant, clamps penalty at 1, and does not simulate automatic node order or overflow.',fields:[f('strata','Strata (1–10)','5'),f('iteration','Iteration (one-based)','4'),f('row','Row','2'),f('weight','Internal cost weight','3'),f('offset','Complexity variant','discord',['discord','clamp']),f('expertise','Accumulated Expertise','17400'),f('gain','Expertise gained / tick','120.64'),f('throughput','Raw throughput / tick','7.057876e11'),f('tick','Seconds / tick','9'),f('level','Node level','0'),f('progress','Stored node progress','1.19e9')]},
 {id:'growth',name:'Strata growth',group:'Compute',confidence:'Corroborated formula',description:'Earned growth effects, remaining bar completions and cap projection.',limits:'Cap, bar duration and reward are explicit inputs; the cap progression curve and automatic track switching are not assumed.',fields:[f('level','Stored fractional level','5656.9694'),f('cap','Current level cap','15360'),f('coefficient','Stat per level','0.00125',['0.00125','0.0000625','0.0005']),f('award','Levels per completed bar','4.9386048965'),f('bar','Seconds per bar','9')]},
 {id:'reactor',name:'Powercells',group:'Reactor',confidence:'Mixed evidence',description:'Calculate retained loops, newly completed loops and effective per-node bonuses using charge speed and cell order.',limits:'Titan thresholds corroborated for all four cell counts; Capital generalized. Titan loop 100 is only a computational guard, not a game cap. Duplicate target effects are listed separately.',fields:[f('ship','Ship class','Titan',['Titan','Capital']),f('baseline','Retained completed loops','15'),f('charge','Overdrive Charge Speed','1.73e38'),f('order','Cell order (comma-separated)','1,2,3,4')]},
 {id:'veil',name:'Veil & Alignment',group:'Veil / V Device',confidence:'Corroborated formula',description:'Project all eight depth bonuses and regional Alignment production, fragment gain and enemy reduction.',limits:'Enter achieved depths independently of historical sector/merged boundary. Uses equal normal/shifted sector scaling input. Enemy reduction is an upper bound; zero handling is a neutral convention.',fields:[f('antumbra','Antumbra achieved depth','20'),f('penumbra','Penumbra achieved depth','20'),f('umbra','Umbra achieved depth','20'),f('sector','Current farming sector','170'),f('surface','Current-run highest Surface sector','170'),f('factor','Sector gain scaling','4'),f('multiplier','Global Alignment Gain multiplier','58.6'),f('alignment','Regional Alignment balance','1.43e26')]},
 {id:'shards',name:'Shard Dissonance',group:'Veil / V Device',confidence:'Experimental rate',description:'Titan XV and Mastery XV effects, White bonus and fixed-distance acquisition ETA.',limits:'Linear distance interpolation and shared base rate remain candidates. Mastery XV cap is projected. Assumes eligible region and ongoing Colossal kills; not an actual combat simulation.',fields:[f('shard','Shard','Mastery XV',['Mastery XV','Titan XV']),f('slot','Equipped slot','White',['White','Orange','Pink','Blue','Unequipped']),f('dissonance','Accumulated Dissonance','114.72'),f('sector','Current sector','170'),f('reference','Shard reference sector','170'),f('fraction','Fraction through sector (0–1)','0.786325'),f('rate','Candidate base acquisition / sec','0.01619')]},
 {id:'crew',name:'Crew rank allocation',group:'Crew / Research',confidence:'Corroborated formula',description:'Evaluate additive rank scaling with the correct scope and potency.',limits:'Use a verified coefficient for the specific skill. Discipline Potency and Alien Potency are separate. Does not allocate actual ranks or predict adaptation purchases.',fields:[f('coefficient','Inherent coefficient','0.002'),f('scope','Individual or summed skill level','364'),f('potency','Applicable effective potency','1.5274875'),f('ranks','Allocated ranks','4')]},
 {id:'research',name:'Research goals',group:'Crew / Research',confidence:'Scenario',description:'Compare constant research rates and repeated multiplier effects.',limits:'Supply effective Applied, Fundamental or Specimen rate separately; no assumed research tree, sharing rules or specimen consumption.',fields:[f('cost','Research work requirement','1e118'),f('progress','Current progress','0'),f('rate','Effective research work / sec','1e114'),f('factor','Focused / current rate','2'),f('count','Completed equivalent upgrades','31'),f('per','Effect per upgrade','1.25')]}
]
const defaults = () => Object.fromEntries(panels.map(p => [p.id, Object.fromEntries(p.fields.map(field => [field.key,field.initial]))]))
const object = (value: unknown): Record<string, unknown> => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string,unknown> : {}
const numeric = (value: unknown): string | undefined => value != null && Number.isFinite(Number(value)) ? String(value) : undefined
const fmt = (value: number | string, unit: string) => {
 if(typeof value === 'string') return value
 if(!Number.isFinite(value)) return value === Infinity ? 'Unbounded / unavailable' : 'Outside numeric range'
 if(unit === 's') { if(value < 60) return value.toFixed(2)+' s'; const seconds=Math.floor(value);return seconds >= 86400 ? Math.floor(seconds/86400)+'d '+Math.floor(seconds%86400/3600)+'h '+Math.floor(seconds%3600/60)+'m' : Math.floor(seconds/3600)+'h '+Math.floor(seconds%3600/60)+'m '+seconds%60+'s' }
 const v = value!==0&&(Math.abs(value)>=1e6||Math.abs(value)<.001)?value.toExponential(5):value.toLocaleString('en-US',{maximumFractionDigits:6})
 return unit==='×'?'×'+v:v+unit
}
const inputClass='w-full rounded-md border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/60'
const cardClass='rounded-xl border border-slate-800 bg-[#111827] p-4'
const groups=Array.from(new Set(panels.map(p=>p.group)))
const fixtureKeys=['FixtureTitanDamage1','FixtureTitanDefense1','FixtureTitanSynthSpeed1','FixtureTitanOverdrive1','FixtureStrataExpertise','FixtureSpecimenGain','FixtureAdaptationSpeed']
const moduleKeys: Record<string,string>={speeder:'SynthSpeeder',damage:'TitanDamageAmplifier',shield:'TitanShieldAmplifier',compute:'ComputeThroughputter',overdrive:'OverdriveBooster',parts:'PartsRefiner',fixture:'FixtureFixer',research:'ResearchAssistor',adaptation:'AdaptationEngine',mastery:'MasteryImbuer',examiner:'SpecimenExaminer'}
export default function CalculatorLab({initial='focus'}:{initial?:string}) {
 const [selected,setSelected]=useState(initial)
 const [values,setValues]=useState<Record<string,Values>>(defaults)
 const [saveText,setSaveText]=useState('')
 const [save,setSave]=useState<USIDecodedSave|null>(null)
 const [status,setStatus]=useState('')
 const [busy,setBusy]=useState(false)
 const [recipe,setRecipe]=useState('VeilRefractorT19')
 const [fixture,setFixture]=useState('FixtureTitanSynthSpeed1')
 const panel=panels.find(p=>p.id===selected)??panels[0]
 const current=values[panel.id]
 const change=(key:string,value:string)=>setValues(old=>({...old,[panel.id]:{...old[panel.id],[key]:value,...(panel.id==='reactor'&&key==='ship'?{order:value==='Titan'?'1,2,3,4':'1,2,3',baseline:'0'}:{})}}))
 const patch=(id:string,fields:Record<string,string|undefined>)=>setValues(old=>{const next={...old[id]};for(const [key,value] of Object.entries(fields))if(value!==undefined)next[key]=value;return {...old,[id]:next}})
 const recipes=object(save?.data.Recipes?.recipes_load)
 const stocks=object(save?.data.PlayerInfo?.resources_load)
 const infinite=Array.isArray(save?.data.PlayerInfo?.infinite_resources)?save.data.PlayerInfo.infinite_resources:[]
 let results:Result[]=[];let error=''
 try {results=calculate(panel.id,panel.id==='chain'?{...current,recipes,stocks,infinite}:current) as Result[]} catch(e){error=e instanceof Error?e.message:String(e)}
 let compare:Result[]=[]
 if(panel.id==='mastery'&&!error)try{compare=calculate('mastery',{...current,mode:current.mode==='quantity'?'mastery':'quantity'}) as Result[]}catch{compare=[]}
 async function load() {
  setBusy(true);setStatus('');setSave(null)
  try{const decoded=await decodeUSISave(saveText);setSave(decoded);setSaveText('');setStatus('Decoded locally. Select a recipe or use the saved fields for the current calculator. No database writes.')}
  catch(e){setStatus(e instanceof Error?e.message:String(e))}
  finally{setBusy(false)}
 }
 function useSaved() {
  if(!save)return
  const d=save.data
  if(panel.id==='synth'||panel.id==='mastery'){
   const r=object(recipes[recipe]);if(!Object.keys(r).length){setStatus('Recipe not found');return}
   if(panel.id==='mastery'&&!['VeilRefractorT19','GravityPlateT19'].includes(recipe)){setStatus('Mastery model supports only the two T19 final ingredients');return}
   const costs=Array.isArray(r.cost)?r.cost.map(object):[]
   const items=costs.filter(c=>c.resource!=='Time')
   const slots=[1,2,3,4].filter(i=>d['Synth'+i]?.on===true&&d['Synth'+i]?.locked!==true).length
   patch(panel.id,panel.id==='mastery'?{level:numeric(r.level),xp:numeric(r.num_crafted_this_level),stock:numeric(stocks[recipe]),slots:slots?String(slots):undefined}:{time:numeric(costs.find(c=>c.resource==='Time')?.amount),primary:numeric(items[0]?.amount)??'0',secondary:numeric(items[1]?.amount)??'0',output:String(1+Number(r.result_amount??0)),stock:numeric(stocks[recipe]),slots:slots?String(slots):undefined})
   setStatus('Saved recipe fields applied. Speed and target remain manual. '+(r.locked?'Recipe is locked. ':'')+(infinite.includes(recipe)?'Recipe is infinite; production is only needed for mastery.':''))
   return
  }
  if(panel.id==='fixture'){const r=d[fixture];if(!r){setStatus('Fixture not found');return}const level=numeric(r.amount_purchased);patch('fixture',{level,target:level?String(Math.min(50,Number(level)+5)):undefined,progress:numeric(r.progress),factor:fixture==='FixtureStrataExpertise'?'1.05':fixture==='FixtureAdaptationSpeed'?'1.3':'1.2'})}
  else if(panel.id==='modules'){const m=object(object(d.Modules?.modules_load)[moduleKeys[current.module]]);if(!Object.keys(m).length||m.removed||m.locked){setStatus('Module unavailable in save');return}patch('modules',{tier:numeric(m.tier),level:numeric(m.level),count:m.level!=null?String(Math.min(2,Math.max(0,10-Number(m.level)))):undefined})}
  else if(panel.id==='reactor'){const ship=current.ship==='Titan'?'3':'2';const r=d.ReactorController;const order=object(r?.powercells_save_order)[ship];patch('reactor',{baseline:numeric(object(r?.max_loops_achieved)[ship]),order:Array.isArray(order)?order.map(x=>String(x).match(/\d+$/)?.[0]).join(','):undefined})}
  else if(panel.id==='veil'){const r=d.VeilController;const a=r?.alignment,h=r?.highest_sector_this_reinforce;patch('veil',{sector:numeric(d.BattleArea?.sector_number),surface:Array.isArray(h)?numeric(h[0]):undefined,alignment:Array.isArray(a)?numeric(a[1]):undefined});setStatus('Sector and Antumbra alignment applied; achieved depths and global multiplier remain manual.');return}
  else if(panel.id==='growth'){const key=current.coefficient==='0.0005'?'SGOverdrive':current.coefficient==='0.0000625'?'SGWarpDischarge':'SGSynthSpeed';patch('growth',{level:numeric(object(object(d.TitanComputeController?.strata_growths)[key]).level)})}
  else if(panel.id==='compute'){const list=['one','two','three','four','five','six','seven','eight','nine','ten'];const data=object(d.TitanComputeController?.strata_data);const index=list.findIndex(key=>{const r=object(data[key]);return Object.keys(r).length&&!r.completed_this_time});if(index<0){setStatus('No active Strata identified');return}const r=object(data[list[index]]);patch('compute',{strata:String(index+1),iteration:String(Number(r.iterations)+1),expertise:numeric(r.expertise)});setStatus('Active Strata, iteration and Expertise applied. Row, cost weight, node progress and rates remain manual.');return}
  else {setStatus('This calculator uses manually supplied values or a live stat extract.');return}
  setStatus('Mapped saved fields applied. Unmapped rates and assumptions remain manual.')
 }
 return <div className="mx-auto max-w-[1500px] space-y-5">
  <header className="rounded-2xl border border-cyan-900/60 bg-gradient-to-br from-[#102a3a] to-[#111827] p-5 sm:p-7">
   <p className="text-xs font-semibold uppercase tracking-[.2em] text-cyan-300">Experimental branch · local only</p>
   <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Titan Calculator Lab</h1>
   <p className="mt-2 max-w-3xl text-sm text-slate-300">Explore progression, compare focus changes and test documented mechanics. Existing Core, Crew and Warp tools remain in the main workspace. This lab never persists simulation changes.</p>
   <div className="mt-4 flex flex-wrap gap-2 text-xs"><span className="rounded-md bg-cyan-950 px-3 py-2 text-cyan-200">{panels.length} interactive calculators</span><span className="rounded-md bg-slate-800 px-3 py-2">No cloud writes</span><a href={import.meta.env.BASE_URL} className="rounded-md border border-slate-700 px-3 py-2 hover:bg-slate-800">Return to existing app</a></div>
  </header>
  <details className={cardClass}>
   <summary className="cursor-pointer font-semibold text-slate-100">Local game save · {save ? save.version+' / '+save.recordCount+' records' : 'optional'}</summary>
   <p className="my-2 text-sm text-slate-400">Paste an export to reuse mapped fields without signing in. Unmapped values remain manual; no raw export is sent to Supabase.</p>
   <textarea className={inputClass+' min-h-20'} value={saveText} onChange={e=>setSaveText(e.target.value)} placeholder="Paste exported save" aria-label="Game save export"/>
   <div className="mt-2 flex flex-wrap gap-2"><button type="button" className="rounded bg-cyan-700 px-3 py-2 text-sm text-white disabled:opacity-40" disabled={busy||!saveText.trim()} onClick={()=>void load()}>{busy?'Decoding…':'Decode locally'}</button><button type="button" className="rounded border border-slate-700 px-3 py-2 text-sm" onClick={()=>{setSave(null);setSaveText('');setStatus('Save cleared; existing scenario inputs retained.')}}>Clear save</button></div>
  </details>
  {status&&<p role="status" className="rounded-md border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-cyan-200">{status}</p>}
  <div className="grid gap-4 xl:grid-cols-[220px_minmax(0,1fr)]">
   <nav aria-label="Calculators" className={cardClass+' space-y-4 self-start'}>
    <button type="button" className={'w-full rounded-md px-3 py-2 text-left text-sm '+(selected==='bonus-resolver'?'bg-cyan-400/10 text-cyan-200':'text-slate-300 hover:bg-slate-800')} onClick={()=>setSelected('bonus-resolver')}>Bonus resolver</button>
    {groups.map(group=><div key={group}><p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{group}</p><div className="grid grid-cols-2 gap-1 xl:grid-cols-1">{panels.filter(p=>p.group===group).map(p=><button type="button" key={p.id} aria-current={selected===p.id?'page':undefined} onClick={()=>{setSelected(p.id);setStatus('')}} className={'rounded-md px-3 py-2 text-left text-sm '+(selected===p.id?'bg-cyan-400/10 text-cyan-200':'text-slate-300 hover:bg-slate-800')}>{p.name}</button>)}</div></div>)}
   </nav>
   <main className="min-w-0 space-y-4">
    {selected==='bonus-resolver'?<BonusResolverPanel save={save}/>:<>
    <div className={cardClass}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-semibold text-white">{panel.name}</h2><span className="rounded bg-slate-800 px-2 py-1 text-xs text-slate-300">{panel.confidence}</span></div><p className="mt-2 text-sm text-slate-300">{panel.description}</p><p className="mt-2 text-xs leading-relaxed text-amber-200/90">{panel.limits}</p></div>
    <div className="grid gap-4 2xl:grid-cols-2">
     <section className={cardClass+' min-w-0 space-y-4'}>
      <div className="flex items-center justify-between gap-2"><h3 className="font-semibold text-white">Scenario inputs</h3><button type="button" className="text-xs text-cyan-300 hover:underline" onClick={()=>setValues(old=>({...old,[panel.id]:defaults()[panel.id]}))}>Reset example</button></div>
      {save&&<div className="space-y-2 rounded-md border border-cyan-900 p-3">
       {(panel.id==='synth'||panel.id==='mastery')&&<select aria-label="Saved recipe" className={inputClass} value={recipe} onChange={e=>setRecipe(e.target.value)}>{Object.keys(recipes).filter(k=>panel.id==='mastery'?['VeilRefractorT19','GravityPlateT19'].includes(k):/T(18|19|20)$/.test(k)).sort().map(k=><option key={k}>{k}</option>)}</select>}
       {panel.id==='fixture'&&<select aria-label="Saved fixture" className={inputClass} value={fixture} onChange={e=>setFixture(e.target.value)}>{fixtureKeys.map(k=><option key={k}>{k}</option>)}</select>}
       <button type="button" className="rounded bg-cyan-950 px-3 py-2 text-sm text-cyan-200" onClick={useSaved}>Use mapped saved fields</button>
      </div>}
      <div className="grid gap-3 sm:grid-cols-2">{panel.fields.map(field=><label key={field.key} className={'min-w-0 space-y-1 '+(field.multiline?'sm:col-span-2':'')}><span className="block text-xs text-slate-400">{field.label}</span>{field.choices?<select className={inputClass} value={current[field.key]} onChange={e=>change(field.key,e.target.value)}>{field.choices.map(c=><option key={c}>{c}</option>)}</select>:field.multiline?<textarea className={inputClass+' min-h-64 font-mono'} value={current[field.key]} onChange={e=>change(field.key,e.target.value)}/>:<input className={inputClass+' font-mono'} value={current[field.key]} onChange={e=>change(field.key,e.target.value)} autoComplete="off"/>}</label>)}</div>
     </section>
     <section className={cardClass+' min-w-0'} aria-live="polite"><h3 className="mb-3 font-semibold text-white">Projected results</h3>{error?<p className="text-sm text-rose-300">{error}</p>:<div className="divide-y divide-slate-800">{results.map((r,i)=><div key={r.label+i} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2.5"><span className="text-sm text-slate-400">{r.label}</span><strong className="break-all font-mono text-sm text-cyan-200">{fmt(r.value,r.unit)}</strong></div>)}</div>}</section>
    </div>
    {compare.length>0&&<section className={cardClass}><h3 className="font-semibold">Comparison: {current.mode==='quantity'?'pre-master first':'produce only to demand'}</h3><p className="mb-3 text-xs text-slate-400">Independent alternative from the same initial state, excluding upstream work.</p><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{compare.filter(r=>['Final mastery','Crafts','Produced units','Surplus over requested quantity','Ideal slot-work ETA','Primary inputs'].includes(r.label)).map(r=><div key={r.label} className="rounded-lg border border-slate-800 p-3"><div className="text-xs text-slate-400">{r.label}</div><div className="mt-1 break-all font-mono text-lg text-cyan-200">{fmt(r.value,r.unit)}</div></div>)}</div></section>}
    </>}
   </main>
  </div>
  <footer className="text-xs leading-relaxed text-slate-500">Prototype based on project game documentation. Editable example inputs are not authoritative reference data. Supabase remains the source of record; this experiment does not create a competing persistence layer.</footer>
 </div>
}
