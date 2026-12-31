import { describe, expect, it } from "vitest";
import Decimal from "decimal.js";
import { extractSynth } from "@/lib/saveImport/extractors/synth";
import type { USIDecodedSave } from "@/lib/saveImport/types";
import { fixtureCost, fixturePlan } from "./fixturePlanner";
import { planSynth } from "./synthPlanner";
import type { SynthRecipe } from "./types";

function recipe(id:string, overrides:Partial<SynthRecipe>={}):SynthRecipe {
  return {id,tier:19,name:id.replace(/T19$/,""),level:0,xp:0,nextLevelAt:30,locked:false,infinite:false,stock:"0",
    timeCost:"10",outputBonus:0,ingredients:[],...overrides};
}
function save(data:USIDecodedSave["data"]):USIDecodedSave {
  return {data,version:"test",compatibilityVersion:41,timestamp:123,recordCount:Object.keys(data).length,records:Object.values(data),rawJson:""};
}
describe("Titan Synth source",()=>{
  it("reads current costs, base-plus-bonus output, inventory and explicit infinity",()=>{
    const s=extractSynth(save({
      PlayerInfo:{resources_load:{DenseAlloyT19:123,TitanAlloyT19:0},infinite_resources:["TitanAlloyT19"]},
      Recipes:{recipes_load:{
        DenseAlloyT19:{level:40,num_crafted_this_level:5,next_level_at:769,result_amount:1,locked:false,
          cost:[{amount:"3.2e153",resource:"Time"},{amount:3,resource:"TitanAlloyT19"}]},
        TitanAlloyT19:{level:80,num_crafted_this_level:0,next_level_at:-1,result_amount:3,locked:false,cost:[{amount:"4e151",resource:"Time"}]}
      }},
      Synth1:{on:true,locked:false,synthing:true,selected_recipe:"DenseAlloyT19",smart_recipe_load:"DenseAlloyT19",progress:"1e150",progress_needed:"3.2e153"},
      Fixture:{selected_upgrade:"FixtureTitanDamage1",progress:"2e38",use_queue:true,auto_cheapest:true},
      FixtureTitanDamage1:{amount_purchased:0,progress:"1e38",unlocked:true},
    }))!;
    expect(s.recipes[0]).toMatchObject({stock:"123",outputBonus:1,level:40,infinite:false,timeCost:"3.2e+153"});
    expect(s.recipes[1]).toMatchObject({infinite:true,nextLevelAt:null,stock:"0"});
    expect(s.slots[0]).toMatchObject({crafting:true,progress:"1e+150"});
    expect(s.fixtures[0].progress).toBe("2e+38");
  });
  it("does not invent missing recipe stock",()=>{
    expect(extractSynth(save({Recipes:{recipes_load:{TitanAlloyT19:{level:0}}}}))).toBeUndefined();
  });
});
describe("crafting work",()=>{
  it("consumes shared stock once and uses the same capacity for all work",()=>{
    const a=recipe("TitanAlloyT19",{stock:"3",timeCost:"2"});
    const b=recipe("DenseAlloyT19",{stock:"1",timeCost:"5",ingredients:[{resourceId:a.id,amount:"2"}]});
    const c=recipe("CircuitryT19",{timeCost:"7",ingredients:[{resourceId:a.id,amount:"2"}]});
    const d=recipe("StabilizerT19",{timeCost:"11",ingredients:[{resourceId:b.id,amount:"2"},{resourceId:c.id,amount:"2"}]});
    const p=planSynth([a,b,c,d],d.id,{type:"stock",quantity:"2"});
    expect(p.error).toBeNull();
    expect(p.rows.find(r=>r.id===a.id)?.crafted).toBe("11"); // 14 total demand minus 3 held
    expect(p.rows.find(r=>r.id===b.id)?.crafted).toBe("3");
    expect(p.directWork).toBe("22");
    expect(p.totalWork).toBe("87");
  });
  it("preserves infinite supply without preventing mastery",()=>{
    const a=recipe("TitanAlloyT19",{infinite:true});
    const b=recipe("DenseAlloyT19",{ingredients:[{resourceId:a.id,amount:"5"}]});
    expect(planSynth([a,b],b.id,{type:"stock",quantity:"5"}).upstreamWork).toBe("0");
    const p=planSynth([a,b],a.id,{type:"mastery",level:1});
    expect(p.targetCrafts).toBe("30"); expect(p.error).toBeNull();
  });
  it("uses exact current XP and changes time at a mastery milestone",()=>{
    const a=recipe("TitanAlloyT19",{level:4,xp:20,timeCost:"10"});
    const p=planSynth([a],a.id,{type:"mastery",level:6});
    expect(p.error).toBeNull(); expect(p.targetCrafts).toBe("55");
    expect(p.directWork).toBe("460"); // ten at 10, forty-five at 8
  });
  it("applies real ingredient and output transitions",()=>{
    const a=recipe("TitanAlloyT19",{infinite:true});
    const b=recipe("DenseAlloyT19",{level:39,xp:512,nextLevelAt:513,timeCost:"10",
      ingredients:[{resourceId:a.id,amount:"3"}]});
    const p=planSynth([a,b],b.id,{type:"stock",quantity:"5"});
    expect(p.error).toBeNull(); expect(p.targetCrafts).toBe("3"); expect(p.targetOutput).toBe("5");
  });
  it("supports combination material's 100 craft mastery with infinite rewards",()=>{
    const a=recipe("RegulatorT19",{infinite:true}), b=recipe("NanoFluidT19",{infinite:true});
    const c=recipe("CombinationMaterialT19",{nextLevelAt:100,ingredients:[{resourceId:a.id,amount:"200"},{resourceId:b.id,amount:"200"}]});
    const p=planSynth([a,b,c],c.id,{type:"stock",quantity:"1000"});
    expect(p.error).toBeNull(); expect(p.targetCrafts).toBe("100");
    expect(p.rows.find(r=>r.id===c.id)?.infinite).toBe(true);
  });
  it("blocks unknown future projection and locked recipes instead of reporting a false ETA",()=>{
    const unknown=recipe("FoldedMassT19",{nextLevelAt:30});
    expect(planSynth([unknown],unknown.id,{type:"stock",quantity:"31"}).error).toContain("not verified");
    const locked=recipe("TitanAlloyT19",{locked:true});
    expect(planSynth([locked],locked.id,{type:"mastery",level:1}).error).toContain("locked");
  });
  it("detects missing or circular dependencies",()=>{
    const a=recipe("DenseAlloyT19",{ingredients:[{resourceId:"missing",amount:"1"}]});
    expect(planSynth([a],a.id,{type:"stock",quantity:"1"}).error).toContain("missing");
    const b=recipe("DenseAlloyT19",{ingredients:[{resourceId:a.id,amount:"1"}]});
    expect(planSynth([b],b.id,{type:"stock",quantity:"1"}).error).toContain("Circular");
  });
});
describe("Titan Fixtures",()=>{
  it("matches the level 39 Titan Defense tooltip and separates full from remaining work",()=>{
    const f={id:"FixtureTitanDefense1",name:"Titan Defense",level:39,progress:"4.9410408795545441e49",factor:"1.2",unlocked:true};
    const p=fixturePlan(f,40);
    expect(p.nextCost.eq("3.848290697216e50")).toBe(true);
    expect(p.nextCost.toExponential(2)).toBe("3.85e+50");
    expect(p.nextRemaining.toExponential(2)).toBe("3.35e+50");
    expect(p.total.eq(p.nextCost)).toBe(true);
    expect(p.credited.div(p.nextCost).times(100).toDecimalPlaces(1).toNumber()).toBe(12.8);
    // Displayed speed is rounded: full 02:07:16 vs the game tooltip 02:07:13.
    expect(p.nextCost.div("5.04e46").ceil().toNumber()).toBe(7636);
    expect(p.nextRemaining.div("5.04e46").ceil().toNumber()).toBe(6656);
    const higher=fixturePlan(f,41);
    expect(higher.total.eq(p.nextCost.times(3))).toBe(true);
    expect(higher.total.minus(higher.remaining).eq(p.credited)).toBe(true);
    const same=fixturePlan(f,39);
    expect(same.total.minus(same.remaining).isZero()).toBe(true);
  });
  it("uses the confirmed geometric curve and subtracts saved progress once",()=>{
    const f={id:"FixtureTitanDamage1",name:"Titan Damage",level:4,progress:"1e39",factor:"1.2",unlocked:true};
    expect(fixtureCost(4).eq(new Decimal("1.12e40"))).toBe(true);
    const p=fixturePlan(f,6);
    expect(p.total.eq("3.36e40")).toBe(true);
    expect(p.remaining.eq("3.26e40")).toBe(true);
    expect(p.nextRemaining.eq("1.02e40")).toBe(true);
    expect(p.currentEffect.eq("2.0736")).toBe(true);
    expect(fixturePlan(f,4).remaining.isZero()).toBe(true);
  });
});
