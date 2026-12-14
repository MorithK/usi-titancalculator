import { describe, expect, it } from "vitest";
import { adaptationBonus, adaptationSeconds, formatAdaptationDuration, individualAdaptationSpeed, type AdaptationReference } from "../crew/adaptationProjection";
const ref:AdaptationReference={game_save_key:"AMasteryGain2",adaptation_name:"Mastery Gain",bonus_name:"Mastery Gain Multiplier",base_cost:"4.35e25",cost_scale:"1.15",bonus_per_level:"0.1",bonus_operation:"linear",bonus_verified:false,cost_verified:true};
const record={saveKey:"AMasteryGain2",level:0,progress:"1.35e25",selected:true};
describe("adaptation next-level estimates",()=>{
  it("uses retained progress and selected global speed",()=>{
    expect(adaptationSeconds(ref,record,1,"1e25","1.1925")?.toString()).toBe("3");
    expect(adaptationSeconds(ref,{...record,level:1,progress:"0"},1,"1e25","1.1925")?.toString()).toBe("5.752875");
  });
  it("scales member rate using resistance and does not invent a missing speed",()=>{
    expect(adaptationSeconds(ref,record,2,"1e25","2")?.toString()).toBe("1.5");
    expect(adaptationSeconds(ref,record,1,"","1.1925")).toBeNull();
    expect(adaptationSeconds(ref,record,1,"0","1.1925")).toBeNull();
  });
  it("displays flat and linear Tier 2 contributions separately",()=>{
    expect(adaptationBonus(ref,460)).toBe("×47");
    expect(adaptationBonus({...ref,bonus_operation:"flat",bonus_per_level:"1"},96)).toBe("+96");
    expect(adaptationBonus({...ref,bonus_per_level:".01"},13)).toBe("×1.13");
  });
  it("handles ready and enormous durations",()=>{
    const ready=adaptationSeconds(ref,{...record,progress:"5e25"},1,"1e25","1.1925")!;
    expect(formatAdaptationDuration(ready)).toBe("Ready");
    const huge=adaptationSeconds(ref,{...record,level:999},1,"1","1.1925")!;
    expect(formatAdaptationDuration(huge)).toContain("e+");
  });
});

it("uses the same individual speed in the header and training ETA",()=>{
  expect(individualAdaptationSpeed(3,"1e25","2")?.toString()).toBe("4e+25");
  expect(adaptationSeconds(ref,record,3,"1e25","2")?.toString()).toBe("0.75");
  expect(individualAdaptationSpeed(3,"","2")).toBeNull();
  expect(individualAdaptationSpeed(3,"1e25","NaN")).toBeNull();
});
