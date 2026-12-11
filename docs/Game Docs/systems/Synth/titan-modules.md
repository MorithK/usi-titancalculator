# Titan Synth Modules — effect scaling

**Evidence date:** 2026-12-08. Player-provided in-game observations. Formulas are fits, not independent confirmation of every level. Active module gate applies; inactive effect is x1. `Modules.modules_load` is the owning save collection. Previously verified keys: `SynthSpeeder`, `FixtureFixer`; do not guess the other exact keys.

## Observations and candidate formulas

Values are multipliers; L is the current tier level (observed 1–10). T1 intercept x1 assumed. Most transitions retain the preceding tier maximum, with an additive increment per current tier level. Do not exponentiate the increments. Single-sample fits and extrapolations need additional validation.

| Module | Target(s) | Observed tier/level = multiplier | T1 candidate | T2 candidate | T3 candidate |
|---|---|---|---|---|---|
| Titan Damage Amplifier | Titan Damage | T1: 1=1.5, 10=6; T2: 1=9, 2=12, 3=15, 4=18, 5=21, 6=24, 7=27, 8=30; T3: 9=198, 10=216 | 1+0.5L | 6+3L | 36+18L |
| Titan Shield Amplifier | Titan Max Shields | T1: 1=1.5, 10=6; T2: 1=9; T3: 8=180, 9=198, 10=216 | 1+0.5L | 6+3L | 36+18L |
| Compute Throughputter | Compute Throughput | T2: 8=30, 9=33, 10=36; T3: 1=54, 8=180, 9=198, 10=216 | 1+0.5L (inferred) | 6+3L | 36+18L |
| Overdrive Booster | Overdrive Charge Speed | T1: 10=6; T2: 1=8, 10=26; T3: 1=34, 9=98, 10=106 | 1+0.5L | 6+2L | 26+8L |
| Parts Refiner | Capital Resource Gain | T1: 10=8.5; T2: 1=13.5, 10=58.5; T3: 1=88.5, 8=298.5, 9=328.5 | 1+0.75L | 8.5+5L | 58.5+30L |
| Synth Speeder | Synth Speed | T1: 10=3; T2: 1=3.6, 10=9; T3: 1=10.8 | 1+0.2L | 3+0.6L | 9+1.8L (single sample) |
| Fixture Fixer | Fixture Creation Speed | T1: 1=1.1, 10=2; T2: 1=2.15, 10=3.5; T3: 1=4, 8=7.5, 9=8, 10=8.5 | 1+0.1L | 2+0.15L | 3.5+0.5L |
| Research Assister | Bonus to Applied Research; Bonus to Fundamental Research | T1: 4=5, 5=6, 6=7, 10=11; T2: 1=21, 10=111; T3: 1=201, 2=301 | 1+L | 11+10L | Conflicting: T3 L1=201, L2=301 implies 101+100L, not 111+100L |
| Specimen Examiner | Bonus to Specimen Research | T1: 10=11; T2: 1=15 | 1+L | 11+4L (single sample) | Unknown |
| Adaption Engine | Adaption Speed | T1: 4=3, 5=3.5, 6=4, 7=4.5, 6=5 (conflicting duplicate), 10=6; T2: 1=9, 10=36; T3: 1=54 | 1+0.5L | 6+3L | 36+18L (single sample) |
| Mastery Imbuer | Mastery Gain Multiplier | T1: 10=3; T2: 1=3.6 | 1+0.2L | 3+0.6L (single sample) | Unknown |

## Exceptions and verification gaps

- Revised Fixture Fixer dataset supports all three formulas at all eight supplied points. Earlier T2 L9 x3.5 report is absent from revised data; retain as historical conflicting observation, not a verified point. Formula predicts L9 x3.35.
- Research Assister T3 L1 x201 and L2 x301 fit slope100, intercept101, whereas previous max111 would predict x211 and x311. Preserve exact observations; do not treat carryover as universal or silently correct these values. More samples needed.
- Adaption Engine revised list contains two T1 L6 observations, x4 and x5. All other T1 samples fit 1+0.5L; x5 would correspond to L8, but that correction is not confirmed.
- Specimen Examiner T2 and Mastery Imbuer T2 slopes inferred from transition only; T3 unobserved. Synth Speeder and Adaption Engine T3 slopes likewise transition-only; all earlier samples fit proposed formulas.
- No SQL or application changes. Formula references should eventually store explicit tier intercept and slope, with verification status, rather than force universal geometric tier growth. A single module can emit several stat effects with one activation gate.


### Early post-Reintegration Synth recovery (2026-12-10)

