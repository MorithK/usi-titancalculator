import type { Registry, Source, Effect, Stat } from './engine'

// The public reference tables, not local copies, are the source of truth.
// Load lazily so the standalone calculator remains usable without Supabase.
export async function loadBonusRegistry():Promise<Registry>{
 const {supabase}=await import('@/utils/supabase')
 const [sources,effects,stats]=await Promise.all([
  supabase.from('game_bonus_source_reference').select('*').order('source_code'),
  supabase.from('game_bonus_effect_reference').select('*').order('effect_code'),
  supabase.from('game_stat_reference').select('*').order('stat_code')
 ])
 for(const result of [sources,effects,stats])if(result.error)throw Error(result.error.message)
 // Present inventory is below the normal PostgREST page limit; fail closed
 // rather than quietly resolving a truncated registry as a complete one.
 if([sources,effects,stats].some(r=>(r.data?.length??0)>=1000))throw Error('Registry pagination is required')
 if(!sources.data?.length||!effects.data?.length||!stats.data?.length)throw Error('Reference registry unavailable or empty (check public read policies)')
 return {sources:sources.data as Source[],effects:effects.data as Effect[],stats:stats.data as Stat[]}
}
