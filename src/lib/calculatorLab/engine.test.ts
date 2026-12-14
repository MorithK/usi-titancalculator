import { describe, expect, it } from 'vitest';
import { calculate } from './engine.mjs';
const checks = [
  [
    "veil",
    {
      "antumbra": 20,
      "penumbra": 20,
      "umbra": 20,
      "sector": 170,
      "surface": 170,
      "multiplier": 58.6,
      "alignment": 1.43e+26,
      "factor": 4
    },
    "Alignment / second per active side",
    7.084305302941727e+22
  ],
  [
    "fixture",
    {
      "level": 20,
      "target": 25,
      "progress": 0,
      "rate": 1e+42,
      "factor": 1.2
    },
    "Relative gain",
    2.48832
  ],
  [
    "compute",
    {
      "strata": 5,
      "iteration": 3,
      "row": 1,
      "weight": 3,
      "expertise": 100,
      "gain": 1,
      "throughput": 10000000000,
      "tick": 9,
      "level": 0,
      "progress": 0,
      "offset": "discord"
    },
    "Exact node cost",
    "1610612736"
  ],
  [
    "mastery",
    {
      "level": 1,
      "target": 80,
      "xp": 21,
      "quantity": 30014,
      "stock": 51,
      "speed": 1e+160,
      "slots": 4,
      "time": 8e+159,
      "mode": "quantity"
    },
    "Produced units",
    29963
  ],
  [
    "shards",
    {
      "dissonance": 2000,
      "sector": 170,
      "reference": 169,
      "fraction": 0.5,
      "rate": 0.01619,
      "slot": "Pink",
      "shard": "Titan XV"
    },
    "Dissonance bonus",
    2.5
  ],
  [
    "reactor",
    {
      "ship": "Titan",
      "baseline": 15,
      "charge": 1.73e+38,
      "order": "1,2,3,4"
    },
    "Cell 1 · Battle · L16",
    35.52713678800501
  ],
  [
    "stats",
    {
      "extract": "Base: 4\nMultiplicative Multipliers\n2x Shard: Titan: x22.5\nStat Total: 90"
    },
    "Reconstructed stat",
    90
  ],
  [
    "crew",
    {
      "coefficient": 0.002,
      "scope": 364,
      "potency": 1.5274875,
      "ranks": 4
    },
    "Current multiplier",
    5.4480436
  ],
  [
    "synth",
    {
      "speed": 3.29e+160,
      "time": 1e+161,
      "slots": 4,
      "quantity": 100,
      "stock": 0,
      "output": 1,
      "primary": 5000,
      "secondary": 5000
    },
    "Primary input demand",
    500000
  ]
] as const;
describe('calculator lab evidence checks', () => { for (const [id,input,label,expected] of checks) it(id, () => { const result = calculate(id,input).find((row: {label:string}) => row.label===label)?.value; if(typeof expected==='number') expect(Number(result)/expected).toBeCloseTo(1,8); else expect(result).toBe(expected); }); });

 describe('recipe dependencies',()=>{
 const input={speed:10,slots:2,targets:'MachGearT19: 10\nGrowthPlatingT19: 4',recipes:{MachGearT19:{cost:[{resource:'Time',amount:10},{resource:'ControlSurfaceT19',amount:2}],result_amount:1},GrowthPlatingT19:{cost:[{resource:'Time',amount:5},{resource:'ControlSurfaceT19',amount:2}],result_amount:1},ControlSurfaceT19:{cost:[{resource:'Time',amount:2}],result_amount:0}},stocks:{ControlSurfaceT19:6},infinite:[]};
 it('shares inventory across both goals',()=>{const rows=calculate('chain',input);expect(rows.find(r=>r.label==='Total planned crafts')?.value).toBe(15);expect(rows.find(r=>r.label==='Ideal aggregate slot-work ETA')?.value).toBeCloseTo(3.8)});
 it('does not fabricate an ETA when a required recipe is locked',()=>{const rows=calculate('chain',{...input,recipes:{...input.recipes,MachGearT19:{...input.recipes.MachGearT19,locked:true}}});expect(rows.some(r=>r.label==='Blocker')).toBe(true);expect(rows.some(r=>r.label==='Ideal aggregate slot-work ETA')).toBe(false)});
 it('respects explicit infinite flags rather than finite balances',()=>{const rows=calculate('chain',{...input,infinite:['ControlSurfaceT19']});expect(rows.find(r=>r.label==='Total planned crafts')?.value).toBe(7)});
 });