Direct decoded save comparison: 214749 pre-reset, 222427 reset, 223042 and 223510 both sector 151 unlocked, 270.812 seconds apart. Titan-era T18–20 recipe mastery reset, modules reset to level 0/locked/inactive (legacy removed modules excluded). Between the two S151 exports six Titan modules recovered to T1 L10: ComputeThroughputter, OverdriveBooster, TitanDamageAmplifier, TitanShieldAmplifier active; FixtureFixer and PartsRefiner inactive. Eleven T18 recipes reach L80 (result_amount=3, next_level_at=-1); NanoFluidT18 L18, 65 crafts toward 101, result_amount=0. TitanAlloyT18 time cost 1e147 -> 4.045432098765433e145 (24.72x reduction); other mastered recipes observed ~30.9x reduction and ingredient costs 40% of initial. NanoFluid cost 5e149 -> 3.2e149, ingredients 10/5 -> 8/4. All four Synth slots selected_recipe and smart_recipe_load switch TitanAlloyT18 -> NanoFluidT18. SenectusSynthSpeed/2 and SenectusFixtureSpeed/2 reset 10->0 then recover 0->10 between S151 saves, so global rates not controlled in this comparison. FixturePoint 1937046500 pre-reset -> 119446500 reset -> 209246500 latest. No causal attribution to individual milestones yet; result_amount=0 does not mean no production (NanoFluid balance 1096). Recipe and module records must be modeled as current-run state, distinct from retained legacy recipes. No SQL or application changes.


### S152 unlock recipe checkpoint (2026-12-10)

Decoded 223510 and 223802 exports: NanoFluidT18 L18->80, time 3.2e149->1.6181728395061726e148, ingredients 8/4->4/2, result_amount 0->3. RelayT18 L0->71, time 3e150->1.9418074074074078e149 (~15.45x reduction), Regulator cost 10->4, result_amount 0->3, next_level_at 8758, num_crafted_this_level 900. Output and full 60% material reductions therefore acquired before L80. Additional ~2x time reduction by L80 is a prediction, not observed for Relay. CombinationMaterialT18 L0->1, next_level_at=-1, time 2e151 and both ingredient costs 200 unchanged, result_amount=0; apparent mastery cap 1. ControlSurfaceT18 unlocks at L0. Recipe-specific caps and milestone effects required; no universal L80 assumption.


### Sector 152 unlock Synth checkpoint (2026-12-10)
Decoded 223510 -> 223802: NanoFluidT18 L18->80, time 3.2e149->1.6181728395061726e148, ingredients 8/4->4/2, result_amount 0->3, next_level_at -1. RelayT18 L0->71, time 3e150->1.9418074074074078e149 (15.45x reduction), Regulator cost 10->4, result_amount 3, next_level_at 8758, num_crafted_this_level 900. CombinationMaterialT18 L0->1, next_level_at 100->-1, costs unchanged (2e151 time, 200 Regulator, 200 NanoFluid), result_amount remains 0. Supports recipe-specific mastery caps and milestone schedules; exact milestone levels not established. FixturePoint 209246500->222546500. No SQL/TS changes.


### Mixed offline/online recovery checkpoint (2026-12-11 UTC)
Decoded exports 20261210-233703 and 20261211-044610 span 5h 9m 7s, with player-reported offline gains. Version changes 0.90.2.3 to 0.90.2.4, compatibility 41 unchanged. Current-run sector remains 155, depth 5. T18 mastery Control Surface 44->80, Growth Plating 21->80, Liminal Tincture 49->80, Mach Gear 16->80, Super Material 0->1; T19 Titan Alloy 0->49 (saved time cost 2.7306666666666672e153, result_amount 1, crafts 392/1153). This interval is not a controlled online-rate measurement; exact offline duration and allocation of gains remain unverified. Separately, 28 legacy Base upgrade records show amount_purchased 2->1 while amount_have remains 1 for Base1Start; do not infer a lost bonus or patch cause without further verification.


### 0.90.2.4 patch context
Player supplied Sylv's patch notes: improved Strata Growth stat text; fixed Resistance time-to-level after retrofit; fixed Splice automation visibility; fixed occasional useless shots with Keep Target; fixed Umbra resources carrying over to other regions in some cases; fixed Powercell upgrades failing to trigger stat visibility in Stats & Info. These notes do not establish changed multiplier formulas or explain the observed legacy Base purchase-count changes. Revalidate post-retrofit Resistance timing, regional resource transitions, and missing stat displays on the patched version. The missing Discipline Mastery Gain Multiplier display may be related to the Powercell visibility fix, but this is not confirmed.
