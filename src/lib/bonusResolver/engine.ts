import Decimal from 'decimal.js'

// Keep precision local to this engine. Never change Decimal's global settings.
const D = Decimal.clone({ precision: 80 })
export type StateRecord = Record<string, unknown>
export type Scenario = Record<string, StateRecord>
export type Source = { source_code:string; game_save_key:string|null; activation_rule_key:string|null; state_mode:string; display_name:string }
export type Effect = { effect_code:string; source_code:string; stat_code:string; operation:string; stage_order:number|null; formula_key:string|null; formula_parameters:StateRecord; condition_rule_key:string|null; verification_status:string }
export type Stat = { stat_code:string; display_name:string; base_value_text:string|null; base_formula_key:string|null; aggregation_profile_code:string|null }
export type Registry = { sources:Source[]; effects:Effect[]; stats:Stat[] }
export type EffectResult = { effect:Effect; status:'resolved'|'inactive'|'excluded'|'unresolved'; value?:string; reason?:string; candidate?:boolean }
export type Resolution = { statCode:string; base:string|null; flat:string; additive:string; product:string; knownSubtotal:string|null; rows:EffectResult[]; issues:string[]; complete:boolean }

export function record(v:unknown):StateRecord {
 return v!==null && typeof v==='object' && !Array.isArray(v) ? v as StateRecord : {}
}
export function at(v:unknown,path:string):unknown {
 return path.split('.').reduce<unknown>((x,key)=>x!==null&&typeof x==='object'&&Object.hasOwn(x,key)?(x as StateRecord)[key]:undefined,v)
}
function dec(v:unknown,label:string):Decimal {
 // Numeric game inputs must be supplied as strings for arbitrary-precision values.
 if(!Decimal.isDecimal(v)&&typeof v!=='string'&&typeof v!=='number'&&typeof v!=='bigint')throw Error('Missing '+label)
 if(typeof v==='number'&&(!Number.isFinite(v)||(Number.isInteger(v)&&!Number.isSafeInteger(v))))throw Error('Unsafe numeric '+label+'; use a decimal string')
 if(typeof v==='string'&&!v.trim())throw Error('Missing '+label)
 const n=new D(String(v));if(!n.isFinite())throw Error('Non-finite '+label);return n
}
function level(v:unknown,label:string,max?:unknown,integer=false):Decimal {
 const x=dec(v,label);if(x.lt(0)||(integer&&!x.isInteger())||(max!==undefined&&x.gt(dec(max,'maximum '+label))))throw Error('Out-of-range '+label);return x
}
const neutral=(op:string)=>op==='multiply'?'1':'0'
const bool=(s:StateRecord,k:string)=>{if(typeof s[k]!=='boolean')throw Error('Missing explicit '+k+' state');return s[k]===true}
function condition(rule:string|null,s:StateRecord,p:StateRecord):boolean {
 if(!rule||rule==='growth_earned_bonus_always_applies')return true
 if(rule==='synth_module_active_and_equipped'||rule==='crew_member_active')return bool(s,'active')
 if(rule==='shard_equipped')return bool(s,'equipped')
 if(rule==='titan_core_utility_installed'||rule.startsWith('titan_core_utility_installed_and_milestone_')){
  if(!bool(s,'installed'))return false
  if(rule==='titan_core_utility_installed')return true
  // Milestone ownership and selected choice are handled by the formula evaluator.
  return true
 }
 if(rule==='unresolved_milestone_choice_not_evaluable'){
  // A known below-threshold level is enough to exclude a not-yet-reached milestone.
  if(p.minimum_level!==undefined && level(s.amount_purchased,'amount_purchased').lt(dec(p.minimum_level,'minimum level')))return false
  throw Error('Milestone choice identity unresolved')
 }
 throw Error('Unsupported activation: '+rule)
}
function evalFormula(e:Effect,s:StateRecord):{value:Decimal;inactive?:boolean;candidate?:boolean}{
 const p=e.formula_parameters??{}
 const lv=()=>level(p.static_level??at(s,String(p.level_field??p.level_property??'amount_purchased')),'level',p.max_level??p.max_tier)
 const d=(v:unknown,l:string)=>dec(v,l)
 if(p.titan_static_value!==undefined)return {value:d(p.titan_static_value,'Titan static value')}
 switch(e.formula_key){
 case 'fixed_multiplier':return {value:d(p.value,'value')}
 case 'power_from_level':return {value:d(p.base??p.factor_per_level,'factor').pow(lv())}
 case 'flat_per_purchased_level':return {value:d(p.per_level,'per level').mul(lv())}
 case 'one_plus_rate_times_level':return {value:new D(1).plus(d(p.per_level,'per level').mul(lv()))}
 case 'one_plus_base_growth_times_level':return {value:new D(1).plus(d(p.base_growth,'base growth').mul(lv()))}
 case 'fixed_multiplier_on_milestone':
 case 'fixed_multiplier_on_milestone_choice':{
   if(lv().lt(d(p.minimum_level,'minimum level')))return {value:new D(neutral(e.operation)),inactive:true}
   if(e.formula_key.endsWith('_choice')){
    if(typeof p.selected_node_id!=='string'||typeof p.selected_node_field!=='string')throw Error('Unmapped milestone choice')
    const selected=at(s,p.selected_node_field)
    if(typeof selected!=='string')throw Error('Missing milestone selection')
    if(selected!==p.selected_node_id)return {value:new D(neutral(e.operation)),inactive:true}
   }
   return {value:d(p.multiplier,'milestone effect')}
 }
 case 'milestone_count_power':{
   if(!Array.isArray(p.thresholds))throw Error('Missing mastery thresholds')
   const l=lv();const count=p.thresholds.filter(t=>l.gte(d(t,'threshold'))).length
   return {value:d(p.base,'milestone multiplier').pow(count)}
 }
 case 'crew_rank_linear':{
   const ranks=level(s.ranks,'rank points',p.max_rank_points,true)
   if(p.coefficient===undefined||p.max_rank_points===undefined)throw Error('Owning Crew rank reference missing')
   if(ranks.isZero())return {value:new D(1),inactive:true}
   const scope=level(s.scope_level,'scope level')
   const potency=d(s.potency,'effective potency')
   if(potency.lt(0))throw Error('Negative potency')
   return {value:new D(1).plus(ranks.mul(d(p.coefficient,'coefficient')).mul(scope).mul(potency))}
 }
 case 'full_resonance_slot':{
   let matches=false
   if(typeof p.slot==='string'){
    if(typeof s.slot!=='string')throw Error('Missing shard slot')
    matches=s.slot===p.slot
   }else if(typeof p.link==='string'){
    if(!Array.isArray(s.links))throw Error('Missing active shard link list')
    matches=s.links.includes(p.link)
   }else throw Error('Missing resonance activation definition')
   if(!matches)return {value:new D(neutral(e.operation)),inactive:true}
   const resonance=level(s.resonance,'resonance')
   if(resonance.lt(d(p.resonance_cap,'resonance cap')))throw Error('Partial resonance effect not yet mapped')
   return {value:d(p.value,'full resonance effect')}
 }
 case 'tier_linear_multiplier':{
   const l=level(at(s,String(p.level_field??'level')),'module level',10,true)
   if(l.isZero())return {value:new D(1),inactive:true}
   const t=level(at(s,String(p.tier_field??'tier')),'tier',100,true).toString()
   const row=record(record(p.tiers)[t])
   if(!Object.keys(row).length)throw Error('Unsupported module tier '+t)
   if(l.gt(d(row.max_level,'tier max')))throw Error('Module level exceeds tier cap')
   return {value:d(row.intercept,'intercept').plus(d(row.per_level,'per level').mul(l)),candidate:row.status!=='verified'}
 }
 case 'positive_dissonance_linear':{
   const l=level(at(s,String(p.level_field??'dissonance')),'Dissonance')
   if(l.isZero())return {value:new D(1),inactive:true}
   return {value:d(p.intercept,'intercept').plus(d(p.per_level,'per level').mul(Decimal.min(l,d(p.cap,'cap'))))}
 }
 case 'strata_node_sum':{
   if(!Array.isArray(p.layouts))throw Error('Missing Strata layout registry')
   const strata=record(s.strata);let total=d(p.base,'base')
   for(const raw of p.layouts){
    const layout=record(raw);const nodes=layout.nodes
    if(!Array.isArray(nodes))throw Error('Invalid layout nodes')
    if(!nodes.length)continue
    const stage=record(strata[String(layout.strata)])
    const max=level(layout.max_iterations,'max iterations',undefined,true)
    const completed=level(stage.iterations,'current-run iterations',max,true)
    const partial=record(stage.levels)
    if(completed.eq(max)&&Object.values(partial).some(v=>level(v,'completed grid level',10,true).gt(0)))throw Error('Completed iteration must not also have partial levels')
    for(const rawNode of nodes){
     const node=record(rawNode);const cap=level(node.max_level,'node cap',undefined,true)
     const current=completed.eq(max)?new D(0):level(partial[String(node.key)]??(stage.levelsComplete===true?'0':undefined),'node '+layout.strata+'/'+node.key,cap,true)
     total=total.plus(d(node.coefficient,'coefficient').mul(completed.mul(cap).plus(current)))
    }
   }
   return {value:total}
 }
 default:throw Error('Unmapped formula '+(e.formula_key??'(none)'))
 }
}
export function evaluateEffect(e:Effect,source:Source|undefined,scenario:Scenario,allowCandidates=false):EffectResult {
 if(e.condition_rule_key==='display_aggregate_only_not_evaluable')return {effect:e,status:'excluded',reason:'Display aggregate, not an independent effect'}
 const fail=(reason:string):EffectResult=>({effect:e,status:'unresolved',reason})
 if(!source)return fail('Missing source definition')
 try{
  const s=source.state_mode==='static'?{}:record(scenario[source.source_code])
  const p=e.formula_parameters??{}
  if(source.state_mode==='static'&&p.titan_static_value===undefined&&p.static_level===undefined&&e.formula_key!=='fixed_multiplier')throw Error('Static Titan-entry value is not registered')
  if(source.state_mode!=='static'&&(p.static_level!==undefined||p.titan_static_value!==undefined))throw Error('Static value on non-static source; check registry')
  if(!condition(source.activation_rule_key,s,e.formula_parameters)||!condition(e.condition_rule_key,s,e.formula_parameters))return {effect:e,status:'inactive',value:neutral(e.operation)}
  if(!['flat_add','additive_multiplier','multiply'].includes(e.operation))throw Error('Unsupported operation '+e.operation)
  if(!['verified','candidate'].includes(e.verification_status))throw Error('Formula not verified or candidate')
  // Tier-specific confidence can be stronger than the broad module row.
  const result=evalFormula(e,s)
  if(result.inactive)return {effect:e,status:'inactive',value:neutral(e.operation)}
  const candidate=result.candidate??(e.verification_status!=='verified')
  if(candidate&&!allowCandidates)throw Error('Candidate formula; enable experimental effects to include')
  if(e.operation==='multiply'&&result.value.lt(0))throw Error('Negative multiplicative factor')
  return {effect:e,status:'resolved',value:result.value.toString(),candidate}
 }catch(err){return fail(err instanceof Error?err.message:String(err))}
}
export function resolveStat(registry:Registry,statCode:string,scenario:Scenario,options:{base?:string;profile?:string;allowCandidates?:boolean;inventoryComplete?:boolean}={}):Resolution{
 const stat=registry.stats.find(x=>x.stat_code===statCode)
 const sourceMap=new Map(registry.sources.map(s=>[s.source_code,s]))
 const effects=registry.effects.filter(e=>e.stat_code===statCode)
 const issues:string[]=[];const rows:EffectResult[]=[];const seen=new Set<string>()
 let flat=new D(0),additive=new D(0),product=new D(1)
 const profile=options.profile??stat?.aggregation_profile_code??undefined
 const base=options.base??(!stat?.base_formula_key?stat?.base_value_text:undefined)
 let b:Decimal|null=null
 try{b=dec(base,'base stat')}catch(e){issues.push(String(e))}
 if(!stat)issues.push('Stat missing from registry')
 if(!effects.length)issues.push('No effects registered')
 if(profile!=='flat_then_product'&&profile!=='flat_additive_then_product')issues.push('Aggregation profile missing or unsupported')
 if(!options.inventoryComplete)issues.push('Registry inventory not asserted complete; result is a subtotal, not full game stat')
 for(const e of effects){
  if(seen.has(e.effect_code)){issues.push('Duplicate effect '+e.effect_code);continue}seen.add(e.effect_code)
  const r=evaluateEffect(e,sourceMap.get(e.source_code),scenario,options.allowCandidates);rows.push(r)
  if(r.status==='unresolved'){issues.push(e.effect_code+': '+r.reason);continue}
  if(r.candidate)issues.push(e.effect_code+': candidate effect included')
  if(r.status!=='resolved'||r.value===undefined)continue
  if(e.operation==='flat_add')flat=flat.plus(r.value)
  else if(e.operation==='additive_multiplier'){if(profile!=='flat_additive_then_product')issues.push('Additive stage absent: '+e.effect_code);additive=additive.plus(r.value)}
  else if(e.operation==='multiply')product=product.mul(r.value)
 }
 const subtotal=b&&(profile==='flat_then_product'||profile==='flat_additive_then_product')?b.plus(flat).mul(profile==='flat_additive_then_product'?additive.plus(1):1).mul(product):null
 return {statCode,base:b?.toString()??null,flat:flat.toString(),additive:additive.toString(),product:product.toString(),knownSubtotal:subtotal?.toString()??null,rows,issues,complete:issues.length===0}
}

