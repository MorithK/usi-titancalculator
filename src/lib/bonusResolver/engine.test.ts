import { describe, expect, it } from 'vitest'
import Decimal from 'decimal.js'
import { evaluateEffect, resolveStat, projectObserved, importDirectState } from './engine'
import type { Effect, Source, Registry, Scenario } from './engine'
const source:Source={source_code:'s',game_save_key:'Save.s',display_name:'Test source',state_mode:'simulated',activation_rule_key:null}
const effect=(key:string,params:Record<string,unknown>,extra:Partial<Effect>={}):Effect=>({effect_code:'e',source_code:'s',stat_code:'stat',operation:'multiply',stage_order:null,formula_key:key,formula_parameters:params,condition_rule_key:null,verification_status:'verified',...extra})
const registry=(effects:Effect[]):Registry=>({sources:[source],effects,stats:[{stat_code:'stat',display_name:'Stat',base_value_text:'1',base_formula_key:null,aggregation_profile_code:'flat_then_product'}]})
describe('registry-driven Decimal bonus engine',()=>{
 it('handles numbers beyond native Number and precision loss',()=>{
  const e=effect('power_from_level',{base:'10',level_field:'amount_purchased'})
  expect(evaluateEffect(e,source,{s:{amount_purchased:'400'}}).value).toBe('1e+400')
 })
 it('uses flat stages before product and excludes display aggregates',()=>{
  const r=resolveStat(registry([effect('flat_per_purchased_level',{per_level:'.04'},{operation:'flat_add'}),effect('fixed_multiplier',{value:'4'},{effect_code:'m'}),effect('unknown',{}, {effect_code:'display',condition_rule_key:'display_aggregate_only_not_evaluable'})]),'stat',{s:{amount_purchased:'40'}},{inventoryComplete:true})
  expect(r.knownSubtotal).toBe('10.4');expect(r.complete).toBe(true)
 })
 it('does not claim completeness by default',()=>expect(resolveStat(registry([effect('fixed_multiplier',{value:'2'})]),'stat',{}).complete).toBe(false))
 it('distinguishes missing state from inactive conditions',()=>{
  const e=effect('power_from_level',{base:'1.2'})
  expect(evaluateEffect(e,source,{}).status).toBe('unresolved')
  const active={...source,activation_rule_key:'synth_module_active_and_equipped'}
  expect(evaluateEffect(e,active,{s:{active:false}}).status).toBe('inactive')
  expect(evaluateEffect(e,active,{s:{}}).status).toBe('unresolved')
 })
 it('handles Veil saved offset levels without subtracting again',()=>{
  const r=evaluateEffect(effect('power_from_level',{base:'1.2'}),source,{s:{amount_purchased:'16'}})
  expect(new Decimal(r.value!).toDecimalPlaces(4).toString()).toBe('18.4884')
 })
 it('handles fixture levels',()=>{
  const r=evaluateEffect(effect('power_from_level',{base:'1.2',max_level:50}),source,{s:{amount_purchased:'25'}})
  expect(new Decimal(r.value!).toDecimalPlaces(2).toString()).toBe('95.4')
  expect(evaluateEffect(effect('power_from_level',{base:'1.2',max_level:50}),source,{s:{amount_purchased:51}}).status).toBe('unresolved')
 })
 it('handles both linear formula families',()=>{
  expect(evaluateEffect(effect('one_plus_rate_times_level',{per_level:'.02'}),source,{s:{amount_purchased:40}}).value).toBe('1.8')
  expect(evaluateEffect(effect('one_plus_base_growth_times_level',{base_growth:'.00125',level_field:'level'}),source,{s:{level:'2400'}}).value).toBe('4')
 })
 it('requires a known milestone choice and uses neutral flat amount',()=>{
  const e=effect('fixed_multiplier_on_milestone_choice',{minimum_level:40,multiplier:2,selected_node_id:'A',selected_node_field:'selected_nodes.40.0'})
  expect(evaluateEffect(e,source,{s:{amount_purchased:39}}).status).toBe('inactive')
  expect(evaluateEffect(e,source,{s:{amount_purchased:40}}).status).toBe('unresolved')
  expect(evaluateEffect(e,source,{s:{amount_purchased:40,selected_nodes:{40:['A']}}}).value).toBe('2')
  expect(evaluateEffect(effect('fixed_multiplier_on_milestone',{minimum_level:160,multiplier:-1},{operation:'flat_add'}),source,{s:{amount_purchased:150}}).value).toBe('0')
 })
 it('supports tier-specific confidence and inactive uncreated modules',()=>{
  const e=effect('tier_linear_multiplier',{tiers:{2:{intercept:'3',per_level:'.6',status:'verified',max_level:10},3:{intercept:'9',per_level:'1.8',status:'candidate',max_level:10}}},{verification_status:'candidate'})
  expect(evaluateEffect(e,source,{s:{tier:2,level:10}}).value).toBe('9')
  expect(evaluateEffect(e,source,{s:{tier:3,level:1}}).status).toBe('unresolved')
  expect(evaluateEffect(e,source,{s:{tier:3,level:1}},true).value).toBe('10.8')
  expect(evaluateEffect(e,source,{s:{level:0}}).value).toBe('1')
 })
 it('dissonance has neutral zero and capped positive branch',()=>{
  const e=effect('positive_dissonance_linear',{intercept:'1.5',per_level:'.0005',cap:2000,level_field:'dissonance'})
  expect(evaluateEffect(e,source,{s:{dissonance:0}}).value).toBe('1')
  expect(evaluateEffect(e,source,{s:{dissonance:'1898.67'}}).value).toBe('2.449335')
  expect(evaluateEffect(e,source,{s:{dissonance:'2200'}}).value).toBe('2.5')
 })
 it('adds earned nodes across completed iterations, not historical runs',()=>{
  const e=effect('strata_node_sum',{base:'1',layouts:[{strata:1,max_iterations:5,nodes:[{key:'r1c1',max_level:10,coefficient:'.2'}]}]})
  expect(evaluateEffect(e,source,{s:{strata:{1:{iterations:2,times_completed:8,levels:{r1c1:3}}}}}).value).toBe('5.6')
  expect(evaluateEffect(e,source,{s:{strata:{1:{iterations:5,levels:{r1c1:3}}}}}).status).toBe('unresolved')
 })
 it('requires explicit complete partial levels before treating absent nodes as zero',()=>{
  const e=effect('strata_node_sum',{base:'1',layouts:[{strata:1,max_iterations:5,nodes:[{key:'r1c1',max_level:10,coefficient:'.2'}]}]})
  expect(evaluateEffect(e,source,{s:{strata:{1:{iterations:0}}}}).status).toBe('unresolved')
  expect(evaluateEffect(e,source,{s:{strata:{1:{iterations:0,levelsComplete:true}}}}).value).toBe('1')
 })
 it('projects measured stat with stable omitted bonuses explicitly asserted',()=>{
  const r=projectObserved(registry([effect('power_from_level',{base:'1.2'})]),'stat',{s:{amount_purchased:20}},{s:{amount_purchased:25}},'3.29e160',{excludedUnchanged:true})
  expect(r.ratio).toBe('2.48832')
  expect(r.value).toBe('8.1865728e+160')
 })
 it('blocks projection when a changed source is unresolved',()=>{
  const r=projectObserved(registry([effect('unmapped',{})]),'stat',{s:{amount_purchased:20}},{s:{amount_purchased:25}},'10',{excludedUnchanged:true})
  expect(r.value).toBeNull()
 })
 it('requires observed flat subtotal for flat deltas',()=>{
  const reg=registry([effect('flat_per_purchased_level',{per_level:'.04'},{operation:'flat_add'})])
  const a:Scenario={s:{amount_purchased:35}},b:Scenario={s:{amount_purchased:40}}
  expect(projectObserved(reg,'stat',a,b,'2.4e160',{excludedUnchanged:true}).value).toBeNull()
  expect(new Decimal(projectObserved(reg,'stat',a,b,'2.4e160',{excludedUnchanged:true,observedFlatSubtotal:'2.4'}).value!).toSignificantDigits(70).toString()).toBe('2.6e+160')
 })
 it('does not infer activation from an imported source flag',()=>{
  expect(importDirectState(registry([]),{Save:{s:{amount_purchased:12,active:true}}})).toEqual({s:{amount_purchased:12}})
 })
})

