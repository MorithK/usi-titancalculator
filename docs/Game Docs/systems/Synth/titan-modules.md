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


### T19 recipe tooltip milestones (2026-12-11)

Source: ten player-supplied in-game tooltips, 08:02–08:05. All ten show +400 Fixture Speed per level, XP per craft 1, final milestone L80. Regular Titan recipes unlock from Synth progression, not sector transitions.

| Recipe | Unlock milestones | Observed level | Current time cost | Current ingredients | Current output |
|---|---|---:|---:|---|---:|
| Titan Alloy | L2 Dense Alloy, Circuitry | 69 | 1.21e153 | none | 2 |
| Dense Alloy | L2 Focuser, Booster | 53 | 2.91e153 | 3 Titan Alloy | 2 |
| Circuitry | L2 Hardened Processor, Housing | 56 | 2.91e153 | 2 Titan Alloy | 2 |
| Focuser | L27 Stabilizer | 30 | 2.62e154 | 4 Dense Alloy | 1 |
| Booster | L27 Void Resistor | 30 | 2.62e154 | 4 Dense Alloy | 1 |
| Hardened Processor | L27 Dense Container | 31 | 2.62e154 | 4 Circuitry | 1 |
| Housing | L27 Stabilizer | 30 | 2.62e154 | 4 Circuitry | 1 |
| Stabilizer | none shown | 1 | 5e155 | 10 Housing + 10 Focuser | 1 |
| Void Resistor | L27 Nano Fluid | 1 | 5e155 | 20 Booster | 1 |
| Dense Container | L27 Regulator | 1 | 5e155 | 20 Hardened Processor | 1 |

Both Focuser and Housing list Stabilizer at L27. Player confirms either recipe reaching L27 is sufficient (OR); crafting still consumes both ingredient types (AND). Ingredient dependencies are separate from unlock dependencies.

**Milestone schedules:** Titan Alloy: time cost reductions at L5/10/20/30/40/50/60/70/80, respectively 2e153, 1.6e153, 1.28e153, 1.02e153, 1.37e153, 9.10e152, 6.07e152, 4.05e152, 4.05e152 (rounded UI); output tooltip +1 at L37, +2 at L75 (interpretation of +2 as incremental versus cumulative requires verification).
Other nine: time reductions L5/10/20/25/30/45/50/65/70/80; output +1 at L40/60/75; ingredient reductions L15/35/55. Dense Alloy and Circuitry time reduction amounts respectively 4e153, 3.2e153, 2.56e153, 2.05e153, 1.64e153, 2.18e153, 1.46e153, 9.71e152, 6.47e152, 6.47e152. Focuser/Booster/Hardened Processor/Housing amounts respectively 1.6e154, 1.28e154, 1.02e154, 8.19e153, 6.55e153, 8.74e153, 5.83e153, 3.88e153, 2.59e153, 2.59e153. Stabilizer/Void Resistor/Dense Container amounts respectively 1e155, 8e154, 6.4e154, 5.12e154, 4.10e154, 5.46e154, 3.64e154, 2.43e154, 1.62e154, 1.62e154. Ingredient reductions per milestone: first six non-root recipes -1 each; Stabilizer -2 of each ingredient; Void Resistor and Dense Container -4 each of their single ingredient. Time amounts are displayed rounded values, not exact constants. Do not infer universal schedules for unseen recipes or other tiers. Nano Fluid and Regulator own tooltips not yet supplied. No SQL or application changes.


### T19 Relay and Serum unlock checkpoint (2026-12-11)
Sources: screenshots 094242 and 094411 and decoded export 094427 (3258 records). RelayT19 and SerumT19 both unlocked at L0, next_level_at 30, crafts 0. Relay consumes 10 RegulatorT19; Serum consumes 10 NanoFluidT19; both cost 3e157 Time, tooltip output 1, XP/craft 1, +400 Fixture Speed per level, final milestone L80. Saved result_amount=0 is not tooltip output. RegulatorT19 is L4, costs 5e156 Time +10 DenseContainerT19 +5 StabilizerT19; NanoFluidT19 L3, costs 5e156 Time +10 VoidResistorT19 +5 StabilizerT19. Their precise unlock milestones for Relay/Serum are not established by this snapshot.

Shared Relay/Serum milestones (rounded tooltip values):
- Time reductions at L5/10/20/30/40/50/60/65/70/80: 6e156, 4.8e156, 3.84e156, 3.07e156, 2.46e156, 3.28e156, 2.18e156, 1.46e156, 9.71e155, 9.71e155 respectively.
- Ingredient reduction -3 at L25 and L45 (10 -> 7 -> 4).
- Output per craft +1 at L15/35/55, +2 at L75; cumulative versus incremental semantics not yet verified.
- Relay L27 unlocks ControlSurfaceT19; Serum L27 unlocks LiminalTinctureT19. Both downstream recipes currently locked at L0, next_level_at 30; cost 2e158 Time plus 30 of RelayT19 or SerumT19 respectively, directly decoded. Their own tooltip milestones not yet observed.
- At capture, one Synth predicts L1 in 6:35 (300 ingredients), L27 in 5:27:55, L80 in 3d 16:38:44 (8.27e5 ingredients). Dynamic estimates, not static recipe data.
No SQL or application changes.


