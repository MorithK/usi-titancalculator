import { useState } from 'react'
import Decimal from 'decimal.js'
import { importDirectState, projectObserved, record, resolveStat } from '@/lib/bonusResolver/engine'
import type { Registry, Scenario } from '@/lib/bonusResolver/engine'
import { loadBonusRegistry } from '@/lib/bonusResolver/registry'
import type { USIDecodedSave } from '@/lib/saveImport/types'
const field='w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm'
const button='rounded-md border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800 disabled:opacity-40'
const format=(v:string|null|undefined)=>v==null?'—':new Decimal(v).toSignificantDigits(10).toString()
export default function BonusResolverPanel({save}:{save:USIDecodedSave|null}){
 const [registry,setRegistry]=useState<Registry|null>(null)
 const [busy,setBusy]=useState(false)
 const [message,setMessage]=useState('')
 const [stat,setStat]=useState('Synth/synth-speed')
 const [source,setSource]=useState('synth.fixture_speed.row4')
 const [baseline,setBaseline]=useState<Scenario>({})
 const [scenario,setScenario]=useState<Scenario>({})
 const [base,setBase]=useState('')
 const [profile,setProfile]=useState('')
 const [candidates,setCandidates]=useState(false)
 const [observed,setObserved]=useState('')
 const [flat,setFlat]=useState('')
 const [additive,setAdditive]=useState('')
 const [unchanged,setUnchanged]=useState(false)
 const [edit,setEdit]=useState('{"amount_purchased":"25"}')
 const definition=registry?.stats.find(s=>s.stat_code===stat)
 const sources=(registry?.sources??[]).filter(s=>registry?.effects.some(e=>e.stat_code===stat&&e.source_code===s.source_code))
 const selected=sources.find(s=>s.source_code===source)
 const targetProfile=profile||definition?.aggregation_profile_code||undefined
 const targetBase=base||undefined
 const options={base:targetBase,profile:targetProfile,allowCandidates:candidates}
 const result=registry?resolveStat(registry,stat,scenario,options):null
 let projected:ReturnType<typeof projectObserved>|null=null
 let projectionError=''
 if(registry&&observed.trim())try{projected=projectObserved(registry,stat,baseline,scenario,observed,{profile:targetProfile,allowCandidates:candidates,excludedUnchanged:unchanged,observedFlatSubtotal:flat||undefined,observedAdditiveSubtotal:additive||undefined})}catch(e){projectionError=String(e)}
 async function load(){
  setBusy(true);setMessage('')
  try{const next=await loadBonusRegistry();setRegistry(next);setMessage('Live reference registry loaded. No player data written.')}
  catch(e){setMessage('Registry read failed: '+String(e))}
  finally{setBusy(false)}
 }
 function importSave(){
  if(!registry||!save)return
  const imported=importDirectState(registry,save.data)
  setBaseline(imported);setScenario(imported);setUnchanged(false)
  setMessage(Object.keys(imported).length+' direct source records imported locally. Derived levels and equipment activation still require explicit input.')
  setEdit(JSON.stringify(imported[source]??{},null,2))
 }
 function chooseStat(v:string){
  setStat(v);setBase('');setProfile('');setObserved('');setFlat('');setAdditive('');setUnchanged(false)
  const first=registry?.effects.find(e=>e.stat_code===v)
  setSource(first?.source_code??'');setEdit(JSON.stringify(scenario[first?.source_code??'']??{},null,2))
 }
 function apply(which:'baseline'|'scenario'){
  try{
   const v:unknown=JSON.parse(edit)
   if(!v||Array.isArray(v)||typeof v!=='object')throw Error('Expected a JSON object')
   if(!selected)throw Error('Select a source first')
   if(selected.state_mode==='static')throw Error('This is a shared Titan-entry constant; it cannot be changed by a player scenario.')
   const next={...record(v)}
   if(which==='baseline'){setBaseline(old=>({...old,[source]:next}));setScenario(old=>({...old,[source]:next}))}
   else setScenario(old=>({...old,[source]:next}))
   setMessage(which==='baseline'?'Baseline and scenario updated.':'Scenario updated locally.')
   setUnchanged(false)
  }catch(e){setMessage(String(e))}
 }
 return <section className="space-y-4 rounded-xl border border-slate-800 bg-[#111827] p-4">
  <div><h2 className="text-xl font-semibold text-white">Bonus Resolution Engine</h2><p className="mt-1 text-sm text-slate-300">Live Supabase definitions · Decimal arithmetic · local scenario state. Missing effects are never silently treated as neutral. Use a measured baseline to project known changes while explicitly holding other bonuses constant.</p></div>
  <div className="flex flex-wrap gap-2"><button className={button+' bg-cyan-950 text-cyan-200'} disabled={busy} onClick={()=>void load()}>{busy?'Loading…':registry?'Refresh registry':'Load reference registry'}</button><button className={button} disabled={!registry||!save} onClick={importSave}>Import direct fields from local save</button><button className={button} disabled={!registry} onClick={()=>{setScenario(baseline);setEdit(JSON.stringify(baseline[source]??{},null,2));setUnchanged(false)}}>Reset scenario to baseline</button></div>
  {message&&<p role="status" className="rounded border border-slate-700 p-2 text-xs text-cyan-200">{message}</p>}
  {!registry?<p className="text-sm text-slate-400">Uses the existing local Vite Supabase URL and publishable key. No account-specific reads are needed.</p>:<>
   <p className="text-xs text-slate-400">{registry.stats.length} stats · {registry.sources.length} sources · {registry.effects.length} effects</p>
   <div className="grid gap-3 sm:grid-cols-2">
    <label className="space-y-1 text-xs text-slate-400">Target stat<select className={field} value={stat} onChange={e=>chooseStat(e.target.value)}>{registry.stats.map(s=><option key={s.stat_code} value={s.stat_code}>{s.display_name} ({s.stat_code.split('/')[0]})</option>)}</select></label>
    <label className="space-y-1 text-xs text-slate-400">Base (override; blank uses registry)<input className={field} value={base} placeholder={definition?.base_value_text??'Not mapped'} onChange={e=>setBase(e.target.value)}/></label>
    <label className="space-y-1 text-xs text-slate-400">Aggregation profile<select className={field} value={profile} onChange={e=>setProfile(e.target.value)}><option value="">Registry: {definition?.aggregation_profile_code??'not mapped'}</option><option value="flat_then_product">Base + flat, then product</option><option value="flat_additive_then_product">Base + flat, additive stage, then product</option></select></label>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={candidates} onChange={e=>setCandidates(e.target.checked)}/> Include candidate formulas</label>
   </div>
   <div className="grid gap-3 lg:grid-cols-2">
    <div className="space-y-2 rounded-lg border border-slate-800 p-3">
     <h3 className="font-medium">Edit a source</h3><select aria-label="Bonus source" className={field} value={source} onChange={e=>{setSource(e.target.value);setEdit(JSON.stringify(scenario[e.target.value]??{},null,2))}}><option value="">Select source</option>{sources.map(s=><option key={s.source_code} value={s.source_code}>{s.display_name}</option>)}</select>
     {selected&&<><p className="break-all text-xs text-slate-400">{selected.source_code} · {selected.game_save_key??'Derived / manual'}</p><p className="text-xs text-slate-400">{selected.state_mode==='static'?'Fixed Titan-entry baseline (read-only).':'Activation: '+(selected.activation_rule_key??'none registered')+'.'} Enter decimal values as strings. Explicit booleans: active, installed, equipped.</p><textarea aria-label="Source state JSON" className={field+' min-h-28 font-mono'} value={edit} onChange={e=>setEdit(e.target.value)}/><div className="flex flex-wrap gap-2"><button className={button} disabled={selected.state_mode==='static'} onClick={()=>apply('baseline')}>Set baseline</button><button className={button} disabled={selected.state_mode==='static'} onClick={()=>apply('scenario')}>Apply scenario change</button><button className={button} onClick={()=>setEdit(JSON.stringify(baseline[source]??{},null,2))}>View baseline fields</button></div><details><summary className="cursor-pointer text-xs text-slate-400">Registered formula parameters</summary><pre className="max-h-64 overflow-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify(registry.effects.filter(e=>e.source_code===source&&e.stat_code===stat).map(e=>({formula:e.formula_key,parameters:e.formula_parameters,status:e.verification_status})),null,2)}</pre></details></>}
    </div>
    <div className="space-y-2 rounded-lg border border-slate-800 p-3">
     <h3 className="font-medium">Measured-baseline projection</h3>
     <label className="block text-xs text-slate-400">In-game stat before change<input className={field} value={observed} placeholder="3.29e160" onChange={e=>setObserved(e.target.value)}/></label>
     <label className="block text-xs text-slate-400">Observed base + flat subtotal (if changing flat additions)<input className={field} value={flat} placeholder="2.6" onChange={e=>setFlat(e.target.value)}/></label>
     {targetProfile==='flat_additive_then_product'&&<label className="block text-xs text-slate-400">Observed full additive multiplier subtotal<input className={field} value={additive} onChange={e=>setAdditive(e.target.value)}/></label>}
     <label className="flex items-start gap-2 text-xs text-amber-200"><input type="checkbox" checked={unchanged} onChange={e=>setUnchanged(e.target.checked)}/> I assume all excluded/unregistered contributions and base stat remain unchanged.</label>
     {projected&&<><div className="text-2xl font-semibold text-cyan-200">{format(projected.value)}</div><p className="text-sm">Relative gain: {format(projected.ratio)} · {projected.included.length} compared, {projected.excluded.length} excluded</p>{projected.issues.map((v,i)=><p key={i} className="text-xs text-amber-200">{v}</p>)}</>}
     {projectionError&&<p className="text-xs text-rose-300">{projectionError}</p>}
    </div>
   </div>
   {result&&<div className="space-y-3">
    <div className="grid gap-2 sm:grid-cols-3">{[['Known subtotal',format(result.knownSubtotal)],['Flat additions',format(result.flat)],['Multiplicative product',format(result.product)]].map(([name,value])=><div key={name} className="rounded-md border border-slate-800 p-3"><p className="text-xs text-slate-400">{name}</p><strong className="break-all text-lg text-cyan-200">{value}</strong></div>)}</div>
    <p className="text-xs text-amber-200">Partial result · {result.rows.filter(r=>r.status==='resolved').length} resolved · {result.rows.filter(r=>r.status==='inactive').length} inactive · {result.rows.filter(r=>r.status==='unresolved').length} unresolved. Registry completeness has not been established.</p>
    <div className="overflow-auto"><table className="w-full text-left text-xs"><thead><tr className="border-b border-slate-700 text-slate-400"><th className="p-2">Effect</th><th className="p-2">Operation</th><th className="p-2">Result</th><th className="p-2">Diagnostic</th></tr></thead><tbody>{result.rows.map(r=><tr key={r.effect.effect_code} className="border-b border-slate-800"><td className="p-2"><button className="text-left text-cyan-200 hover:underline" onClick={()=>{setSource(r.effect.source_code);setEdit(JSON.stringify(scenario[r.effect.source_code]??{},null,2))}}>{r.effect.effect_code}</button></td><td className="p-2">{r.effect.operation}</td><td className="p-2 font-mono">{format(r.value)}</td><td className="p-2 text-slate-400">{r.status}{r.candidate?' (candidate)':''}{r.reason?' · '+r.reason:''}</td></tr>)}</tbody></table></div>
   </div>}
  </>}
 </section>
}