// Compare only effects resolved on BOTH sides. An observed baseline absorbs
// unmapped contributions, but the user must assert that those contributions
// remain unchanged. Flat changes require a separately known full flat subtotal.
export function projectObserved(registry:Registry,statCode:string,before:Scenario,after:Scenario,observed:string,options:{allowCandidates?:boolean;excludedUnchanged:boolean;observedFlatSubtotal?:string;observedAdditiveSubtotal?:string;profile?:string}){
 const stat=registry.stats.find(s=>s.stat_code===statCode)
 const profile=options.profile??stat?.aggregation_profile_code??undefined
 const a=resolveStat(registry,statCode,before,{allowCandidates:options.allowCandidates,profile})
 const b=resolveStat(registry,statCode,after,{allowCandidates:options.allowCandidates,profile})
 const result={value:null as string|null,ratio:null as string|null,issues:[] as string[],included:[] as string[],excluded:[] as string[]}
 if(!options.excludedUnchanged){result.issues.push('Confirm excluded and unregistered contributions are unchanged');return result}
 if(!stat){result.issues.push('Unknown stat');return result}
 if(profile!=='flat_then_product'&&profile!=='flat_additive_then_product'){result.issues.push('Explicit aggregation profile required');return result}
 let mult=new D(1),flatDelta=new D(0),addDelta=new D(0)
 const index=new Map(a.rows.map(r=>[r.effect.effect_code,r]))
 for(const r of b.rows){
  if(r.status==='excluded')continue
  const old=index.get(r.effect.effect_code)
  if(!old||old.value===undefined||r.value===undefined||old.status==='unresolved'||r.status==='unresolved'){
   // Do not silently hold an unresolved effect constant if its source state changed.
   if(JSON.stringify(before[r.effect.source_code]??null)!==JSON.stringify(after[r.effect.source_code]??null)){result.issues.push('Changed source has unresolved effect '+r.effect.effect_code);return result}
   result.excluded.push(r.effect.effect_code);continue
  }
  if(old.candidate||r.candidate)result.issues.push('Candidate effect: '+r.effect.effect_code)
  const x=new D(old.value),y=new D(r.value)
  if(r.effect.operation==='multiply'){if(x.isZero()){if(!y.isZero()){result.issues.push('Cannot ratio from zero '+r.effect.effect_code);return result}}else mult=mult.mul(y.div(x))}
  else if(r.effect.operation==='flat_add')flatDelta=flatDelta.plus(y.minus(x))
  else if(r.effect.operation==='additive_multiplier')addDelta=addDelta.plus(y.minus(x))
  result.included.push(r.effect.effect_code)
 }
 if(!flatDelta.isZero()){
  if(options.observedFlatSubtotal===undefined){result.issues.push('Changing flat bonuses requires the full observed base + flat subtotal');return result}
  const x=dec(options.observedFlatSubtotal,'observed flat subtotal');if(x.isZero()){result.issues.push('Zero observed flat subtotal');return result}mult=mult.mul(x.plus(flatDelta).div(x))
 }
 if(!addDelta.isZero()){
  if(profile!=='flat_additive_then_product'||options.observedAdditiveSubtotal===undefined){result.issues.push('Changing additive stage requires full observed additive multiplier subtotal');return result}
  const x=dec(options.observedAdditiveSubtotal,'observed additive subtotal');if(x.isZero()){result.issues.push('Zero additive subtotal');return result}mult=mult.mul(x.plus(addDelta).div(x))
 }
 result.ratio=mult.toString();result.value=dec(observed,'observed total').mul(mult).toString()
 result.issues.push('Conditional projection: unregistered and excluded contributions held constant; no automatic dependency propagation')
 return result
}

// Exact registry save paths are read locally. Derived states and activation
// deliberately require explicit adapters/confirmation rather than guessing.
export function importDirectState(registry:Registry,save:StateRecord):Scenario{
 const scenario:Scenario={}
 for(const source of registry.sources){
  if(source.state_mode==='static'||!source.game_save_key||source.source_code==='compute.strata_nodes'||source.source_code.startsWith('void_device.'))continue
  const raw=at(save,source.game_save_key)
  if(raw===undefined||raw===null||typeof raw!=='object'||Array.isArray(raw))continue
  const s={...record(raw)}
  // Source records can carry enormous lossless JSON values. Convert them
  // to strings before normal JSON serialization in the UI.
  const stringify=(v:unknown):unknown=>{
   if(v===null||typeof v!=='object')return v
   if(Array.isArray(v))return v.map(stringify)
   const o=record(v)
   if(o.isLosslessNumber===true&&typeof o.value==='string')return o.value
   return Object.fromEntries(Object.entries(o).map(([k,x])=>[k,stringify(x)]))
  }
  // Do not trust a saved flag to prove effective equipment activation.
  delete s.active;delete s.installed;delete s.equipped
  scenario[source.source_code]=record(stringify(s))
 }
 return scenario
}
