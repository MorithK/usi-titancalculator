import { describe, expect, it } from "vitest";
import { parse } from "lossless-json";
import Decimal from "decimal.js";
import { calculateCostToLevel } from "@/utils/upgradeMath";
import { calculateTimeToAfford } from "@/utils/timeToAfford";
import { getEffectiveGainRate } from "@/utils/resourceMath";
import { projectCoreTarget, coreBatchSize } from "../core/coreBuyMode";
import { extractCorePlanning } from "@/lib/saveImport/extractors/corePlanning";
import type { USIDecodedSave, USISaveRecord } from "@/lib/saveImport/types";
import type { PlayerSnapshot } from "@/types/playerWorkspace";
import { applyTitanLoadout, setTitanEquipment } from "../core/titanActions";
import { buildWorkspacePurchasePreview, type WorkspacePurchaseDefinitions } from "../core/workspacePurchasePreview";
import { applyWorkspacePurchase } from "../core/applyWorkspacePurchase";

const cost = {base_cost:"10", scale:"2", milestone_levels:[2,4,6]};
const price = (level:number) => calculateCostToLevel("10","2",0,level);

describe("Core purchase-mode estimates", () => {
  it("skips affordable levels, subtracts their cost and projects the current unfinished target", () => {
    const x = projectCoreTarget(cost,0,"75",-1);
    expect(x).toMatchObject({projectedLevel:3,projectedBalance:"5",targetLevel:4,nextCost:"80",milestoneLevel:4,milestoneCost:"80"});
    const one = projectCoreTarget(cost,0,"75",1);
    expect(one).toEqual(x);
  });
  it("does not partially purchase a fixed batch or Smart milestone", () => {
    const fixed = projectCoreTarget(cost,0,"75",10);
    expect(fixed).toMatchObject({projectedLevel:0,projectedBalance:"75",targetLevel:10,nextCost:price(10),milestoneLevel:2,milestonePurchaseLevel:10});
    expect(projectCoreTarget(cost,0,"75",-2)).toMatchObject({projectedLevel:2,projectedBalance:"45",targetLevel:4,nextCost:"120"});
  });
  it("handles 100x and Smart after all milestones", () => {
    expect(coreBatchSize(cost,1,100)).toBe(100);
    expect(coreBatchSize(cost,6,-2)).toBe(1);
    expect(projectCoreTarget(cost,6,"0",-2)).toMatchObject({targetLevel:7,milestoneLevel:null});
  });
  it("matches all provided screenshot cost ratios and Max targets", () => {
    const d = {base_cost:new Decimal("2.45e16").div(new Decimal("1.5").pow(80)).toString(), scale:"1.5", milestone_levels:[20,40,60,80,100,120,140,160]};
    const smart = projectCoreTarget(d,80,"1.0217714723454927e19",-2);
    expect(smart.targetLevel).toBe(100);
    expect(new Decimal(smart.nextCost!).toSignificantDigits(3).toString()).toBe("163000000000000000000");
    const max = projectCoreTarget(d,80,"1.0217714723454927e19",-1);
    expect(max.projectedLevel).toBe(93);
    expect(max.targetLevel).toBe(94);
    expect(max.milestoneLevel).toBe(100);
  });
  it("keeps inactive accrual zero while retaining the historical affordability rate", () => {
    const r = {resource_gain_rate:"10",gain_active:false};
    expect(getEffectiveGainRate(r)).toBe("0");
    expect(calculateTimeToAfford("5", r.resource_gain_rate, "25")).toEqual({status:"waiting",seconds:"2"});
  });
});

const definitions: WorkspacePurchaseDefinitions = {
  crew: [],
  titanSlots: Array.from({length:7},(_,i)=>({slot_number:i+1,slot_name:"Slot "+(i+1),
    component_type:i<3?"Weapon":i===3?"Array":i===4?"Shield":"Utility",default_core_upgrade_id:null})),
  titan: [
    [1,"TitanLaser","Weapon",1],
    [2,"TitanCannon","Weapon",1],
    [3,"TitanArray","Array",1],
    [4,"TitanShield","Shield",1],
    [5,"TitanComputeEnhancer","Utility",1],
    [6,"TitanSpliceLab","Utility",1],
    [7,"TitanSynthEnhancer","Utility",2],
  ].map(([id,name,type,resource]) => ({
    core_upgrade_id:Number(id),core_upgrade_name:String(name),game_component_id:String(name),
    game_upgrade_prefix:"Core"+name,component_type:String(type),base_cost:"10",scale:"2",
    milestone_levels:[2,4,6],sector_unlock:150,resource_type_id:Number(resource)
  }))
};

function snapshot(): PlayerSnapshot {
  return {
    resourcesAsOfMs:1000, farmingRegionId:1, resources:[1,2].map(resourceTypeId => ({
      resourceTypeId, resourceName:"R"+resourceTypeId, gameResourceKey:"r"+resourceTypeId,
      resourceType:"Fragment",amount:"100",perSecond:"10",rawPerSecond:null
    })),
    progression:{currentRegionId:1,currentRegionName:"Surface",currentSector:171,currentSectorId:"171",currentSectorVariant:null,
      nextUmbraSector:170,regions:[{regionId:1,name:"Surface",historicalHighest:171,currentRunHighest:171,clearedSectorIds:[]}]},
    titanComponents:[1,1,2,3,4,5,7].map((id,i)=>({
      coreUpgradeId:id,slotNumber:i+1,level:2,name:definitions.titan[id-1].core_upgrade_name,
      gameSaveKey:definitions.titan[id-1].game_upgrade_prefix+String(i)
    })),
    crewUpgrades:[],splicedCrew:null,crewPoints:null,
    warps:{tetheredWarpName:"test",residium:"0",warps:[],nodes:[]}
  };
}