### T19 Regulator and Nano Fluid tooltip verification (2026-12-11)
Screenshots 094613 and 094631 establish RegulatorT19 L5 (current time 4e156) and NanoFluidT19 L3 (current time 5e156). Initial time 5e156 both; ingredients respectively 10 DenseContainerT19 or 10 VoidResistorT19 plus 5 StabilizerT19, as previously decoded. Both output 1 initially, XP/craft 1, +400 Fixture Speed per level, final milestone L80. L2 unlocks RelayT19 (Regulator) or SerumT19 (Nano Fluid), resolving previous unknown upstream unlock levels. Both tooltips list CombinationMaterialT19 unlock at L37. Player confirms OR semantics: RegulatorT19 level >= 37 OR NanoFluidT19 level >= 37 is sufficient. Unlock dependencies are separate from crafting ingredient dependencies. Time reductions L5/10/20/25/30/45/50/65/70/80: 1e156, 8e155, 6.40e155, 5.12e155, 4.10e155, 5.46e155, 3.64e155, 2.43e155, 1.62e155, 1.62e155 (rounded). Ingredient reductions at L15/35/55: -2 primary and -1 Stabilizer each, yielding 10/5 -> 8/4 -> 6/3 -> 4/2. Output tooltip +1 at L40/60/75; cumulative versus incremental interpretation remains open. Regulator L5 time confirms first 20% reduction. No SQL or application changes.


### T18 Titan Synth dependency chart (2026-12-11)
Player supplied a reference chart titled USI Titan Synth Chart (image 094800). Chart distinguishes material unlocks (solid red), material creation requirements (dashed red), module unlocks (solid blue), and module creation requirements (dashed blue). It states Combination Material makes itself and preceding materials infinite, and Super Material makes itself and remaining preceding materials infinite. These are chart-derived mechanics; exact trigger, affected material IDs, save representation, and applicability to other tiers need verification. Proposed simulator design: distinguish infinite availability from finite inventory, omit supply crafting for infinite ingredients, and retain recipe mastery as separate progression. Do not infer exact module mappings or quantities from unlabeled icons alone. Chart labels sector 150 as the initial T18 entry gate, not a gate on subsequent recipes.


### Unattended T19 progression (2026-12-11)
Paired exports 094427→161929, 23697.965s, player reports no manual changes. ResearchAssistor T1 L10→T2 L8, AdaptationEngine T1 L10→T2 L7, both inactive at endpoints. Auto-crafting selection ResearchAssistor→AdaptationEngine. Recipe selection RelayT19→SerumT19. CombinationMaterialT19, ControlSurfaceT19, LiminalTinctureT19 unlock at L0. Regulator L4→60 (output 2), NanoFluid L3→59 (output 1), both ingredients 4 primary +2 Stabilizer. Relay/Serum L0→41, saved output 2, ingredient cost 7, time 9.8304e156. These output values support cumulative tooltip milestones (not additive +1 at every listed milestone): Relay/Serum L41 output 2, Regulator L60 output 2; exact semantics need more checkpoints. Combination Material costs 2e158 +200 each Regulator/NanoFluid, still L0. Locked downstream recipes: MachGear 8e158 +30 ControlSurface; GrowthPlating 8e158 +30 LiminalTincture; Sensor 2e159 +30 ControlSurface; CryogenicModulator 2e159 +30 LiminalTincture; VeilRefractor 8e159 +20 Sensor +10 MachGear; GravityPlate 8e159 +20 CryogenicModulator +10 GrowthPlating; SuperMaterial 1e161 +5000 each VeilRefractor/GravityPlate (all T19). Exact unlock levels not established. No SQL/application changes.


### T19 Combination Material, Control Surface and Liminal Tincture tooltips (2026-12-11)
Screenshots 163859/163933/163955/164511: CombinationMaterialT19 initial time 2e158, 200 Regulator +200 Nano Fluid, output 1, XP/craft 1, mastery cap 1, 100 crafts/20,000 each ingredient. No per-level Fixture Speed bonus displayed. L1 lists eleven Infinite Resource Production effects, ten with material icons and one without a visible icon. Exact affected IDs and self effect require before/after save verification. One Synth tooltip 1:06:36, four Synths 0:16:37, player confirms estimates omit upstream production. ControlSurfaceT19 and LiminalTinctureT19 L0, cap80, output1, XP/craft1, +400 Fixture Speed/level, initial 2e158 +30 Relay/Serum respectively; L1 requires 30 crafts/900 ingredients. L2 unlock MachGear/GrowthPlating respectively, L17 unlock Sensor/CryogenicModulator respectively. Shared time reductions L5/10/20/30/40/50/60/70/80: 4e157,3.2e157,2.56e157,2.05e157,1.64e157,2.18e157,1.46e157,9.71e156,9.71e156. Ingredient reductions -6 at L25/45/65 (30→24→18→12). Output tooltip +1 at L15/35/55 and +2 at L75, semantics pending. No SQL/application changes.


### Combination Material production checkpoint (2026-12-11 164833 screenshot)
CombinationMaterialT19 L0 XP11/100, remaining 89 crafts requiring 17800 each Regulator and Nano Fluid before inventory deductions. Recipe cards show Regulator 85/200 and Nano Fluid 3/200; sidebar Regulator 91 and Nano Fluid 3, indicating UI snapshot values may differ during active production. Regulator L61 XP3789/3892, Nano Fluid L60 XP2529/3892; both time 7.28e155, primary ingredient 4 and Stabilizer 2. Stabilizer L71 XP580/8758, Dense Container L71 XP3931/8758, Void Resistor L70 XP5901/8758; all time 3.24e154. Focuser/Housing L77 XP598/13137 and 367/13137 respectively, time 5.18e153. Titan Alloy, Dense Alloy, Circuitry, Booster, Hardened Processor L80. Relay L44 XP132/769, Serum L41 XP245/769, both time 9.83e156 and 7 parent ingredients. Control Surface/Liminal Tincture L0 XP0/30. Max mastery shown separately from inventory; do not infer infinity from max alone. Capture supports need for partial XP and coherent inventory snapshots in dependency simulation. No elapsed-rate inference from screenshot alone.


