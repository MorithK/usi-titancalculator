import type { Registry, Source, Effect, Stat } from './engine'

// The public reference tables, not local copies, are the source of truth.
// Load lazily so the standalone calculator remains usable without Supabase.
export async function loadBonusRegistry():Promise<Registry>{
 const {supabase}=await import('@/utils/supabase')
 const [sources,effects,stats,ranks]=await Promise.all([
  supabase.from('game_bonus_source_reference').select('*').order('source_code'),
  supabase.from('game_bonus_effect_reference').select('*').order('effect_code'),
  supabase.from('game_stat_reference').select('*').order('stat_code'),
  supabase.from('crew_alien_aspect_upgrade_reference').select('upgrade_id,aspect_bonus,max_rank_points,aspect_key,aspect_total,crew_id,game_save_key').order('upgrade_id')
 ])
 for(const result of [sources,effects,stats,ranks])if(result.error)throw Error(result.error.message)
 // Present inventory is below the normal PostgREST page limit; fail closed
 // rather than quietly resolving a truncated registry as a complete one.
 if([sources,effects,stats,ranks].some(r=>(r.data?.length??0)>=1000))throw Error('Registry pagination is required')
 if(!sources.data?.length||!effects.data?.length||!stats.data?.length)throw Error('Reference registry unavailable or empty (check public read policies)')
 const rankMap=new Map((ranks.data??[]).map(row=>[String(row.upgrade_id),row]))
 const resolvedEffects=(effects.data as Effect[]).map(e=>{
  if(e.formula_key!=='crew_rank_linear')return e
  const rank=rankMap.get(String(e.formula_parameters.reference_id))
  if(!rank||rank.aspect_bonus==null)return e
  return {...e,formula_parameters:{...e.formula_parameters,coefficient:String(rank.aspect_bonus),max_rank_points:rank.max_rank_points,aspect_key:rank.aspect_key,aspect_total:rank.aspect_total,crew_id:rank.crew_id,game_save_key:rank.game_save_key}}
 })
 return {sources:sources.data as Source[],effects:resolvedEffects,stats:stats.data as Stat[]}
}
