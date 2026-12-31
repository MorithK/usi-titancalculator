import { describe, it, expect } from "vitest";
import { extractSynth } from "@/lib/saveImport/extractors/synth";
import type { USIDecodedSave } from "@/lib/saveImport/types";
import { moduleDefinition, moduleNext, moduleUpgradePlan, planModuleQueue } from "./modulePlanner";
import { planMaterialStages } from "./synthPlanner";
import type { SynthRecipe, TitanModule } from "./types";

const mod=(id:string,tier:number,level:number):TitanModule=>({id,name:moduleDefinition(id)!.name,tier,level,active:false,locked:false});
const material=(id:string, stock="0", overrides:Partial<SynthRecipe>={}):SynthRecipe=>({
  id,tier:Number(id.slice(-2)),name:id,stock,level:80,xp:0,nextLevelAt:null,
  locked:false,infinite:false,timeCost:"10",outputBonus:0,ingredients:[],...overrides
});
describe("Titan module crafting",()=>{
  it("matches the saved level 7 T20 module requirements in the player's screenshot",()=>{
    expect(moduleUpgradePlan(mod("SynthSpeeder",3,7)).ingredients).toEqual([
      {resourceId:"GrowthPlatingT20",amount:"13122"},{resourceId:"MachGearT20",amount:"13122"}
    ]);
    expect(moduleUpgradePlan(mod("SpecimenExaminer",2,7)).ingredients).toEqual([
      {resourceId:"SensorT20",amount:"13122"},{resourceId:"MachGearT20",amount:"4374"}
    ]);
    expect(moduleUpgradePlan(mod("MasteryImbuer",2,7)).ingredients).toEqual([
      {resourceId:"CryogenicModulatorT20",amount:"13122"},{resourceId:"GrowthPlatingT20",amount:"4374"}
    ]);
  });
  it("uses factor two for early modules and geometric sums for multiple levels",()=>{
    expect(moduleUpgradePlan(mod("TitanDamageAmplifier",2,2),2).ingredients).toEqual([
      {resourceId:"DenseAlloyT19",amount:"72"},{resourceId:"FocuserT19",amount:"36"}
    ]);
    expect(moduleUpgradePlan(mod("SpecimenExaminer",1,0),5).ingredients[0].amount).toBe("726");
  });
  it("resets costs and moves to next material tier for manual tier-up",()=>{
    const p=moduleUpgradePlan(mod("MasteryImbuer",1,10));
    expect(p).toMatchObject({tierUp:true,targetTier:2,targetLevel:1,materialTier:20});
    expect(p.ingredients).toEqual([{resourceId:"CryogenicModulatorT20",amount:"6"},{resourceId:"GrowthPlatingT20",amount:"2"}]);
    expect(moduleNext(mod("MasteryImbuer",2,10))).toBeNull();
    expect(moduleNext(mod("SynthSpeeder",3,10))).toBeNull();
    expect(()=>moduleUpgradePlan(mod("SynthSpeeder",2,9),2)).toThrow(/tier boundary/);
  });
  it("spends shared holdings only once across stages and preserves surplus",()=>{
    const a=material("GrowthPlatingT20","7",{outputBonus:2});
    const p=planMaterialStages([a],[[{resourceId:a.id,amount:"6"}],[{resourceId:a.id,amount:"6"}]]);
    expect(p.error).toBeNull();
    expect(p.stages.map(s=>s.work)).toEqual(["0","20"]);
    expect(p.totalWork).toBe("20");
    expect(p.rows[0].endStock).toBe("1");
  });
  it("includes upstream materials and honors infinity",()=>{
    const a=material("ControlSurfaceT20","0",{infinite:true});
    const b=material("MachGearT20","0",{ingredients:[{resourceId:a.id,amount:"5"}]});
    const p=planMaterialStages([a,b],[[{resourceId:b.id,amount:"6"}]]);
    expect(p.totalWork).toBe("60");
    expect(p.rows.find(r=>r.id===a.id)?.crafted).toBe("0");
  });
  it("does not publish complete ETA after locked or missing material",()=>{
    const a=material("GrowthPlatingT20","1",{locked:true});
    const p=planMaterialStages([a],[[{resourceId:a.id,amount:"1"}],[{resourceId:a.id,amount:"1"}],[{resourceId:a.id,amount:"0"}]]);
    expect(p.stages[0].error).toBeNull();
    expect(p.stages[1].error).toContain("locked");
    expect(p.stages[2].error).toContain("blocked");
  });
  it("uses sequential module levels and shared inventory for duplicate ordered entries",()=>{
    const m=mod("SynthSpeeder",3,0);
    const mats=[material("GrowthPlatingT20","6"),material("MachGearT20","6")];
    const p=planModuleQueue([m],mats,[{moduleId:m.id,count:1},{moduleId:m.id,count:1}]);
    expect(p.complete).toBe(true);
    expect(p.rows.map(r=>r.target)).toEqual(["T3 L1","T3 L2"]);
    expect(p.rows.map(r=>r.work)).toEqual(["0","360"]);
    expect(p.totalWork).toBe("360");
    expect(m.level).toBe(0);
  });
  it("limits queue estimates to current tier, separately from a manual tier-up",()=>{
    const m=mod("SynthSpeeder",2,9);
    const p=planModuleQueue([m],[material("GrowthPlatingT19","0",{infinite:true}),material("MachGearT19","0",{infinite:true})],
      [{moduleId:m.id,count:1},{moduleId:m.id,count:1}]);
    expect(p.rows[0].target).toBe("T2 L10");
    expect(p.rows[1].error).toContain("tier-up");
    expect(p.complete).toBe(false);
  });
  it("imports only known nonremoved Titan modules, preserving scoped queue and active flags",()=>{
    const data:USIDecodedSave["data"]={
      Modules:{modules_load:{SynthSpeeder:{tier:3,level:7,active:false,locked:false,removed:false},
        MasteryImbuer:{tier:2,level:7,active:true,locked:false,removed:false},
        TitanShieldAmplifier:{tier:3,level:10,active:false,locked:false,removed:true},
        UnknownLegacy:{tier:1,level:1,active:true,locked:false,removed:false}}},
      SynthingArea:{use_queue:false},SynthModuleArea:{module_auto_crafting:"SynthSpeeder"},
      ModuleQueue:{loop_queue:true,queue_list_load:[["MasteryImbuer",1],["SynthSpeeder",5],["MasteryImbuer",1],["UnknownLegacy",1]]},
      FixtureQueue:{loop_queue:false,queue_list_load:[]},
    };
    const save:USIDecodedSave={data,version:"test",compatibilityVersion:41,timestamp:123,recordCount:6,records:Object.values(data),rawJson:""};
    const s=extractSynth(save)!;
    expect(s.modules?.map(m=>[m.id,m.active])).toEqual([["SynthSpeeder",false],["MasteryImbuer",true]]);
    expect(s.moduleQueue?.map(e=>[e.moduleId,e.count])).toEqual([["MasteryImbuer",1],["SynthSpeeder",5],["MasteryImbuer",1]]);
    expect(s.moduleQueueEnabled).toBe(false);expect(s.moduleQueueRepeat).toBe(true);
    expect(s.activeModuleCraft).toBe("SynthSpeeder");
  });
});