### Smarter Crafting slot checkpoint (2026-12-11 16:49:19.331 UTC)
Directly decoded export 164924: 3258 records, 304 unique top-level keys. Synth1–4 all on/synthing, smart_recipe_load CombinationMaterialT19; selected_recipe CombinationMaterialT19 for slots 1,2,4, RegulatorT19 for slot 3. Per-slot progress/progress_needed respectively 2.8976144092179983e157/2e158, 1.8815699959083528e158/2e158, 7.473109599907813e154/7.281777777777779e155, 1.1344785968197629e158/2e158. AISynthSmartCraft1–4 amount_purchased=1 each. Combination XP18/100; inventory 131 Regulator,4 NanoFluid,18 Combination. Regulator L62 XP377/3892, NanoFluid L60 XP2996/3892, both result_amount2. `infinite_resources` contains no T19 IDs despite five L80 recipes, confirming max mastery does not by itself grant infinite materials. Use explicit infinite_resources membership. Actual slot assignment distinct from goal; exact scheduler and ingredient reservation timing still unknown. No SQL/application changes.


### Combination Material paired progression checkpoint (2026-12-11)
Directly decoded 164924→165252 exports, 195.776s embedded elapsed time. Combination mastery XP18→31/100; Regulator L62 XP377→1210 (+833 crafts); Nano Fluid L60 XP2996→3863 (+867); Dense Container L71 XP4562→5795 (+1233); Void Resistor L70 XP6535→7591 (+1056); Stabilizer L71 XP1193→2236 (+1043). No mastery level changes for these five upstream recipes. Total 5032 upstream crafts across these five alone; attribution to target is consistent with selected goals but inventory changes and in-flight crafts must be accounted for. All four smart goals remain CombinationMaterialT19; actual slot assignments changed from Combination/Combination/Regulator/Combination to Combination/Combination/Combination/DenseContainer. Observed target rate 13 crafts/195.776s; linear projection 1505.97s for 100 crafts versus original direct tooltip 997s, not measured full-run duration. Synth Growth inactive both endpoints; other speed changes not isolated. No SQL/application changes.


### Combination Material 67% checkpoint (2026-12-11)
Directly decoded 165252 and 170153 exports (3258 records each), embedded timestamps 1797007955.107 and 1797008505.297, elapsed 550.190s. Combination XP31→67/100, 36 crafts, 15.2831s/craft. Regulator L62 XP1210→3600 (2390 crafts); NanoFluid L60 XP3863→L61 XP2314 (2343); DenseContainer L71 XP5795→L72 XP155 (3118); VoidResistor L70 XP7591→L71 XP2000 (3167); Stabilizer L71 XP2236→5454 (3218). Five upstream recipes total 14236 crafts, accounting for XP rollover at observed thresholds 3892/8758. Inventory Regulator 30→200, NanoFluid 5→34; no T19 infinite_resources entries at either endpoint. Remaining gross demand 6600 each. Combined prior 18→67 checkpoints 49 crafts over 745.966s, 15.2238s/craft, projected full run 1522.38s vs direct tooltip 997s; extrapolation only, not actual full run. No SQL/application changes.


### Combination Material 95% checkpoint (2026-12-11)
Decoded 170915 export: 3258 records, 304 unique keys, timestamp 1797008951.229. Combination L0 XP95/100, inventory95; no T19 infinite_resources entries. Relative to documented 170153 checkpoint (XP67, timestamp1797008505.297), 28 crafts in 445.932s, 15.9261s/craft. Regulator L63 XP1635/3892 inventory181; NanoFluid L62 XP345/3892 inventory3; both output2 and unchanged costs 7.281777777777779e155 plus 4 primary and 2 Stabilizer. DenseContainer L72 XP2665/8758; VoidResistor L71 XP4583/8758; Stabilizer L71 XP7968/8758. Five target crafts remain, gross demand1000 each parent before accounting for in-flight crafts. Full-run projection remains extrapolation, not measured duration. No SQL/application changes.


### T19 Combination Material completion (2026-12-11)
Directly compared exports 170915 and 171039 (3258 records, 304 unique keys in final). Embedded timestamps 1797008951.229 and 1797009033.593, interval 82.364s. CombinationMaterialT19 L0 XP95/100 -> L1 XP0 next_level_at=-1. Exactly eleven T19 entries added to infinite_resources: TitanAlloyT19, DenseAlloyT19, FocuserT19, BoosterT19, CircuitryT19, HardenedProcessorT19, HousingT19, StabilizerT19, VoidResistorT19, DenseContainerT19, CombinationMaterialT19. RegulatorT19 and NanoFluidT19 remain finite, despite being immediate ingredients; their own inputs are now infinite. Preserve explicit per-milestone affected IDs, not recursive closure of dependencies. Mastery remains independent: Stabilizer L71, Void Resistor L71, Dense Container L72 at completion. Final slot goals/actuals: slots1/2 Combination, slots3/4 Focuser; reason for goal change not established. Final five crafts completed within 82.364s, versus prior 79.63s projection. From documented 18-craft checkpoint timestamp1797007759.331 to completed export elapsed1274.262s for remaining82 crafts, implying extrapolated 1553.98s (~25m54s) full run, not measured exact duration; direct tooltip 997s already exceeded by partial interval alone. Completion instant and starting timestamp not isolated. No SQL/application changes.