describe('consolidated reference formula families',()=>{
 it('ignores player edits to fixed Titan-entry levels',()=>{
  const s={...source,state_mode:'static'}
  const e=effect('power_from_level',{base:'1.3',static_level:'12',level_field:'effective_level'})
  expect(evaluateEffect(e,s,{s:{effective_level:1}}).value).toBe(evaluateEffect(e,s,{s:{effective_level:99}}).value)
  expect(evaluateEffect(e,s,{s:{effective_level:1}}).value).toBe('23.298085122481')
  expect(evaluateEffect(effect('power_from_level',{base:'1.3'}),s,{s:{amount_purchased:12}}).status).toBe('unresolved')
  expect(importDirectState({...registry([]),sources:[s]},{Save:{s:{amount_purchased:12}}})).toEqual({})
 })
 it('uses an explicitly rounded static value only with candidate opt-in',()=>{
  const s={...source,state_mode:'static'}
  const e=effect('fixed_multiplier',{titan_static_value:'6.65'},{verification_status:'candidate'})
  expect(evaluateEffect(e,s,{}).status).toBe('unresolved')
  expect(evaluateEffect(e,s,{},true).value).toBe('6.65')
 })
 it('counts only reached Antum Concentrate milestones',()=>{
  const e=effect('milestone_count_power',{base:'1.1',level_field:'level',max_level:50,thresholds:[1,5,10,15,20,30,40,50]})
  expect(evaluateEffect(e,source,{s:{level:49}}).value).toBe('1.9487171')
  expect(evaluateEffect(e,source,{s:{level:50}}).value).toBe('2.14358881')
 })
 it('resolves ranks using owning reference and effective scope and potency once',()=>{
  const e=effect('crew_rank_linear',{reference_id:11,coefficient:'.0005',max_rank_points:50})
  const s={...source,activation_rule_key:'crew_member_active'}
  expect(new Decimal(evaluateEffect(e,s,{s:{active:true,ranks:50,scope_level:1008,potency:'1.9081293'}}).value!).toDecimalPlaces(2).toString()).toBe('49.08')
  expect(evaluateEffect(e,s,{s:{active:false}}).status).toBe('inactive')
  expect(evaluateEffect(effect('crew_rank_linear',{reference_id:11}),s,{s:{active:true,ranks:50,scope_level:1008,potency:'1.9081293'}}).status).toBe('unresolved')
 })
 it('requires full resonance for mapped slot effects, independent of dissonance',()=>{
  const e=effect('full_resonance_slot',{slot:'Orange',resonance_cap:'1e11',value:'9'})
  const s={...source,activation_rule_key:'shard_equipped'}
  expect(evaluateEffect(e,s,{s:{equipped:true,slot:'Pink',resonance:'1e11'}}).status).toBe('inactive')
  expect(evaluateEffect(e,s,{s:{equipped:true,slot:'Orange',resonance:'1e10'}}).status).toBe('unresolved')
  expect(evaluateEffect(e,s,{s:{equipped:true,slot:'Orange',resonance:'1e11',dissonance:2000}}).value).toBe('9')
 })
})