function decoded(records: USISaveRecord[]): USIDecodedSave {
  return {version:"0.91",compatibilityVersion:41,timestamp:null,rawJson:"",recordCount:records.length,
    records,data:Object.fromEntries(records.map(r=>[r.save_name,r]))};
}

const cores = {TitanLaser:[{order:0},{order:1}],TitanCannon:[{order:2}],TitanArray:[{order:3}],TitanShield:[{order:4}]};

describe("Core configuration and loadouts", () => {
  it("imports mode encodings and distinct named loadout types by identity, not position", () => {
    const source = decoded([
      parse('{"save_name":"CoreController","buy_amount":-2}') as USISaveRecord,
      {save_name:"Crew",buy_amount:1},
      {save_name:"BasesController",buy_amount:10},
      {save_name:"ActiveTitanElementList",loadout_names:{btnLoadout1:"Surface"},
        loadouts:{btnLoadout1:{cores,elements:[{id:"laser",tpl:["1:1"]}]}}},
      {save_name:"btnLoadout1",display_name:"Utility setup",use_core:true,loadout_core:{...cores,TitanSpliceLab:[{order:5}]}},
      {save_name:"btnLoadout2",display_name:"No core",use_core:false,loadout_core:cores},
      {save_name:"btnLoadout3",display_name:"Incomplete",use_core:true,loadout_core:{}}
    ]);
    const imported = extractCorePlanning(source);
    expect(imported.buyModes).toMatchObject({core:-2,crew:1,base:10});
    expect(imported.loadouts.map(l=>[l.id,l.name,l.slots.length])).toEqual([
      ["combat:btnLoadout1","Surface",5],["main:btnLoadout1","Utility setup",6]
    ]);
    expect(imported.loadouts[0].elements).toEqual([{id:"laser",tpl:["1:1"]}]);
  });
  it("settles production, refunds the old cumulative cost and resets the replacement", () => {
    const original = snapshot();
    const updated = setTitanEquipment(original,6,6,definitions,2000);
    // Surface active resource 1: 100 + 10 income + 30 refund.
    expect(updated.resources[0].amount).toBe("140");
    expect(updated.titanComponents.find(c=>c.slotNumber===6)).toMatchObject({coreUpgradeId:6,level:0});
    expect(original.resources[0].amount).toBe("100");
    const reequipped = setTitanEquipment(updated,6,5,definitions,2000);
    expect(reequipped.resources[0].amount).toBe("140");
    expect(reequipped.titanComponents.find(c=>c.slotNumber===6)?.level).toBe(0);
  });
  it("does not refund unchanged equipment or allow duplicate utility selections", () => {
    const original = snapshot();
    expect(setTitanEquipment(original,6,5,definitions)).toBe(original);
    expect(()=>setTitanEquipment(original,6,7,definitions)).toThrow("distinct");
    expect(original.resources[0].amount).toBe("100");
  });
  it("applies combat slots atomically and leaves utilities unchanged", () => {
    const original = snapshot();
    const [preset] = extractCorePlanning(decoded([{save_name:"ActiveTitanElementList",loadouts:{btnLoadout1:{cores:{
      ...cores, TitanLaser:[{order:0}],TitanCannon:[{order:1},{order:2}]
    }}}}])).loadouts;
    const updated = applyTitanLoadout(original,preset,definitions);
    expect(updated.titanComponents[1]).toMatchObject({coreUpgradeId:2,level:0});
    expect(updated.titanComponents.slice(5)).toEqual(original.titanComponents.slice(5));
    expect(updated.resources[0].amount).toBe("130");
  });
  it("applies main Core utilities and refunds all changed slots without duplicate intermediate layouts", () => {
    const original = snapshot();
    const [preset] = extractCorePlanning(decoded([{save_name:"btnLoadout1",display_name:"Swap",use_core:true,loadout_core:{
      ...cores,TitanSynthEnhancer:[{order:5}],TitanComputeEnhancer:[{order:6}]
    }}])).loadouts;
    const updated = applyTitanLoadout(original,preset,definitions);
    expect(updated.titanComponents.slice(5).map(c=>[c.coreUpgradeId,c.level])).toEqual([[7,0],[5,0]]);
    expect(updated.resources.map(r=>r.amount)).toEqual(["130","130"]);
    expect(original.titanComponents[5].level).toBe(2);
  });
  it("previews and applies whole Smart batches without partially spending shared resources", () => {
    const original = snapshot();
    original.titanComponents[0].level = 0;
    original.titanComponents[1].level = 0;
    original.resources[0].amount = "45";
    const preview = buildWorkspacePurchasePreview(original,definitions,"titan",[1,2],1000,-2);
    expect(preview.items.map(i=>i.levelsBought)).toEqual([2,0]);
    expect(preview.spent[1]).toBe("30");
    expect(applyWorkspacePurchase(original,"titan",preview).resources[0].amount).toBe("15");
  });
});