### Post-Combination Material interface (2026-12-11)
Screenshot 171158 shows infinite T19 materials omitted from visible inventory sidebar, ingredient availability displayed as infinity, and fully mastered infinite recipes absent from selection grid. Infinite but incompletely mastered Stabilizer L75 XP6669/13137, Void Resistor L71 XP5063/8758, Dense Container L72 XP3064/8758 remain selectable for mastery. Regulator L63 XP1908/3892 and Nano Fluid L62 XP678/3892 have all inputs infinite; both retain finite output inventories. Relay L44, Serum L41, Control Surface/Liminal Tincture L0 remain visible. Treat recipe visibility separately from unlock, mastery and infinite inventory state. Observed UI behavior, not proof of universal filtering predicate across settings. No SQL/application changes.


### Completed recipe filter and direct mastery throughput (2026-12-11)
Player approved Show completed recipes toggle; proposed default off, hide only fully mastered infinite recipes from normal selection view, retain definitions and state for calculation/dependency inspection. Presentation only, identical guest/auth behavior. Screenshot 171439 shows all four Synths crafting infinite Void Resistor L75 XP11293/13137, live Synth Speed 5.02e156, displayed cost 3.24e154 and 155 completions/s independently per slot, consistent with speed/cost per slot, aggregate ~620/s. Decoded 171448 (3258 records, 304 keys, timestamp1797009283.769) confirms all four selected_recipe and smart_recipe_load VoidResistorT19, all on/synthing. Void Resistor L76 XP6190/13137, exact time cost3.2363456790123463e154; Focuser, Housing and Stabilizer now L80. Eleven T19 infinite flags unchanged. Screenshot active modules6/7, queue disabled, show Alien Synth enabled. Exact output quantity interpretation of result_amount remains to verify (Combination Material base output1 despite result_amount0). No SQL/application changes.


### Output milestone semantics correction (2026-12-11)
Screenshot 171726 shows DenseContainerT19 tooltip at L75 with Output 4, XP Per Craft 1, and additive +1 output milestones L40/L60/L75. Thus output = base output 1 + cumulative milestone increments (1/2/3/4 across L0–39/40–59/60–74/75–80). Direct reinspection of 171448 save confirms DenseContainerT19 L72 result_amount=2, consistent with bonus-only storage; L75 paired save not yet available. Earlier checkpoint descriptions interpreting result_amount=2 as total output should instead use 3 for these base-one recipes; revise inventory calculations accordingly. Craft completions and mastery XP are independent of material output. Infinite supply does not prevent further mastery crafting. No SQL/application changes.


### Matched mastery output mapping verification (2026-12-11)
Directly decoded 171852 export: 3258 records, 304 unique top-level keys, embedded timestamp 1797009522.896. RegulatorT19 recipes_load level63, result_amount2, num_crafted_this_level2492, next_level_at3892, cost Time7.281777777777779e155 +4 DenseContainerT19 +2 StabilizerT19. Screenshot 171909 tooltip at matching L63 explicitly Output3, XP/craft1, same rounded cost and ingredients. This confirms result_amount is additional output rather than total for this base-one recipe. Use static base_output + saved result_amount, or base_output + sum of earned output milestones for simulated states; do not add both bonus sources. NanoFluidT19 L62 result_amount2; DenseContainerT19 L80 result_amount3; CombinationMaterialT19 L1 result_amount0, consistent with respective inferred totals3/4/1. Screenshot XP differs from earlier export due to elapsed crafting; mastery matches. Earlier checkpoint output counts that used result_amount directly are superseded. Static base output should be stored in Supabase recipe definitions; no SQL/application changes performed. Other recipe families with different base outputs should be validated independently.


### Control Surface baseline and ingredient reservation (2026-12-11)
Decoded 172500 export: 3258 records, 304 unique keys, timestamp1797009895.175. ControlSurfaceT19 L0 XP0/30 result_amount0, cost2e158 +30 Relay, inventory0. Matching screenshot 172452 shows output1, XP/craft1, live speed5.03e156 and all four Synths targeting and actually crafting Control Surface. Slots1–3 progress1.4465319684190888e158, slot4 1.448208792020865e158, each needed2e158. Relay inventory6464 versus earlier screenshot6584, difference120 exactly four craft inputs despite zero completed crafts: strong evidence of ingredient deduction at craft start, not completion; cancellation/refund behavior unverified, other consumption not independently isolated. Avoid charging already reserved inputs twice when importing active crafts. Relay L44 XP132/769 result_amount2, Regulator L66 XP453/5839 result_amount2 inventory36504, cost4.85451851851852e155. MachGear and Sensor remain locked. Tooltip direct L1 4:58, L2 9:56, L15 1:30:42, L17 1:52:07 with four slots. Output milestone +2 at L75 remains to observe; expected cumulative total6. No SQL/application changes.


