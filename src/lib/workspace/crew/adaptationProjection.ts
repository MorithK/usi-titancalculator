import Decimal from "decimal.js";
import type { CrewAdaptation } from "@/lib/saveImport/extractors/splicedCrew";

export interface AdaptationReference {
  game_save_key:string;
  adaptation_name:string;
  bonus_name:string;
  base_cost:string;
  cost_scale:string;
  bonus_per_level:string;
  bonus_operation:"flat"|"linear";
  bonus_verified:boolean;
  cost_verified:boolean;
}
const D = Decimal.clone({precision:50});

export function adaptationBonus(reference:AdaptationReference,level:number):string {
  const amount=new D(reference.bonus_per_level).times(level);
  return reference.bonus_operation==="flat" ? "+"+amount.toFixed() : "×"+amount.plus(1).toSignificantDigits(5).toString();
}
/** Potential training rate if the member is cleansed, not live production. */
export function individualAdaptationSpeed(resistanceTotal:number,globalSpeed:string,coefficient:string):Decimal|null {
  try {
    if(!globalSpeed.trim()||!coefficient.trim())return null;
    const speed=new D(globalSpeed), scale=new D(coefficient);
    if(!speed.isFinite()||speed.lte(0)||!scale.isFinite()||scale.lt(1)||!Number.isSafeInteger(resistanceTotal)||resistanceTotal<0)return null;
    const result=speed.times(scale.pow(Math.max(0,resistanceTotal-1)));
    return result.isFinite()&&result.gt(0)?result:null;
  }catch{return null;}
}
export function adaptationSeconds(reference:AdaptationReference,record:CrewAdaptation,resistanceTotal:number,globalSpeed:string,coefficient:string):Decimal|null {
  try {
    const memberSpeed=individualAdaptationSpeed(resistanceTotal,globalSpeed,coefficient);
    if(memberSpeed===null)return null;
    const base=new D(reference.base_cost);
    const cost=record.level===0?base:base.times(new D(reference.cost_scale).pow(record.level+1));
    const remaining=D.max(0,cost.minus(record.progress));
    const seconds=remaining.div(memberSpeed);
    return seconds.isFinite()?seconds:null;
  }catch{return null;}
}
export function formatAdaptationDuration(seconds:Decimal):string {
  if(seconds.lte(0))return "Ready";
  if(seconds.lt(1))return "<1s";
  if(seconds.gte("86400000"))return seconds.div(86400).toExponential(2)+"d";
  const s=seconds.ceil().toNumber();
  const d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),sec=s%60;
  return d>0?d+"d "+h+"h":h>0?h+"h "+m+"m":m>0?m+"m "+sec+"s":sec+"s";
}
