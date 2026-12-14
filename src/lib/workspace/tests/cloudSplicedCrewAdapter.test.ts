import { describe, expect, it, vi } from "vitest";
vi.mock("@/utils/supabase",()=>({supabase:{}}));
import { hasCurrentSplicedSnapshot, validateSplicedCrewSnapshot } from "../cloudSplicedCrewAdapter";

function fixture() {
  return ["Researcher","Materials Engineer","Technician","Phenomenologist"].map((name,i)=>({
    id:i+1,saveKey:["splice_first","splice_second","splice_third","splice_fourth"][i],
    name:"Spliced "+name,active:true,selectedAspect:"Discipline",
    aspects:["Discipline","A","B","C"].map(name=>({
      name,level:100,highestLevel:120,live:name==="Discipline",locked:false,
      mastery:"1.234567890123456789e400",resistance:"1e90",resistanceLevel:10,
      infusionLevel:2,automationMode:0,automationSpecific:"0",upgradeLevels:{test:3}
    }))
  }));
}
describe("cloud Spliced Crew",()=>{
  it("restores all four members without losing exact decimal strings",()=>{
    const saved=fixture();
    const restored=validateSplicedCrewSnapshot(saved.slice().reverse());
    expect(restored).toEqual(saved);
    expect(restored[0].aspects[0].mastery).toBe("1.234567890123456789e400");
  });
  it("rejects missing and duplicate members or aspects",()=>{
    const saved=fixture();
    expect(()=>validateSplicedCrewSnapshot(saved.slice(0,3))).toThrow();
    expect(()=>validateSplicedCrewSnapshot([saved[0],saved[0],saved[2],saved[3]])).toThrow();
    saved[0].aspects[1].name="Discipline";
    expect(()=>validateSplicedCrewSnapshot(saved)).toThrow();
  });
  it("rejects invalid aspect levels without inventing a default",()=>{
    const saved=fixture();
    saved[1].aspects[0].level=-1;
    expect(()=>validateSplicedCrewSnapshot(saved)).toThrow();
  });
  it("never uses an individual snapshot left over from a legacy re-import",()=>{
    const state={spliced_crew:fixture(),last_update:"2026-12-14T12:00:00Z",spliced_crew_imported_at:"2026-12-14T12:00:00Z"};
    expect(hasCurrentSplicedSnapshot(state)).toBe(true);
    expect(hasCurrentSplicedSnapshot({...state,last_update:"2026-12-14T13:00:00Z"})).toBe(false);
    expect(hasCurrentSplicedSnapshot({...state,spliced_crew:null})).toBe(false);
  });
});