### Control Surface paired reservation and throughput verification
Directly decoded 172500 and 172546 exports, each 3258 records/304 unique keys. Embedded timestamps 1797009895.175 and 1797009941.138 (45.963s). ControlSurfaceT19 L0 XP0→4, inventory0→4, result_amount0 unchanged. Relay inventory6464→6344, Relay mastery L44 XP132 unchanged. All four slots retain ControlSurfaceT19 goal and actual recipe; slot1 progress1.4465319684190888e158→1.7585920210918236e158, one completed craft at cost2e158. Effective work rate (cost + final progress - initial progress)/elapsed =5.030263587391456e156, matches live speed5.03e156. Combined with original inventory6584, eight starts and four completions account for 240 Relay deducted, confirming upfront reservation under uninterrupted crafting. Tooltip at XP4 displays 780 Relay for remaining26 completions, including four already reserved; actual additional requirement660 for 22 unstarted crafts if stopping exactly at 30. Tooltip direct ETA 4:18 ignores partial craft progress. Cancellation/refund and simultaneous threshold overshoot remain untested.


### Craft cancellation refund (2026-12-11)
Player explicitly confirms cancelling an in-progress Synth craft refunds its ingredients. Combined with paired Control Surface reservation evidence, model deduction at start, output and mastery XP on completion, and refund of reserved finite ingredients on cancellation. Track reservation independently per slot; do not deduct inputs again when importing active crafts. Cancellation refund confirmed by player report, not independently measured in paired exports. Whether partial work is discarded or retained, and whether changing goals always cancels an active craft, remain unverified. No SQL/application changes.


### Manual goal switch cancellation semantics (2026-12-11)
Player explicitly confirms changing the selected Synth production goal immediately cancels the active craft, refunds its ingredients and discards accumulated craft progress. Supersedes the open cancellation questions above. No output or mastery XP from incomplete cancelled craft. Model manual goal switching as cancellation/refund/reset followed by scheduling the new goal, with per-slot reservations and lost invested work as an optimisation cost. Player-confirmed, not independently measured in paired saves. Do not assume automatic Smarter Crafting reassignment uses identical cancellation semantics without evidence. No SQL/application changes.


### T19 Mach Gear and Growth Plating (2026-12-11)
Screenshots 195542/195602 and decoded 195710 export (3258 records, 304 unique keys, timestamp1797019025.34). MachGearT19 and GrowthPlatingT19 unlocked L0 XP0/30, result_amount0, initial exact saved time8.000000000000001e158, 30 ControlSurfaceT19 or LiminalTinctureT19 respectively. Base output1, XP/craft1, +400 Fixture Speed/level, max80. Time cost reductions at L5/10/20/30/40/50/60/70/80: 1.60e158,1.28e158,1.02e158,8.19e157,6.55e157,8.74e157,5.83e157,3.88e157,3.88e157 (rounded tooltip). Ingredient -6 at L25/45/65, output +1 L15/35/55 and +2 L75. No further recipe unlock milestones displayed. One-slot tooltip L1 1:19:20, L80 53d14:19:49, excludes upstream production. Parent state: ControlSurface L12 XP21/68 cost1.2800000000000002e158+30 Relay; LiminalTincture L5 XP33/45 cost1.6000000000000002e158+30 Serum. Sensor/CryogenicModulator remain locked L0, cost2.0000000000000002e159+30 respective parent. All four Synths target and actually craft GrowthPlating, ~13.15% work progress each, XP0. Sector167B distance135975.668670835. No SQL/application changes.


### T19 Cryogenic Modulator unlock (2026-12-11)
Player tooltip 225427 and decoded 225517 export (3258 JSON records): recipes_load.CryogenicModulatorT19 unlocked L0 XP0/30, result_amount0, exact time cost2.0000000000000002e159 and 30 LiminalTinctureT19. Parent LiminalTinctureT19 L17 XP29/101, result_amount1; consistent with unlock at L17. Base output1, XP/craft1, +400 Fixture Speed per level, max80. Unlocks Mastery Imbuer module at L1 and Gravity Plate recipe at L37. GravityPlateT19 remains locked L0, cost8.000000000000001e159 +20 CryogenicModulatorT19 +10 GrowthPlatingT19. Time reductions at L5/10/20/30/40/50/60/70/80: 4e158,3.2e158,2.56e158,2.05e158,1.64e158,2.18e158,1.46e158,9.71e157,9.71e157 (rounded tooltip). Ingredient reductions -6 L25/45/65; output increments +1 L15/35/55 and +2 L75. Tooltip one-slot L1 44:17, L37 3d00:56:42, L80 29d22:07:41, at current speed, not including upstream production. Mastery Imbuer stats not established by this evidence. No SQL/application changes.


### T18 first seven recipe tooltips and initial T1 module creation costs (2026-12-12 local)
Screenshots 031209–031756 establish Titan Alloy initial time1e147, no ingredients, L2 unlock Dense Alloy/Circuitry; time reductions L5/10/20/30/40/50/60/70/80 amounts 2e146,1.6e146,1.28e146,1.02e146,1.37e146,9.10e145,6.07e145,4.05e145,4.05e145; output increments +1 L37 and +2 L75. Dense Alloy/Circuitry initial time2e147 +5 Titan Alloy; L2 Dense unlocks Focuser/Booster and Damage/Shield Amplifiers, Circuitry unlocks Hardened Processor/Housing and Compute Throughputter/Fixture Fixer. Focuser/Booster/Hardened Processor/Housing initial time8e147 +5 respective parent (Dense Alloy for first two, Circuitry for latter two). L27 unlocks Stabilizer/Void Resistor/Dense Container/Stabilizer respectively. Six nonroot recipes share time reduction milestones L5/10/20/25/30/45/50/65/70/80; Dense/Circuitry amounts 4e146,3.2e146,2.56e146,2.05e146,1.64e146,2.18e146,1.46e146,9.71e145,6.47e145,6.47e145; other four amounts 1.6e147,1.28e147,1.02e147,8.19e146,6.55e146,8.74e146,5.83e146,3.88e146,2.59e146,2.59e146. Ingredient reductions -1 at L15/35/55; output +1 at L40/60/75. All seven cap80, initial output1, XP/craft1, +100 Fixture Speed per mastery level. Time amounts rounded UI. Nonroot initial L1 requires30 crafts (150 ingredients). Screenshot 032147 shows initial T1 module creation costs: Damage Amplifier 6 Dense Alloy +3 Focuser; Shield Amplifier 6 Dense Alloy +3 Booster; Compute Throughputter 6 Circuitry +3 Hardened Processor; Fixture Fixer 6 Circuitry +3 Housing (all T18 ingredients). Initial creation costs only, not subsequent level upgrades. No SQL/application changes.


### T18 Stabilizer, Void Resistor and Dense Container (2026-12-12 local)
Screenshots 032336/032353/032410 establish shared cap80, XP/craft1, +100 Fixture Speed per level, initial output1 (Stabilizer inferred from L51 output2 and L40 +1). Initial time5e148 directly shown for Void Resistor/Dense Container, inferred for Stabilizer from common reductions and L51 time7.28e147. Initial ingredients Stabilizer 10 Housing +10 Focuser (reconstructed from L51 6 each and two -2 reductions); Void Resistor 20 Booster; Dense Container 20 Hardened Processor. Shared time reductions L5/10/20/25/30/45/50/65/70/80 amounts1e148,8e147,6.4e147,5.12e147,4.10e147,5.46e147,3.64e147,2.43e147,1.62e147,1.62e147 (rounded UI). Ingredient reductions L15/35/55: -2 each Stabilizer ingredient, -4 single ingredient for others. Output increments +1 L40/60/75. Void Resistor L1 unlock Overdrive Booster module, L27 Nano Fluid; Dense Container L1 unlock Parts Refiner module, L27 Regulator; Stabilizer no unlocks shown. Void Resistor/Dense Container L1 require30 crafts (600 ingredients). Ten of twenty T18 recipe tooltip schedules now collected. No SQL/application changes.


### T18 Nano Fluid, Regulator and additional T1 module costs (2026-12-12 local)
Screenshots 032552/032649 show both recipes at L0, initial time5e149, output1, XP/craft1, L1 requires30 crafts, cap80, +100 Fixture Speed per level. Nano Fluid consumes10 Void Resistor +5 Stabilizer, Regulator consumes10 Dense Container +5 Stabilizer. L2 unlock Serum/Relay respectively, both list Combination Material unlock L37 (OR semantics consistent with prior player-confirmed T19 rule, not separately tested here for T18). Shared time reductions L5/10/20/25/30/45/50/65/70/80: 1e149,8e148,6.4e148,5.12e148,4.10e148,5.46e148,3.64e148,2.43e148,1.62e148,1.62e148 (rounded UI). Ingredient reductions L15/35/55 each -2 primary and -1 Stabilizer, final4/2. Output increments +1 L40/60/75. Screenshot 032712 confirms additional T1 L0->1 module costs Overdrive Booster6 Void Resistor +3 Stabilizer, Parts Refiner6 Dense Container +3 Stabilizer; previous four unchanged. Six initial module costs and 12/20 recipe tooltips collected. Subsequent module upgrade costs not inferred. No SQL/application changes.


### T18 Relay and Combination Material (2026-12-12 local)
Screenshots 032823/032838: Relay L0 initial time3e150 +10 Regulator, output1, XP/craft1, L1 requires30 crafts, cap80, +100 Fixture Speed/level. L1 unlock Research Assistor (tooltip spelling), L27 Control Surface. Time reductions L5/10/20/30/40/50/60/65/70/80: 6e149,4.8e149,3.84e149,3.07e149,2.46e149,3.28e149,2.18e149,1.46e149,9.71e148,9.71e148 (rounded). Ingredient -3 at L25/45; output tooltip +1 L15/35/55, +2 L75. Combination Material initial time2e151 +200 Regulator +200 Nano Fluid, output1 XP/craft1, cap1, 100 crafts requiring 20000 each ingredient gross. No fixture speed reward shown. L1 lists infinite production for Titan Alloy, Dense Alloy, Focuser, Booster, Circuitry, Hardened Processor, Housing, Stabilizer, Void Resistor, Dense Container, plus one iconless entry consistent with self (T19 self verified; T18 save membership not checked here). Neither Regulator nor Nano Fluid listed. 14/20 T18 tooltips collected; remaining Serum, Control Surface, Liminal Tincture, Mach Gear, Growth Plating, Super Material. No SQL/application changes.


### T18 Serum, Control Surface, Liminal Tincture, Mach Gear and Growth Plating (2026-12-12 local)
Screenshots 032931/033132/033338/033448/033504 show all five L0, output1, XP/craft1, L1 requires30 crafts, cap80, +100 Fixture Speed/level. Serum initial3e150 +10 Nano Fluid, L1 unlock Adaptation Engine, L27 Liminal Tincture. Control Surface/Liminal Tincture initial2e151 +30 Relay/Serum respectively, L2 unlock Mach Gear/Growth Plating respectively. Mach Gear/Growth Plating initial8e151 +30 Control Surface/Liminal Tincture respectively; BOTH list L1 unlock Synth Speeder and L80 unlock Super Material; OR/AND activation not independently tested in these screenshots. Serum time reduction schedule identical to Relay: L5/10/20/30/40/50/60/65/70/80 amounts6e149,4.8e149,3.84e149,3.07e149,2.46e149,3.28e149,2.18e149,1.46e149,9.71e148,9.71e148. Control Surface/Liminal Tincture time reductions L5/10/20/30/40/50/60/70/80: 4e150,3.2e150,2.56e150,2.05e150,1.64e150,2.18e150,1.46e150,9.71e149,9.71e149. Mach Gear/Growth Plating time reductions L5/10/20/30/40/50/60/70: 1.6e151,1.28e151,1.02e151,8.19e150,6.55e150,8.74e150,5.83e150,3.88e150; importantly NO L80 time reduction listed, replaced by Super Material unlock. All amounts rounded UI. Serum ingredient -3 at L25/45; other four -6 L25/45/65. All five output tooltip +1 L15/35/55 and +2 L75; final output6 predicted if increments cumulative, not directly verified at L75. T18 tooltip coverage19/20; Super Material outstanding. No SQL/application changes.


### Recipe unlock OR rule and additional T1 module costs (2026-12-12 local)
Player explicitly confirms multiple recipe unlock paths always use OR semantics, superseding prior uncertainty for T18 Stabilizer (Focuser L27 OR Housing L27), Combination Material (Regulator L37 OR Nano Fluid L37), and Super Material (Mach Gear L80 OR Growth Plating L80). Crafting ingredient requirements remain AND. This confirmation specifically concerns recipes; do not automatically extend it to module unlock conditions without evidence. Screenshot 033625 confirms initial T1 L0->1 Research Assistor costs 6 Relay +3 Regulator, Adaptation Engine costs 6 Serum +3 Nano Fluid (T18). Previous six initial module costs unchanged. Eight initial module costs now captured; Synth Speeder cost outstanding. No SQL/application changes.


### Module unlock OR rule and final T18 initial module cost (2026-12-12 local)
Player explicitly confirms module unlocks also use OR semantics, superseding earlier uncertainty. Alternative recipe and module unlock paths use OR, crafting ingredient requirements use AND. Screenshot 034019 confirms Synth Speeder T1 L0->1 costs 6 Growth Plating +6 Mach Gear (T18), unlike the other eight initial modules' 6:3 ratios. Unlock Mach Gear L1 OR Growth Plating L1. All nine T18 initial module creation costs now collected; later module upgrade costs and scaling remain separate. T18 recipe tooltip coverage remains 19/20 (Super Material outstanding). No SQL/application changes.


### T1 module level 1 to 2 costs (2026-12-12 local)
Screenshot 034218 shows all nine modules at T1 L1, next upgrade L1->2. Same T18 ingredient identities as creation costs. Damage Amplifier, Shield Amplifier, Compute Throughputter, Overdrive Booster, Parts Refiner, Fixture Fixer each 12 primary +6 secondary (twice initial 6/3). Research Assistor and Adaptation Engine each 18 primary +9 secondary (three times initial 6/3). Synth Speeder 18 Growth Plating +18 Mach Gear (three times initial 6/6). Both active and inactive modules display upgrade costs; no activation requirement inferred. Two observations per module insufficient to distinguish linear from exponential or other scaling. Next L2->3 costs would distinguish simple exponential predictions 24/12,54/27,54/54 from linear predictions 18/9,30/15,30/30 respectively. No SQL/application changes.


### T1 module level 2 to 3 costs (2026-12-12 local)
Screenshot 034417 confirms L2->3 costs for Damage Amplifier, Shield Amplifier, Compute Throughputter, Overdrive Booster, Parts Refiner and Fixture Fixer each 24 primary +12 secondary; Research Assistor and Adaptation Engine each 54 primary +27 secondary. Together with prior L0 and L1 costs these corroborate exponential cost formulas C(L)=C0*2^L and C(L)=C0*3^L respectively over current levels 0–2. Synth Speeder remains L1 with 18 Growth Plating +18 Mach Gear next cost, so factor3 remains candidate for that module. Higher levels and tier transitions remain untested; do not assume universal scaling across tiers. No SQL/application changes.


### Synth Speeder T1 cost scaling corroboration (2026-12-12 local)
Screenshot 034526 shows Synth Speeder L2->3 costs 54 Growth Plating +54 Mach Gear, completing three consecutive observations (6/6,18/18,54/54). All nine T1 modules now corroborate C(L)=C0*r^L for current levels 0–2, with r=2 for six early modules and r=3 for Research Assistor, Adaptation Engine and Synth Speeder. Predicted L9->10 costs 3072/1536,118098/59049,118098/118098 respectively, pending higher-level validation. Screenshot also shows active modules4/5, but cause of capacity increase not isolated. No SQL/application changes.


### Active Module Slots breakdown (2026-12-12 local)
Player live extract: base3; Titan Synth Titan Modules flat -14; Alien Synth Veil Concentrate +1; 11x Synth Active Module Slot +11; Senectus +1; Crew Mastery Module Mastery +1; Crew Mastery 2 Module Mastery +1; Splicing Humanity Module Slot +1. Net flat +2, total5. Capacity is a derived integer stat, not fixed at four; preserve negative Titan contribution and prior-era positive effects. This snapshot does not isolate which source changed between earlier 4-slot and 5-slot screenshots or establish exact source activation/save mappings. No SQL/application changes.


### Module capacity increase attribution
Player confirms the observed increase from four to five active module slots came from Senectus automatically levelling in the background. Supersedes the earlier unresolved attribution. Warp progression can change module capacity during Synth focus; simulator should recalculate capacity when the relevant Warp upgrade becomes effective. Exact node save identifier and acquisition threshold not independently checked here. No SQL/application changes.


### T1 module level 3 to 4 cost validation (2026-12-12 local)
Screenshot 034942 confirms all nine modules at L3: six early modules next cost48/24, Synth Speeder162/162, Research Assistor and Adaptation Engine162/81, using previously mapped T18 ingredients. All four observations at current levels0–3 match C(L)=C0*r^L, r2 or3 as previously assigned. Predicted cumulative creation through L10 costs C0*(r^10-1)/(r-1): early modules each6138/3069, Research and Adaptation each177144/88572, Synth Speeder177144/177144. These totals are extrapolations pending higher-level validation. Active modules5/5, with Synth Speeder active alongside Damage, Shield, Compute and Overdrive. No SQL/application changes.


### T1 module level 4 to 5 checkpoint (2026-12-12 local)
Screenshot 035031 confirms six early modules at L4 next cost96/48, Research Assistor and Adaptation Engine at L4 next cost486/243. Synth Speeder remains L3 with next cost162/162. All observed costs match previously documented exponential models; Synth Speeder L4->5 predicted486/486, not yet observed. No SQL/application changes.


### T1 upper-level cost validation (2026-12-12 local)
Screenshot 035351 confirms all six early modules L9->10 exact displayed costs3072/1536, matching 6*2^9 and 3*2^9. Research Assistor L9->10 displays1.18e5/5.90e4, matching predicted118098/59049 within rounding. Adaptation Engine L8->9 displays3.94e4/1.97e4, matching39366/19683 within rounding. Synth Speeder remains L3 next162/162. All observations corroborate assigned exponential T1 cost models. Upper-end evidence for six early modules and Research Assistor, near-upper-end for Adaptation Engine; Synth Speeder higher levels remain extrapolated. Tier transition and T2 costs outstanding. No SQL/application changes.


### T1 to T2 module transition costs (2026-12-12 local)
Screenshot 035632 shows eight modules with TIER+ action after T1 L10. All eight require 6 primary +3 secondary of the corresponding T19 materials: Damage Dense Alloy/Focuser, Shield Dense Alloy/Booster, Compute Circuitry/Hardened Processor, Overdrive Void Resistor/Stabilizer, Parts Dense Container/Stabilizer, Fixture Circuitry/Housing, Research Relay/Regulator, Adaptation Serum/Nano Fluid. This confirms cost quantities reset on transition and ingredient tier advances. Synth Speeder remains T1 L3 next162/162 T18, transition unobserved. Model tier-specific initial ingredient requirements and scaling with exponent zero for entry into target tier; T2 within-tier scaling not yet observed. No SQL/application changes.


### Synth Speeder upper-level T1 cost validation (2026-12-12 local)
Screenshot 042714 shows Synth Speeder T1 L9->10 requiring 1.18e5 each Growth Plating and Mach Gear (T18), consistent with predicted exact quantities 6*3^9=118098 each. Together with earlier checkpoints this supplies upper-level evidence for all nine T1 modules (Adaptation Engine previously L8->9). Other eight modules show TIER+ and unchanged T19 entry costs6/3. Active module capacity now6/6; cause of increase not isolated. Synth Speeder T2 entry cost remains unobserved. No SQL/application changes.


### Sixth active module slot attribution (2026-12-12 local)
Player stat extract confirms capacity6 versus prior5, with all previous flat contributions unchanged and new Research: Module Slot +1. Base3 and net flat+3. Existing systems/research.md identifies Module Slot among Fundamental Research rewards; exact threshold and save key not established in this pass. Fifth slot previously attributed to Senectus. No SQL/application changes.


### T18 Super Material and final T2 module entry cost (2026-12-12 local)
Screenshot 042943 confirms Synth Speeder T1 L10 TIER+ requires 6 Growth Plating +6 Mach Gear of T19, completing all nine T2 entry cost observations. Screenshot 043238 shows SuperMaterialT18 L0, initial time1e153, 5000 Mach Gear +5000 Growth Plating per craft, output1, XP/craft1, cap1, 100 crafts requiring500000 each ingredient gross. No Fixture Speed reward listed. Unlock Mach Gear L80 OR Growth Plating L80 per confirmed recipe OR rule. L1 infinite production explicitly lists Regulator, Nano Fluid, Relay, Serum, Control Surface, Liminal Tincture, Mach Gear, Growth Plating, plus ninth iconless entry consistent with self; exact T18 infinite_resources membership remains to verify. L1 also unlocks T19 Titan Alloy. Direct tooltip ETA38s at capture excludes upstream crafting; not a static cost or complete dependency ETA. T18 tooltip collection now20/20, initial T1 and T2 module costs9/9 each. Remaining work exact XP curves, unrounded cost reduction constants, infinity save reconciliation, T2 within-tier and T3 cost evidence, static DB population. No SQL/application changes.


### Initial T2 within-tier module cost observations (2026-12-12 local)
Screenshot 045947 confirms T2 Damage Amplifier and Shield Amplifier L1->2 each12 Dense Alloy +6 respective Focuser/Booster; Fixture Fixer L1->2 12 Circuitry +6 Housing; Compute Throughputter L2->3 24 Circuitry +12 Hardened Processor (all T19). These match T1 factor2 cost model with reset entry quantities6/3. Other five modules remain T1 L10 with TIER+ entry costs unchanged; their T2 within-tier scaling is not observed. Four T2 module curves have supporting evidence, not full upper-level validation. No SQL/application changes.
