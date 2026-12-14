# Compute / Strata

**Documentation status:** Initial source-grounded outline. **Formula verification:** Incomplete.

**Primary reference:** [Unnamed Space Idle Wiki — Compute / Strata](https://spaceidle.game-vault.net/wiki/Compute). Additional observations come from the player's saved-game and bonus snapshots.

## Game mechanics

The wiki describes Compute as a progression system based on **allocating Compute Power across bars**, with Compute Speed changing the throughput each bar receives. Completed bars grant Compute Levels, whose gains may be modified separately. The wiki also describes **Strata Growths**, so the stat mapping should not collapse Compute Power, Compute Speed, Compute Throughput, and Strata Growth into one number.

## Calculator boundary

Import purchased Compute and Strata levels, bar state, allocations and related progression from the save; verify the precise JSON fields before implementing. Expose *effective* Compute/Strata modifiers to the shared stat layer, including Synth Speed, Titan outputs and other downstream stats.

## Outstanding research

- Which bar allocations persist through reinforce/reintegration?
- How are Strata levels and Growth Upgrade multipliers computed from saved progression?
- How does an externally supplied Compute multiplier affect gains versus speed?
- Determine whether current active bar progress is saved or needs a live stopwatch.


## Next steps

Map saved keys and numeric formulas, verify against at least one game snapshot, then link the implemented calculation and its tests.

**Last reviewed:** 2026-11-26.


## Strata Growths: four independently targeted upgrades (2026-12-06)

The newer in-game Compute Strata UI shows **four visible growth tracks**: Synth Speed, Warp Discharge Speed, Mastery Gain, and Overdrive Charge Speed. Historical November 5 saves show **Base Production** in place of Overdrive, establishing **at least five growth tracks over the progression history**. The Game Stat breakdown label `Compute Strata: Growth Upgrades` can occur against any of those stats; the **target-specific track's effect** is used, not one global value. Player screenshot at 8 completed Stratas: Synth ×20.2, Warp ×1.96, Mastery ×20.2, Overdrive ×5.8. Each track has its own progress, base growth and cap. Current screenshot differs from the 2026-11-24 wiki which lists Synth Base Growth 0.0125 instead of on-screen 0.00125 and omits Overdrive. Treat as version discrepancy, not proof of formula.

[Full mapping and evidence](../mapping/Compute/strata-growth-targets.md). Compute owns progression; Synth, Warp, Crew and Reactor consume respective effects.


### Base 6 Finalizing Renovation controlled save comparison (2026-12-06)

Player loaded two saves from 2026-11-05, game v0.90.2.3, surrounding Finalizing Renovation. In Compute `strata_growths.SGBaseProduction`, **before:** `hidden:false`, `level:11200`, `highest_level_reached:11200`, `unlocked:true`; **after:** `hidden:true`, `level:0`, `highest_level_reached:11200`, `unlocked:true`. Its history is retained while current growth is hidden/reset. `SGSynthSpeed`, `SGWarpDischarge` and `SGMasteryGain` are unchanged; seventh Strata completed, eighth not completed in both exports. Screenshot at seven completed Stratas shows Base Production (Base Growth +0.0025, cap/effect ×29). **Superseded:** A later controlled save pair confirms Overdrive Growth appears on **entry to Strata 8 after completing Strata 7**, not on completion of Strata 8. See the next section.

[Full controlled mapping and save-state distinctions](../mapping/Compute/strata-growth-targets.md).


### Confirmed Overdrive Growth unlock threshold (2026-12-06)

Two v0.90.2.3 exports bridge **Strata 7, UI iteration 6/6** to **Strata 8, UI iteration 1/6**. Before: `strata_data.seven.completed_this_time:false`, `iterations:5`, and **no `SGOverdrive` record**. After: `seven.completed_this_time:true`, `iterations:6`, `strata_data.eight` exists (`iterations:0`, `completed_this_time:false`), and **`strata_growths.SGOverdrive` exists** with `hidden:false`, `unlocked:true`, `active:false`, `level:1772.43461601217`. Hence **Strata 7 completion / entry to Strata 8**, not completion of Strata 8 or unlock of Strata 9, is the observed trigger. Do not conflate an absent record with `unlocked:false`; other growths/selection also changed between exports. See [full field-level comparison](../mapping/Compute/strata-growth-targets.md).


**Initialization assumption (2026-12-06):** Model newly available `SGOverdrive` Growth as starting at **level 0 on Strata 8 entry**. The follow-up export's nonzero level reflects later progress, not a verified unlock-time default. The level-zero initialization is player-approved as a working assumption, not an observed value at the exact boundary.


### Growth selection versus earned bonuses (player-confirmed 2026-12-07)

`TitanComputeController.strata_growths.SGSynthSpeed.active` (and corresponding `active` flags for other Growth tracks) indicates **the currently selected track receiving progression**, **not** whether the earned multiplier is active. **All previously earned Strata Growth bonuses remain applied** regardless of Growth selection. The cap is a separate quantity that **increases with completed Strata levels**; the player confirms **Synth Speed Growth cap ×20.2 with eight completed Strata levels**. Do **not** treat the cap as automatically being the current earned effect; derive earned bonus and cap separately. Precise level-to-bonus and completed-Strata-to-cap equations still need verification. See [Synth Speed formula evidence](../mapping/synth/synth-speed-formula-evidence.md).


### New Help screenshot (2026-12-07)

Game Help distinguishes Strata Tick frequency, Compute Throughput per tick, Strata Expertise penalties against Complexity, Iteration Point completion, and selected non-capped Growth tracks sharing tick progress equally. **Full Growth progress completion awards the indicated base increment**; completion of an entire Strata increases Growth caps. Player confirms **Synth Speed Base Growth +0.00125**, matching contemporary UI rather than older wiki +0.0125. The rule does **not** establish +0.00125 added directly *each tick*. See [Growth mapping](../mapping/Compute/strata-growth-targets.md).


### First controlled Growth tick/bar completion evidence (2026-12-07)

Three consecutive game saves confirm selected `SGOverdrive.progress` **4→5→0** and `level` remains at **13126.2790420857** during one tick, then increases to **13136.1562518788** upon bar completion (difference **9.8772097931**). The player confirms Overdrive Base Growth **+0.0005**. A strong candidate for all Growths is `earned multiplier = 1 + level × base_growth`; it independently reproduces historic seven-Strata and eight-Strata displayed Growth caps for Synth, Warp, Mastery and Overdrive, with cap-levels 11200 and 15360. It **does not** imply +0.0005 multiplier each tick: ticks advance the bar, and bar completion increases Growth level. Growth Multiplier's exact contribution to the +9.877 level jump and the cap progression equation are still unresolved. [Controlled test](../mapping/Compute/strata-growth-controlled-tick-test.md).


**Strata Growth Multiplier (player-confirmed 2026-12-07):** multiplies **Growth gained on completion of the Growth progress bar**, not per-tick progress or the earned permanent stat multiplier directly. The controlled Overdrive test yielded **+9.8772097931** Growth levels upon full completion. Save contains Growth Multiplier upgrade records `StrataGrowthMultiplier` level 12, `UllrStrataGrowthMultiplier` level 10, and `VerminusStrataGrowthMultiplier` level 0; their effective combined numerical modifier is still to be validated. [Full evidence](../mapping/Compute/strata-growth-controlled-tick-test.md).


### Controlled Growth test correction (2026-12-07)

Player's stat breakdown confirms **Strata Growth Multiplier ×4.94** from Compute ×1.79586, Ullr ×1.25, Fleet New Growth ×1.1 and Fleet Strata Growth ×2 (unrounded product from displayed components ×4.938615). The controlled Overdrive save level delta **+9.8772097931** is **approximately twice** the effective multiplier, implying **two bar completions** between the second and third export rather than a single bar awarding +9.877. This count is inferred from numerical agreement, not directly saved. Candidate `Growth level gained = bar completions × effective multiplier`; earlier one-completion wording is superseded. [Detailed arithmetic](../mapping/Compute/strata-growth-controlled-tick-test.md).


### Single-completion confirmation (2026-12-07)

A follow-up isolated test recorded the selected Overdrive Growth at **progress 2/10 → 9/10 → 0/10 of the next bar**. Saved `SGOverdrive.level` stayed **13160.8492763617** during the intermediate progress and rose to **13165.7878812582** on completion: **+4.9386048965**. This matches the effective Strata Growth Multiplier previously displayed as ×4.94 (unrounded value ≈4.93860489655). Thus **one bar completion awards the effective Strata Growth Multiplier in Growth levels**, not the older double-sized +9.877 observed over a longer interval. Cap behavior and the separate earned stat multiplier equation still need their own tests. [Detailed save comparison](../mapping/Compute/strata-growth-controlled-tick-test.md).


### Growth cap selection behavior (player-confirmed 2026-12-07)

At its current cap, a Growth becomes **unselectable for progression** until the current Strata is completed, at which point the cap increases and it becomes selectable again. Its earned bonus continues permanently. Three controlled saves show **SGSynthSpeed**, **SGWarpDischarge** and **SGMasteryGain** at **level 15360 (capped)**; **SGOverdrive** is below cap and selected. Keep active/progression selection distinct from stat effect activation and eligibility. Skip capped Growths when distributing selected tick progress. The exact numerical treatment of a bar reward that crosses the cap remains untested.


### Exact Growth Multiplier calculation (2026-12-07)

Observed purchased levels `StrataGrowthMultiplier=12` and `UllrStrataGrowthMultiplier=10`, with Fleet bonuses ×1.1 and ×2, reproduce the **unrounded measured** single bar award: `(1.05^12)×1.25×1.1×2=4.938604896560858`, matching saved **+4.9386048965 Growth levels**. Compute Strata is a powered ×1.05/level multiplier; Ullr's level 10 ×1.25 fits candidate `1+0.025×level`. Fleet source node identities remain unknown. This calculation differs from the historical ×4.71 snapshot that included Growth Tradeoff and Strata Shard XIV. [Source-by-source evidence](../mapping/Compute/strata-growth-multiplier-formula.md).


### Earned Growth contribution: uncapped Overdrive verification (2026-12-07)

New attached complete v0.90.2.3 save `SGOverdrive.level=13254.6827693963` plus accompanying current Overdrive Charge Speed tooltip **Compute Strata Growth ×7.63** match `1 + stored_level × 0.0005 = 7.62734138469815` rounded to ×7.63. This directly verifies the earned-level-to-stat formula for an uncapped Growth state to UI precision, beyond earlier capped examples. Growth choice's `active` flag only directs future progression; earned bonuses remain applied. The overall Overdrive Charge Speed total ×1.04e38 also includes numerous independent multipliers and has not been fully reconstructed. [Detailed evidence](../mapping/Compute/strata-growth-controlled-tick-test.md).


### Revised 0.90.2.4 Growth UI (2026-12-11 UTC)
Player screenshot image(20261211-044931).webp: 2 completed Stratas, level cap 3840 for all four visible tracks, Growth Multiplier 2.31, next purchase x1.05 for 500000 Expertise. UI explicitly separates Stat Per Level, Level, Stat Cap and Current Effect. Coefficients Synth/Mastery .00125, Warp Discharge .0000625, OD Charge .0005 reproduce caps 5.8, 1.24, 5.8, 2.92 exactly using 1+cap_level*coefficient. Synth displayed level 493 and current effect 1.61628; prior decoded 044610 export has SGSynthSpeed.level=488.4, progress=6, StrataGrowthMultiplier purchased level 1. Two subsequent bar completions at 2.31 would yield 493.02 and effect 1.616275 (rounds to screenshot), a numerical inference rather than paired-save confirmation. Use fractional stored level, not integer UI display. Prior export contains only SGSynthSpeed and hidden SGBaseProduction in strata_growths, despite screenshot displaying four tracks; missing zero-level visible records may need default handling, subject to controlled verification. General cap progression formula not established by this screenshot.


### Strata 4 iteration-specific node state (2026-12-11 UTC)
Directly decoded exports 07:05:40 and 07:15:57: `TitanComputeController.strata_data.four.iterations` 0 to 2; first export has a1 level 1 and active b1 level 0, second has nine IDs a1,b1,b2,c1,c2,d1,d2,e1,e2 with levels 10,10,10,10,5,1,1,1,1. Screenshot image(20261211-071809).webp shows Strata 4 UI iteration 4/6, a1-like top position level 1 and all eight other displayed nodes level 0, with nine effects (four Titan Damage, four Titan Max Shields, one Titan Battle). Consistent with node progression resetting at iteration transition; exact ID-to-position/effect mapping is not established. Player suspects layout changes each iteration; compare screenshots across successive iterations before treating this as confirmed. Saved node entries contain level/progress/active, not effect or geometry. Use Strata + iteration + node ID for prospective catalog; do not infer dependency edges or fixed effects from identifiers. No game formula or application changes.


### Node Complexity penalty (2026-12-11 UTC)
In-game tooltip screenshot `image(20261211-072016).webp`, Strata 4: Titan Max Shields +0.06, level 1/10, progress 0/8.39e6, Complexity displayed 1.15e4, Low Expertise Penalty `(1750.8389/1.15e4)^7=0x`, time to no penalty ~00:36:31, progress per tick 8.74e6, time to level ~00:00:08, time to max ~00:00:49, first level bonus Expertise +0.001/tick. Compute Throughput displayed 4.61e12, tick progress 1/9. Direct numerical check using rounded C=11500 and E=1750.8389 gives `(E/C)^7=1.896000413446606e-6`; throughput times penalty = 8740561.905988853, matching displayed 8.74e6. Displayed 0x is rounding, not zero actual throughput. Below complexity the seventh-power formula is independently corroborated. Candidate full-domain clamp `min(1,(E/C)^7)` is not independently tested at/above complexity. Time estimates are observed only; exact tick timing, expertise growth during estimates, level costs and time-to-max algorithm are not established by this screenshot. No SQL or application changes.


### Iteration Point modifiers (2026-12-11 UTC)
Six in-game tooltips (images 072201, 072219, 072234, 072300, 072319, 072335) establish the following configurable modifiers, separate from node-earned bonuses. L is allocated level.

| Modifier | Cap | Formula | Observed next cost |
|---|---:|---|---|
| Titan Damage | 10 | 1+0.1L multiplicative source | 4 at L3 |
| Titan Max Shields | 10 | 1+0.1L multiplicative source | 4 at L3 |
| Titan Array Capacity | 5 | +L flat | 2 at L0 |
| Throughput Tradeoff | 2 | Throughput 1+0.25L; Expertise Gain 0.75^L | maxed at L2; cost not directly shown |
| Expertise Tradeoff | 2 | Expertise Gain 1+0.25L; Throughput 0.75^L | 3 at L0 |
| Growth Tradeoff | 2 | Growth Multiplier 1+0.1L; Throughput 0.8^L; Expertise Gain 0.8^L | 3 at L0 |

Damage and Shields at L3 display 1.3; Throughput Tradeoff L2 displays 1.5 and 0.5625, independently confirming linear positive and exponential negative scaling. Other formulas follow tooltip wording; nonzero-level checks outstanding. Prior iteration point display 2/23 with allocations 3/3/0/2/0/0 suggests 21 spent; candidate combat costs 1,2,3,... and Throughput Tradeoff 3,6 would reproduce 21, but not unique and not verified. Do not infer cost curves from single marginal prices. Reset All, +/- and six loadout controls observed; refund and loadout persistence rules still need verification. Shift/right-click purchases 10 subject to limits per tooltip. Save field mappings, unlock thresholds and modifier stacking with node effects still require direct confirmation. No SQL or application changes.


### Iteration Point marginal cost evidence (2026-12-11 UTC)
Player screenshots image(20261211-072624).webp, image(20261211-072651).webp and image(20261211-072715).webp show next-level prices at current L=0/1/2: Damage and Shields 1/2/3 (earlier L3 price 4), Array Capacity 2/6/10, all three tradeoffs 3/6 (cap 2). Candidate marginal costs Damage/Shields L+1, Array 4L+2, tradeoffs 3(L+1). Cumulative costs to allocated level L: L(L+1)/2, 2L^2, 3L(L+1)/2 respectively. Tradeoff cost curves fully observed; Damage/Shields beyond L3 and Array beyond L2 extrapolated. Predicted max costs 55/55/50/9/9/9, total 187. Earlier 2/23 available with allocations 3/3/0/2/0/0 reconciles exactly (6+6+9=21 spent). Refund mechanics and higher marginal prices remain unverified. No SQL or frontend changes.


### Prioritize Expertise automation (2026-12-11)
Player tooltip screenshot `image(20261211-085153).webp` (Strata 4, iteration 6/6) confirms that when enabled, automation first obtains one level in every upgrade in each iteration, then falls back to cheapest-upgrade-first, prioritizing upgrades with no complexity penalty. Model as an iteration-local purchasing policy, not a direct stat modifier. Exact ordering among zero-level nodes, eligibility constraints, cost comparison metric, tie-breaking, and save field mapping remain unverified.


### Expertise node ordering (2026-12-11)
Player confirms purchase order is top to bottom by row, left to right within row, annotated screenshot `image(20261211-085606).webp`, Strata 4 iteration 6/6. Ordered nodes: 1 Damage, 2 Shields, 3 Shields, 4 Damage, 5 Damage, 6 Shields, 7 Damage, 8 Shields, 9 Battle. Displayed complexities by row 7.56e4, 1.06e5, 1.36e5, 1.67e5, 1.97e5 (first five nodes maxed, last four level 1). Node 6 active, progress 2.50e7/6.71e7; node 7 cost 1.01e8; node 8 cost 3.36e7; node 9 cost 1.34e8. Expertise 4.21e4, throughput 1.26e13. Node 8 has lower raw cost than active node 6 but higher complexity. This suggests raw price alone does not determine fallback selection; effective completion time, selection persistence and eligibility remain to isolate. Do not assume screenshot complexities are independent of node level or fixed across iterations. Save ID mapping not verified.


### Both automation passes: player confirmation (2026-12-11)
Player explicitly confirms that the annotated top-to-bottom, left-to-right node order applies to both the initial one-level-per-node Expertise pass and the subsequent pass that maxes each node before moving to the next. This resolves the observed sequence for the sampled layout. Preserve the tooltip's cheapest-upgrade-first and no-complexity-penalty preference for the second pass: whether positional ordering is an explicit rule or emerges from costs and complexity in other layouts/configurations remains unverified. No change to application code.


### Completed Strata Expertise freezes (2026-12-11)
All 17 locally available decoded saves with embedded timestamps 1796974568.107 to 1796978648.186 (4080.079 seconds apart) have exactly unchanged `strata_data.one.expertise=97.4657298923516`, `two.expertise=503.164397188486`, `three.expertise=9074.74936194174`, with `completed_this_time=true` for each. Active `four.expertise` increases from 6631.75879651173 to 33787.2223883158, iterations 4 to 5, completed_this_time=false. Strong evidence completed Strata do not accumulate Expertise while another Strata progresses. Node complexity thresholds are not established by these records; behavior on subsequent reintegration not isolated. Also confirmed top-level `strata_prioritize_expertise=true` in latest three saves, consistent with enabled checkbox; false-state mapping awaits toggle test. Decoder strips trailing null padding before parsing newline-separated JSON. Use embedded timestamps for elapsed-time comparisons.


### Iteration Point modifier save mappings (2026-12-11)
Direct comparison of exports named 084412 and 090724 (embedded timestamps 1796978648.186 and 1796980040.303; elapsed 1392.117 seconds) confirms six standalone upgrade records:

| Modifier | save_name | Before level | After level |
|---|---|---:|---:|
| Titan Damage | CITitanDamage | 4 | 4 |
| Titan Max Shields | CITitanShields | 3 | 3 |
| Titan Array Capacity | CITitanCapacityCap | 0 | 0 |
| Throughput Tradeoff | CITitanThroughputTradeoff | 2 | 0 |
| Expertise Tradeoff | CITitanExpertiseTradeoff | 0 | 2 |
| Growth Tradeoff | CITitanGrowthTradeoff | 0 | 0 |

All six records have amount_have equal to amount_purchased, effect_multiplier=1.0, persist_override=false, unlocked=true in both exports. Use purchased level with documented modifier formula; effect_multiplier is not the resulting stat bonus. Player confirms only deliberate Compute configuration change was switching tradeoffs; Compute Enhancer already set to Strata Expertise Gain. Natural progression and automatic purchases may occur between captures. Exact switch instant and isolated nonzero Capacity/Growth tests remain outstanding. Preserve individual save_name records when parsing; merging all records into one dictionary loses repeated upgrade fields.


### Expertise Tradeoff level 2 verification (2026-12-11)
Screenshot `image(20261211-091635).webp` directly displays Expertise Tradeoff level 2/2, Strata Expertise Gain x1.5 and Compute Throughput x0.5625. Tooltip specifies +0.25 per level for Expertise Gain and x0.75 per level for Throughput, confirming formulas 1+0.25L and 0.75^L at nonzero level. Save identifier CITitanExpertiseTradeoff previously mapped; costs 3 and 6 established from earlier screenshots. No SQL or application changes.


### Strata 7 iteration 5 checkpoint (2026-12-11)
Screenshot 200117: Strata 7 iteration 5/6, tick progress 5/9, Throughput 3.29e14, Expertise Gain 6.39e4, accumulated Expertise 1.72e6, +2302.03/tick. Throughput/Expertise auto purchase and Prioritize Expertise checked. Next throughput +0.25 costs 3.95e90; next expertise x1.05 costs 2.35e12. Nine visible nodes, all L0/10, each displays Expertise +0.001/tick. Positions by row and column (four-column grid), stat, per-level bonus, rounded complexity, rounded initial cost: r1c3 Battle +0.1, 3.13e6, 1.06e14 (active, progress4.19e13); r2c1 Penum Fragment Gain +0.04,4.39e6,3.52e13; r2c2 Antum Fragment Gain +0.04,4.39e6,7.04e13; r3c3 Max Shields +0.2,5.66e6,1.06e14; r3c4 Max Shields +0.2,5.66e6,1.41e14; r4c1 Damage +0.2,6.92e6,3.52e13; r4c4 Damage +0.2,6.92e6,1.41e14; r5c2 Veil Fragment Gain +0.05,8.19e6,7.04e13; r5c3 Battle +0.1,8.19e6,1.06e14. Iteration points 3/42, Damage5/10, Shields5/10, Array0/5, Throughput0/2, Expertise2/2, Growth0/2. Allocated cost 15+15+9=39, matches remaining3. Six iteration loadout slots visible. Screenshot-only checkpoint; no exact save values, completed iteration 5 or Strata 7 cap confirmation yet. No SQL/application changes.


### Compute Enhancer utility registry (2026-12-12 local)
Player screenshots 004744–005108: base recurring throughput multiplier 1+0.03L, initial cost10 Antum (existing ID6 scale1.5 unlock154). Milestones L20/60/100/140 throughput x2 each; L40 and L120 mutually exclusive top throughput x1.5 or bottom expertise x1.2; L80 growth x1.25; L160 tick time flat -1. Existing extracts corroborate recurring multiplier. Mounted saves 073643 and 084004 show level40 nodes TitanComputeEnhancerMile21 and Mile22 respectively; correspondence top/bottom candidate, latter consistent with player expertise configuration. 120 IDs not observed. Supabase source core.titan_compute_enhancer uses CoreTitanComputeEnhancer5 and existing ID6, 11 effects inserted: six verified recurring/fixed multiplicative effects and five candidate effects (four choices, tick time). L120 choice conditions explicitly non-evaluable pending mapping. L160 uses threshold constant -1 with flat_add and existing fixed_multiplier_on_milestone formula key, runtime support must be verified; never multiply time by -1. Installation gating follows existing convention. At L160 projected throughput x208.8/139.2/92.8 for both/one/no throughput choices; expertise x1/1.2/1.44, growth x1.25. No schema, player or application changes. Actual maximum level and later milestone live stacking unverified.


### Strata 8 iteration 1 layout (2026-12-12 local)
Player screenshot 013208: Strata8 iteration1/6, throughput2.10e14, expertise gain3.82e4, expertise1.72e4 +76.31/tick, tick7/9, both auto purchases and Prioritize Expertise enabled. Next throughput +0.25 cost3.71e91; expertise x1.05 cost2.12e13. Nine nodes in five rows/four columns, all cap10, each tooltip Expertise +0.001/tick. Positions, per-level effect, displayed complexity, displayed next cost, current level: R1C2 Damage+.25 C1 cost5.63e14 L1; R1C4 Shields+.25 C1 cost1.13e15 L1; R2C1 Damage+.25 C7.81e4 cost2.81e14 L0 active progress2.17e13; R2C3 Capital Resource Gain+.06 C7.81e4 cost8.44e14 L0; R3C4 Shields+.25 C1.56e5 cost1.13e15 L0; R4C1 Shields+.25 C2.34e5 cost2.81e14 L0; R4C2 Veil Fragment Gain+.06 C2.34e5 cost5.63e14 L0; R5C1 Damage+.25 C3.13e5 cost2.81e14 L0; R5C4 Battle+.125 C3.13e5 cost1.13e15 L0. Iteration points5/44, Damage5, Shields5, Capacity0, Throughput0, Expertise2, Growth0. Allocation cost39 matches remaining5. Layout differs from earlier Strata7 iteration5. Player reconfirms that layout is consistent throughout all iterations of a given Strata; layout changes between Strata. Combat coefficients +.25/.125 vs prior +.2/.1, Veil +.06 vs +.05. Complexity much lower than earlier Strata7 iteration5, not a controlled same-iteration comparison. Screenshot only, no save mapping or SQL/application changes.


### Layout persistence clarification (2026-12-12 local)
Player explicitly reconfirms previously established rule: node layout remains consistent for the full Strata, across its iterations. Treat prior statements that same-Strata layout persistence is unverified as superseded. Model layout definitions by Strata rather than iteration; retain separate iteration-dependent costs, complexity and progression state. No SQL or application changes.


### Historical Strata 10 iteration 3 layout (2026-12-12 local capture)
Player screenshot 024741 supplied while reviewing pre-reintegration evidence. Strata10 iteration3/6, throughput1.17e15, expertise gain1.69e5, expertise8.70e7 +3895.32/tick, Prioritize Expertise enabled, both auto purchases disabled, iteration points7/58. Nine nodes, cap10, tooltip expertise +.001/tick each. Position/effect/complexity/displayed next cost/current level: R1C1 Capital Resource Gain+.09/3.91e7/1.84e19/1; R1C2 Shields+.5/3.91e7/3.69e19/1; R2C1 Shields+.5/5.66e7/1.84e19/1; R3C1 Shields+.5/7.42e7/1.84e19/1; R3C4 Shields+.5/7.42e7/7.38e19/1; R4C2 Damage+.5/9.18e7/3.69e19/0 (active progress1.96e19); R4C3 Damage+.5/9.18e7/5.53e19/0; R5C1 Damage+.5/1.09e8/1.84e19/0; R5C3 Damage+.5/1.09e8/5.53e19/0. Layout persistent across iterations per confirmed rule. Five current-iteration levels alone do not explain displayed expertise gain; prior iteration contributions or other terms need reconciliation before asserting formula. Damage/shield per-level coefficient twice Strata8. Historical checkpoint, not current run. No SQL/application changes.


### Expertise contribution persistence candidate (2026-12-12 local)
Help screenshot 025644 states every upgrade with at least one completed level contributes Expertise each tick (UI sentence appears to transpose Strata Tick and Expertise). Strata10 iteration3 has nine nodes per iteration, five currently at L1, displayed Expertise Gain1.69e5 and +3895.32/tick. Candidate retained contribution count 2*9+5=23; implied exact gain multiplier3895.32/.023=169361.739130435, consistent with rounded UI. Strata8 iteration1 two L1 nodes, gain3.82e4, +76.31/tick implies count2, evidence against contributions carrying across all previous Strata. Candidate formula expertise_per_tick=0.001*ExpertiseGain*(completed_iteration_node_count+current_nodes_at_least_L1), with count reset on new Strata. This is strongly supported by two screenshots but not directly confirmed by player or controlled iteration boundary test. Do not count all ten levels of a node separately. No SQL/application changes.


### Strata 1 iteration 2 layout and Expertise persistence corroboration (2026-12-12 local capture)
Screenshot 030324: Strata1 iteration2/5, throughput6.52e4, Expertise Gain4.93, Expertise2.43 +0.08383/tick, tick0/9, Prioritize Expertise enabled, both auto purchases disabled, iteration points5/5. Nine nodes cap10, each +.001 Expertise/tick on first level. Position/effect/complexity/displayed cost/level: R1C1 Damage+.02/6/4/1; R1C2 Shields+.02/6/8/1; R2C1 Damage+.02/9/4/1; R2C4 Veil+.0025/9/16/1; R3C3 Shields+.02/12/12/1; R4C1 Shields+.02/15/4/1; R4C3 Capital+.005/15/12/1; R5C1 Damage+.02/18/4/1; R5C2 Battle+.01/18/8/0 (active progress1.78644). Layout persistent across iterations per confirmed rule. Eight current first-level nodes plus nine from completed iteration predicts .001*17*4.93=.08381 vs observed .08383, implied unrounded gain4.93117647. Independently corroborates within-Strata iteration contribution persistence candidate, alongside Strata8 I1 and Strata10 I3. Still not controlled boundary evidence. No SQL/application changes.


### Strata 1 iteration 2 first-level contribution cross-check (2026-12-12 local)
Screenshot 030514 shows same layout and iteration as 030324, now seven nodes L10, Capital R4C3 L5, Battle R5C2 L1 (76 total current levels, nine contributing nodes). Expertise Gain6.16, Expertise3.72 +0.11095/tick, throughput4.89e4, tick6/9, iteration points2/5. Predicted .001*(9 prior +9 current)*6.16=.11088, implied unrounded gain6.1638889. Earlier screenshot eight current nodes at L1 gave .08383/tick with gain4.93. Strong corroboration that contribution counts distinct nodes with first level earned, not total levels, and retains prior iteration contributions within current Strata. Capital node L5 cost12 matches earlier L1 cost12, evidence of constant per-level throughput requirement within this iteration for this node. No SQL/application changes.


### Controlled Expertise persistence validation (2026-12-12 local)
Screenshot 030549 shows Strata1 iteration3/5 immediately following 030514 iteration2. All nine nodes L0; Expertise Gain6.16 and +0.11095/tick unchanged from iteration2 with all nine nodes contributing. Expertise4.17, throughput4.89e4, tick4/9, points3/6. This directly validates retention of 18 first-level contributions from two completed iterations; combined with earlier Strata8 I1 reset evidence, promote formula .001*ExpertiseGain*(nodes_per_layout*completed_iterations+current_nodes_at_least_L1) to verified for observed layouts. Supersedes earlier candidate status. Layout and stat coefficients unchanged. Row complexities I2 [6,9,12,15,18] -> I3 [21,30,39,48,57], fitting C3=3*C2+3 for this transition only. Displayed per-node costs in row-major order I3 [8,16,8,32,24,8,24,8,16], exactly twice prior observed I2 requirements. Active R1C1 progress .01719/8. General cost/complexity iteration recurrence not yet proven. No SQL/application changes.


### Strata 2 iteration 1 layout (2026-12-12 local capture)
Screenshot 040554: Strata2 iteration1/5, throughput5.94e7, Expertise Gain15.71, Expertise1.20422 +.14138/tick, tick0/9, Prioritize Expertise enabled, both auto purchases disabled. Iteration points6/9, Expertise tradeoff L1, all other visible iteration upgrades L0. Nine nodes cap10, each +.001 Expertise/tick after first level. Position/effect/complexity/displayed cost/current level: R1C1 Damage+.03/1/maxed/10; R1C4 Veil+.005/1/maxed/10; R2C2 Shields+.03/5/maxed/10; R3C3 Damage+.03/10/maxed/10; R3C4 Shields+.03/10/512/6 (active progress309.46); R4C1 Shields+.03/15/128/1; R4C2 Damage+.03/15/256/1; R5C1 Veil+.005/20/128/1; R5C2 Battle+.015/20/256/1. All nine contributing nodes predict .009*15.71=.14139/tick, observed .14138, corroborating reset of previous Strata contributions. Current total node levels50. Observed nonmax costs fit128*column_number, candidate only for unobserved positions. Layout persistent across iterations per player-confirmed rule; costs and complexity iteration-specific. No SQL/application changes.


### Strata 3 iteration 3 layout (2026-12-12 local capture)
Screenshot 050129: Strata3 iteration3/6, throughput2.10e10, Expertise Gain215.03, Expertise155.82 +5.59/tick, tick6/9, Prioritize Expertise enabled, both auto purchases disabled. Nine nodes cap10, first level grants .001 Expertise/tick. Position/effect/complexity/displayed cost/level: R1C1 Capital Resource Gain+.02/500/3.28e4/1; R1C3 Battle+.02/500/9.83e4/1; R2C1 Penum Fragment Gain+.01/725/3.28e4/1; R2C2 Antum Fragment Gain+.01/725/6.55e4/1; R3C4 Battle+.02/950/1.31e5/1; R4C2 Battle+.02/1175/6.55e4/1; R4C3 Battle+.02/1175/9.83e4/1; R5C1 Shields+.04/1400/3.28e4/1; R5C3 Damage+.04/1400/9.83e4/0 active progress4.56e4. Expertise formula .001*215.03*(18+8)=5.59078 matches displayed5.59. Costs fit candidate 32768*column_number at displayed precision, exact base not independently verified. Iteration points4/16, Damage2, Shields3, Capacity0, Throughput0, Expertise1, Growth0; spent12 agrees with marginal costs. Layout persistent across iterations by confirmed rule. No SQL/application changes.


### Complete Strata 4 layout, iteration 2 (2026-12-12 local)
Screenshot image(20261213-055215).webp confirms nine nodes, six iterations, cap10 each, first-level Expertise contribution .001/tick. Coordinates (row,column), stat, bonus, complexity, current level, displayed cost where visible: R1C2 Damage+.06,625,L10; R2C1 Shields+.06,1000,L10; R2C3 Shields+.06,1000,L10; R3C1 Damage+.06,1375,L10; R3C4 Damage+.06,1375,L1,cost8.39e6,progress3.39e6; R4C2 Shields+.06,1750,L1,cost4.19e6; R4C3 Damage+.06,1750,L1,cost6.29e6; R5C1 Shields+.06,2125,L1,cost2.10e6; R5C4 Battle+.03,2125,L1,cost8.39e6. Cost observations match candidate 2097152*column at displayed precision; maxed-node costs not visible. Throughput3.45e11, Expertise Gain1452.9, Expertise281.41 +26.15/tick, tick5/9, Prioritize Expertise on, auto purchases off, iteration points6/21. Expertise .001*1452.9*(9 prior iteration nodes+9 current activated nodes)=26.1522 matches display. All nine current nodes contribute once despite four being maxed. This completes coordinate coverage for Strata4; layout collection still needs reconciliation of Strata5/6/9. No SQL/application changes.


### Compute Throughput full-stat regression reference (2026-12-12 local)
Player-provided live stat extract following Strata4 layout capture: base1, Compute Strata flat +7, total flat-adjusted base8. Multiplicative groups (preserve grouped quantities, do not multiply a displayed aggregate again by source count): Compute Enhancer Core recurring2.35; 2x Compute Enhancer Core milestones3; Compute Iteration Expertise Tradeoff0.75; Alien Synth Antum Oil2.99; Module Compute Throughputter12; Versatile XIV2; Powercell57.67; 3x Research Compute Throughput3.38; Research Throughput Tech2.31; 2x Residuum28.93; 2x Senectus6.25; Spliced Researcher Throughput Study1.8733; Spliced Researcher Throughput Corruption2.3; 2x Splicing Corruption2.25; Reintegration4; Fleet Battle Clear13.55; Fleet Compute Throughput2.75. Product of all 17 displayed factors=44636441095.38878; multiplied by8=357091528763.1102, matches displayed multiplier4.46e10 and final3.57e11. This is a rounded regression fixture, not unrounded authoritative component data. Flat +7 implies 28 purchases if sole source is +.25 per purchase; recurring2.35 implies Enhancer L45, grouped milestones3 consistent with L20 x2 and L40 throughput choice x1.5; Expertise Tradeoff L1 consistent with .75^L; Antum Oil2.99 consistent with six x1.2 milestones; Senectus6.25 consistent with two x2.5 factors but individual group components not independently resolved here. Versatile XIV Orange max x2. Removing only tradeoff penalty at unchanged state projects 4.76e11 throughput from displayed total; expertise would change and node completion speed cannot be inferred directly. Capture does not establish source-specific save keys, unrounded factors or all cost curves. No SQL/player save/application changes.


### Compute Enhancer level 45 confirmation (055531)
Player screenshot confirms Compute Enhancer L45, next L46 cost8.40e8 Antum, recurring +.03 throughput, auto upgrade enabled, L20 throughput milestone and L40 top throughput choice active (red icons; lower choice white), corroborating previous regression extract x2.35 and grouped x3. Candidate existing cost curve 10*1.5^45=839666173.1213821 rounds8.40e8. Splicing Lab L38 next L39 cost9.83e8, auto upgrade enabled. No SQL/application changes.


### Complete Strata 5 layout, iteration 1 (072340 screenshot, 2026-12-13 UTC)
Ten nodes in five rows, all in columns2 and3 of the four-column grid, six iterations, cap10, first-level Expertise contribution .001/tick per node. Positions and per-level effects: R1C2 Penum Fragment Gain+.02, R1C3 Antum Fragment Gain+.02; R2C2 Titan Max Shields+.09, R2C3 Titan Damage+.09; R3C2 Titan Damage+.09, R3C3 Titan Max Shields+.09; R4C2 Antum Fragment Gain+.02, R4C3 Penum Fragment Gain+.02; R5C2 Titan Battle+.05, R5C3 Titan Battle+.05. Row complexities I1 [1,625,1250,1875,2500]. All nodes L10 except R5C3 active L7, progress1.66e8/4.03e8; total purchased levels97/100. Visible R5C3 cost consistent with candidate 3*2^27=402653184; other costs hidden by maxed status, so exact base and column scaling not independently established for Strata5. Throughput6.64e11, Expertise Gain3655.64, Expertise600.52 +36.56/tick, tick6/9, both auto purchases and Prioritize Expertise enabled. Expertise .001*3655.64*10=36.5564 matches display. Simulator must use layout-specific node count (10 for Strata5, not universally 9); completed iteration contribution count is layout-specific. Iteration points1/26; Damage4, Shields3, Capacity0, Throughput0, Expertise2, Growth0; cost10+6+9=25. Next flat throughput +.25 cost8.38e87; Expertise x1.05 cost2.91e10. Complete layout coverage now8/10 of Strata1–10 based on collected documentation; Strata6 and9 outstanding. No SQL/application changes.


### Strata 5 iteration 2 costs and complexity (072758 screenshot, 2026-12-13 UTC)
Player clarifies earlier iteration1 screenshot was captured immediately before completion (97/100 node levels). New screenshot I2/6 confirms identical ten-node layout and stat effects, with all five left-hand visual C2 nodes costing2.68e8 per level, all five right-hand visual C3 nodes costing8.05e8 per level. These fit candidate exact values 2^28=268435456 and 3*2^28=805306368, respectively. Right-hand cost doubles from I1 displayed4.03e8, but left/right cost ratio3 contradicts universal visual-column-number multiplier (C2:C3 would predict2:3). Earlier Strata5 I1 column model inference superseded: store node-specific cost weights independently of layout coordinates; candidate weights1 and3 relative to 2^28 base, exact constants inferred from rounded display. No direct I1 left-hand cost observed. I2 row complexities [3125,5000,6875,8750,1.06e4], last consistent with10625 inferred from arithmetic sequence. I1 rows [1,625,1250,1875,2500]; I2 fits C2=3125+1875*(row-1), or 3125+3*unclamped I1 row complexity if I1 first row nominal0 and displayed minimum1, candidate only. All left nodes L1, first three right nodes L1, remaining right two L0; R4C3 active progress2.63e8/8.05e8. Eight current contributors plus ten retained from I1 => .001*3655.64*18=65.80152 matches displayed65.8/tick, independently corroborates layout-specific retained node count. Throughput6.65e11, Expertise1912.9, Gain3655.64, tick0/9, both auto purchases and Prioritize Expertise enabled, points2/27; allocation unchanged Damage4/Shields3/Expertise2, others0. R5C2 already L1 while R4C3 L0 active; screenshot does not establish purchase chronology, so revisit strict row-major scheduling assumptions rather than infer exact ordering from endpoints. No SQL/application changes.


### Strata 5 iteration 3 clean entry checkpoint (073039 screenshot, 2026-12-13 UTC)
Ten nodes unchanged, all L0/10, R1C2 active progress8.10e7/5.37e8. All left nodes displayed cost5.37e8, right1.61e9, consistent with 2^29 and 3*2^29, respectively, and exactly the predicted doubling of I2 candidate costs at displayed precision. Candidate cost formula for Strata5 displayed iteration I: 2^(26+I)*w, w=1 left visual C2 and 3 right visual C3. I1 left cost2^27 remains inferred; I1 right observed4.03e8. I3 row complexity displays [1.25e4,1.81e4,2.38e4,2.94e4,3.50e4], consistent with exact candidate [12500,18125,23750,29375,35000] from I2 candidate [3125,5000,6875,8750,10625] under C_next=3*C+3125. I1 unclamped candidate [0,625,1250,1875,2500], display min1, reproduces both transitions. Equivalent candidate C(I,row)=max(1,625*(row-1)*3^(I-1)+(3125/2)*(3^(I-1)-1)); generalization outside Strata5 not established, exact values partly inferred from rounded UI. Throughput6.65e11, Expertise Gain3655.64, Expertise3419.02 +73.11/tick, tick1/9, both auto purchases and Prioritize Expertise enabled, iteration points3/28. All ten current nodes unactivated; 20 retained contributors from two completed iterations predict .001*3655.64*20=73.1128, matching displayed73.11. Direct clean-entry validation of layout-specific retention; no current node contributes before first completed level. No SQL/application changes.


### Node completion overflow (player observation, 2026-12-13 UTC)
Player directly observed excess progress from one node completion going into the next node during Compute progression. This confirms cross-node carryover occurs, rather than all surplus progress being discarded at each node completion. Simulator must preserve the remaining processing budget and apply it to subsequent eligible nodes; do not independently round each node's completion duration to a full update interval. Exact carryover units remain unresolved: raw throughput before the complexity penalty versus effective progress after applying the completed node's penalty. Also unresolved are whether overflow can complete multiple nodes in one processing update, whether it crosses iteration/Strata boundaries, and whether expertise/complexity is recalculated between completions in the same update. No exact quantities or timing supplied. Keep these implementation details provisional. No SQL/application changes.


### Strata 5 purchase-order counterexample (073839 annotated screenshot, 2026-12-13 UTC)
Player explicitly reports Strata5 breaks the previously observed top-to-bottom, left-to-right rule, providing annotated order on I3/6 layout with Prioritize Expertise enabled. Sequence: 1 R1C2 Penum Fragment, 2 R1C3 Antum Fragment, 3 R2C2 Shields, 4 R2C3 Damage, 5 R3C2 Damage, 6 R3C3 Shields, 7 R4C2 Antum Fragment, 8 R5C2 Battle, 9 R4C3 Penum Fragment, 10 R5C3 Battle. This directly corroborates earlier I2 snapshot with R5C2 already L1 while R4C3 was still L0. Supersedes universal row-major interpretation; prior Strata4 observed order remains valid for that observation. R5C2 has one-third the raw level cost of R4C3 but higher complexity (candidate exact 35000 versus29375 in I3). Pure raw-cost sorting would also fail to reproduce the first six interleaved purchases. Instantaneous effective raw-throughput cost P/min(1,(E/C)^7) is a candidate ranking metric, not established: if E is below both complexities, effective cost R5C2/R4C3=(35000/29375)^7/3=1.13634, predicting R4C3 first, contrary to observed order. With the candidate clamp, R5C2 becomes cheaper when E>~29916.3, but E at actual selection not captured (annotated entry screenshot shows E3419.02, not decision-time E). Other scheduling metrics, eligibility, selection persistence and future expertise growth remain possible. Store layout coordinates and cost weights independently, keep observed order as regression evidence rather than hardcoding universal priority or assuming fixed order across configurations/iterations. Whether same order applies to second maxing pass not specified here. No SQL/application changes.


### Strata 5 second-pass purchase order confirmation
Player explicitly confirms the same annotated Strata5 purchase sequence applies to the second pass (maxing nodes) as to the initial Expertise activation pass: R1C2, R1C3, R2C2, R2C3, R3C2, R3C3, R4C2, R5C2, R4C3, R5C3. This resolves the previous uncertainty about the second-pass sequence for the observed layout/configuration. Store observed priority independently of visual coordinates and cost weights for regression testing; a fixed internal priority versus a dynamic selection algorithm remains unverified, and invariance across iterations or changed expertise/throughput is not established. No SQL/application changes.


### Strata 5 iteration 4 prediction validation and node transition screenshots (074526–074618, 2026-12-13 UTC)
Four screenshots show Strata5 I4 with Prioritize Expertise enabled. Initial ten nodes all L0, left cost1.07e9, right3.22e9, consistent with predicted 2^30 and 3*2^30. Displayed row complexities [4.06e4,5.75e4,7.44e4,9.13e4,1.08e5] match prior predicted [40625,57500,74375,91250,108125] from C_next=3*C+3125 within display precision; this extends recurrence evidence to I4, not exact unrounded or other-strata validation. Sequential R1C2 Penum progress1.10e7→8.16e8→L1 progress0→unchanged L1; R1C3 Antum progress0→0→4.36e7→3.63e8 at L0. Expertise displayed 1.31e4→1.34e4→1.36e4→1.37e4, per-tick gain109.67→109.67→113.32→113.32. Using inferred exact left cost2^30, total progress between captures2/3 approximately 301341824; at earlier measured throughput6.65e11 and inferred complexity40625, candidate per-tick effective throughput at E13400–13600 is 282489049–313357711, consistent in magnitude. R1C3 subsequent gain319400000 also consistent in magnitude at E13600–13700. Exact tick count, live throughput, unrounded expertise and transition timing not captured; screenshots alone cannot isolate overflow from separate subsequent processing updates. Player's prior direct observation confirms cross-node overflow. Equal complexity of both nodes means this transition cannot distinguish raw versus adjusted progress carryover. With prior Expertise Gain3655.64 unchanged assumption, 30 retained first-level contributions predict109.6692/tick; 31 after first activation predict113.32484, matching displayed values. No SQL/application changes.


### Cross-complexity overflow evidence (074704–074733 screenshots, 2026-12-13 UTC)
Strata5 I4, Prioritize Expertise on. Sequential screenshot values (Antum R1C3 progress, Shields R2C2 progress, displayed Expertise, gain/tick): (2.71e9,0,1.43e4,113.32), (3.19e9,0,1.45e4,113.32), (L1/0,4.13e7,1.46e4,116.98), (L1/0,8.79e7,1.47e4,116.98). Penum R1C2 L1 throughout. Candidate exact costs Antum3*2^30=3221225472, Shields2^30=1073741824; candidate complexities40625 and57500 previously corroborated. Using earlier throughput6.65e11 (not visible in these cropped captures), illustrative E14550 (within rounded pre/post readings), and one processing budget: Antum efficiency (14550/40625)^7, full effective progress502700110.45, remaining Antum cost31225472, effective excess471474638.45. Raw-throughput carryover reapplies destination penalty: excess*(40625/57500)^7=41432109.06, versus observed41300000 (~0.32% difference), while direct effective-progress carryover predicts471474638.45 (~11.4x observed). For E14450–14650, raw model predicts39.35–43.60m, direct effective model447.78–496.16m, assuming prior throughput, one budget, inferred exact cost and rounded starting progress. Next Shields gain46.6m consistent with throughput6.65e11 at E~14661 and C57500. Expertise gain increase consistent with 31→32 contributors at earlier gain3655.64 (116.98048). Strong evidence for raw-throughput budget carryover, not proof of exact tick order or unrounded inputs. Use provisional engine policy: subtract raw budget consumed = remaining effective progress / current efficiency; recalculate efficiency for next node and apply remaining raw budget. Still unresolved: precise expertise update order, iteration/Strata-boundary overflow and multi-completion behavior. No SQL/application changes.


### Same-complexity Shields to Damage overflow checkpoint (074936–074952, 2026-12-13 UTC)
Strata5 I4, Prioritize Expertise enabled. Both R1 nodes L1 throughout. R2C2 Shields L0 progress9.97e8/1.07e9, R2C3 Damage L0 progress0/3.22e9, E1.62e4 +116.98/tick; next R2C2 L1 progress0 and R2C3 active L0 progress2.24e7, E1.63e4 +120.64/tick; final R2C3 progress1.27e8, E1.64e4 +120.64/tick. Both row2 complexities display5.75e4. With candidate exact Shields cost2^30, combined effective progress across completion=1073741824-997e6+22.4e6=99141824. Assuming one processing budget and earlier throughput6.65e11, seventh-power penalty implies E=16331.1113, consistent with rounded post-completion Expertise. Subsequent Damage progress increment104.6e6 implies E16456.6225 using same assumed throughput, slightly above conventional rounded E1.64e4 upper bound16450; difference small and sensitive to rounded progress and noncontemporaneous throughput. At E16450 prediction104.3057e6. Do not treat implied Expertise as measured or exact update sequence as established. Expertise per tick at 33 contributors and prior multiplier3655.64 predicts120.63612, matches120.64. Supports same-complexity budget conservation and first-level activation; equal penalties cannot distinguish raw vs effective overflow, for which preceding cross-complexity evidence remains stronger. No SQL/application changes.


### Compute tooltip ETA integration evidence (075102 screenshot, 2026-12-13 UTC)
Strata5 I4, active R2C3 Titan Damage +.09, L0/10, progress1.19e9/3.22e9, complexity5.75e4, tooltip low-expertise penalty (1.74e4/5.75e4)^7=.00023x, progress per tick1.64e8, time to no penalty ~00:49:50, time to level ~00:01:27, time to max ~00:07:43, first-level bonus Expertise+.001/tick, tick progress4/9. Earlier screenshot gain120.64/tick (assumed unchanged), inferred cost3*2^30=3221225472. Using E17400, C57500, G120.64, tick interval9s, current effective progress P164e6/tick, penalty .000232364525 implies throughput~7.057876e11 (not directly visible, do not reuse earlier6.65e11 as current). Static estimates next level111.46969s, max1702.44081s do not match tooltip. Candidate continuous integration below C: accumulated work W(n)=P*E/(8*G)*((1+G*n/E)^8-1), n in ticks; invert n=E/G*((1+8*G*W/(P*E))^(1/8)-1). With remaining work cost-progress and 10*cost-progress, gives87.6871s and463.2917s, matching displayed87s/463s to rounded precision. Time to no penalty9*(C-E)/G=2991.545s vs2990s observed. Piecewise alternative adding first-level Expertise increment3.65564 to G after first level gives457.7082s to max, less close. Supports continuous integration or numerically similar increasing-Expertise ETA approximation holding current G constant; not proof of exact game algorithm, floor/rounding, treatment of partial tick, no-penalty crossing, G=0, or actual simulation update order. Candidate ETA model after reaching C: accrue at full raw throughput per tick; below C integrate up to threshold, then apply linear remainder. Actual simulation should still model first-level bonus and raw budget carryover, not necessarily mimic tooltip approximation. No SQL/application changes.


### Second increasing-Expertise ETA checkpoint (075217 screenshot, 2026-12-13 UTC)
Player explicitly observes progress per tick increasing each tick. Same Strata5 I4 R2C3 Damage node L0/10, progress2.75e9/3.22e9, C57500, E displayed1.84e4, penalty (1.84e4/5.75e4)^7=.00034x, P2.40e8/tick, ETA no penalty48:38, level16s, max6:31. Prior tooltip E~17400/P1.64e8; rounded Expertise increase5.7471%, effective progress increase46.3415%; constant raw throughput would predict ratio(18400/17400)^7=1.47870 vs observed1.46341, consistent within combined input rounding but raw throughput not directly visible or independently confirmed constant. New rounded penalty .000343597384 implies raw throughput~6.98491931e11. Using earlier G120.64/tick (assumed unchanged), 9s tick and candidate exact cost3*2^30, continuous ETA model predicts level16.92250s, max391.36044s, no penalty2916.94297s vs displayed16/391/2918s; static P estimates17.67096/1104.83455s. Second checkpoint corroborates increasing-Expertise ETA approximation, especially max ETA, and direct player observation supports recomputing complexity efficiency each processing tick rather than locking it at node start. Exact update order, rounding, partial tick treatment, live raw throughput and behavior crossing no-penalty threshold remain unverified. No SQL/application changes.


### Additional Compute ETA validation at higher complexity (075304/075323 screenshots, 2026-12-13 UTC)
Strata5 I4, R3C2 Titan Damage +.09, L0/10, Prioritize Expertise enabled. First tooltip: progress1.39e8/1.07e9, C7.44e4, E1.90e4, penalty .00007x, P4.98e7/tick, ETA no penalty1:06:50 (4010s), next level2:02 (122s), max8:23 (503s). Second: progress2.96e8/1.07e9, E1.94e4, displayed gain124.29/tick, penalty .00008x, P5.71e7/tick, ETA no penalty1:06:23 (3983s), next level1:36 (96s), max7:56 (476s). Both top rows L1 consistent with 34 contributors and earlier gain3655.64 (124.29176/tick). Using candidate C74375, cost2^30, G124.29 (assumed unchanged for first capture), tick9s and rounded tooltip E/P/progress, previously documented continuous fixed-G model predicts first next/max/no penalty122.85368/503.82973/4009.77552s and second96.12783/477.10386/3980.81101s. All six within3s of UI; static progress max estimates1915.37679 and1645.75769s fail. If second E inferred from displayed no-penalty ETA with same G/C, E19369.77 (consistent with rounded1.94e4), model predicts96.09819/476.69143s, consistent with truncation but not independent E evidence. Four total ETA checkpoints across R2C3 and R3C2 now corroborate continuous growing-Expertise approximation. Exact rounding, partial-tick handling and threshold-crossing behavior remain unverified; no direct live raw throughput in these crops. No SQL/application changes.


### BKazooie Discord node formulas (player-supplied, 2026-12-13 local)
Provenance: Victoria pasted BKazooie's Discord post; original message/link and game-code provenance not independently inspected. Preserve as community-supplied formula evidence, not a verified source-code extract.

Complexity constants STRATA_GROWTH=5, ITERATION_GROWTH=3, MAX_ROWS=5. With s=completed Strata (displayed S-1), i=completed iterations within current Strata (displayed I-1), r=one-based node row:
C_discord=1+5^s*(5*(3^i-1)/2+(r-1)*3^i).
Cross-check against recorded row vectors: S1 I2 [6,9,12,15,18] and I3 [21,30,39,48,57] match exactly. S2 I1 observed [1,5,10,15,20] vs predicted [1,6,11,16,21]; S3 I3 observed [500,725,950,1175,1400] vs predicted [501,726,951,1176,1401]; S4 I2 observed [625,1000,1375,1750,2125] vs predicted [626,1001,1376,1751,2126]; S5 I1 observed [1,625,1250,1875,2500] vs predicted [1,626,1251,1876,2501]. Alternative max(1, expression without leading +1) fits S2–5 observed/inferred values but not S1 I2/I3. S5 I2–4, S7 I5, S8 I1, S10 I3 larger rounded values do not discriminate reliably between these variants. Do not silently remove +1; investigate whether display or internal calculation differs, or special Strata1 rule. Growth constants strongly corroborated. Seventh-power penalty makes small complexity differences matter at low complexity.

Cost constants ITERATION_GROWTH=2, STRATA_GROWTH=4; max iterations S1/S2=5, S3–S10=6. Original gated product over previous Strata k=1..10: 2^I * product((4*2^(M_k-1))^min(max(S-k,0),1))*column_number, with I and S one-based displayed numbers. Equivalent 2^I * product_{k=1..S-1}(4*2^(M_k-1))*w for S1–10, or 2^(I+6*min(S-1,2)+7*max(S-3,0))*w within documented range. Here w is the supplied column_number, whose semantics require clarification: most recorded nodes fit physical column, but S5 visual C2 costs w=1 and C3 w=3, so do not equate internal weight universally to displayed position. Cross-check base costs S1 I2=4, S1 I3=8, S2 I1=128, S3 I3=32768, S4 I2=2097152, S5 I1=134217728/I2=268435456/I3=536870912/I4=1073741824, S7 I5=35184372088832, S8 I1=281474976710656, S10 I3=18446744073709551616. All consistent with visible observed per-node costs using established weights and display rounding. S5 I1 left cost remains inferred. Cost is progress required per node level, not elapsed time; no node-level factor in formula. Max levels and Expertise/throughput dynamics remain separate. Use decimal/large-number arithmetic for costs beyond JS safe integer, and retain source-specific weight metadata separately from layout coordinates. Candidate general cost formula strongly corroborated; exact unrounded values, w semantics, S6/S9 layout and complexity offset remain outstanding. Wiki Compute page corroborates progression structure but does not supply these equations. Calculator spreadsheet ReferenceData A1:BH400 search for Complexity yielded no matches; no separate Compute tab; project AppsScript not found by targeted searches. No SQL, sheet or application changes.


### BKazooie interactive Strata reference tool
Player supplied [BKazooie's JS Bin Strata tool](https://jsbin.com/vadibexuku/edit?output) on 2026-12-13 local. Editor, output and direct JavaScript URLs could not be retrieved during this review. Record as external community reference, implementation unreviewed; obtain HTML/JS source before comparing complexity offset, cost weights, scheduler, and expertise/ETA calculations. No formulas promoted or app/SQL changes based on this link.


### Strata 9 iteration 1 layout (2026-12-14 UTC, 060124 screenshot)
Direct screenshot: Strata9 iteration1/6, tick8/9, Throughput5.27e15, Expertise Gain2.78e5, accumulated Expertise2.88e5, +555.66/tick. Both automatic purchases and Prioritize Expertise enabled. Next throughput +0.25 costs5.71e93; next Expertise x1.05 costs1.91e14. Nine nodes, all cap10 and first-level Expertise +.001/tick. Four-column visual grid:
| Row | Column | Effect | Per-level addition | Display complexity | Display cost | Level | Current progress |
|---:|---:|---|---:|---:|---:|---:|---:|
|1|4|Titan Battle|0.2|1|1.44e17|1|0|
|2|1|Veil Fragment Gain|0.09|3.91e5|3.60e16|1|0|
|2|3|Penum Fragment Gain|0.09|3.91e5|1.08e17|0|9.87e16 (active)|
|2|4|Antum Fragment Gain|0.09|3.91e5|1.44e17|0|0|
|3|2|Titan Battle|0.2|7.81e5|7.21e16|0|0|
|4|1|Titan Battle|0.2|1.17e6|3.60e16|0|0|
|5|1|Titan Damage|0.4|1.56e6|3.60e16|0|0|
|5|2|Titan Max Shields|0.4|1.56e6|7.21e16|0|0|
|5|3|Titan Battle|0.2|1.56e6|1.08e17|0|0|

BKazooie cost formula S9 I1 yields base 2^55=36028797018963968; all nine costs fit w=visual column at display precision (w1/2/3/4 =3.6028797e16/7.2057594e16/1.0808639e17/1.4411519e17). Weight sum21; full 90-level gross work 210*2^55=7566047373982433280, excluding progress/penalties. Complexity candidate with +1 gives [1,390626,781251,1171876,1562501]; clamp-only gives [1,390625,781250,1171875,1562500]; both match rounded UI, cannot resolve offset. Two activated nodes give .001*2*277830=555.66/tick; implied Expertise Gain277830 agrees with displayed2.78e5. Iteration points5/50, Damage6/10 (next7), Shields5/10 (next6), Capacity0/5 (next2), Throughput0/2 (next3), Expertise2/2, Growth0/2 (next3). Spent21+15+9=45, consistent with known marginal costs. Per-iteration additive stat totals at all L10: Battle+8, Damage+4, Max Shields+4, Veil/Penum/Antum Fragment Gain +.9 each; not total cross-iteration multipliers. Layout coverage9/10, only S6 outstanding. Exact node IDs and unrounded complexity/cost not captured; no save or controlled tick timing. No SQL or application changes, experimental branch unchanged.


### Strata 6 layout — BKazooie community tool (2026-12-14, screenshot 060245)
Player supplied BKazooie's Grid 6 screenshot from community tool, not a direct in-game capture. Layout coverage now 10/10 (nine in-game layouts and one community-supplied, pending independent Strata6 confirmation). Screenshot is consistent with iteration1; iteration selector not visible. Ten nodes in five rows/four columns:
| Row | Column | Effect | Per-level addition | Display progress cost | Display complexity |
|---:|---:|---|---:|---:|---:|
|1|1|Capital Resource Gain|0.04|1.72e10|1|
|1|3|Titan Max Shields|0.15|5.15e10|1|
|1|4|Titan Max Shields|0.15|6.87e10|1|
|2|1|Titan Damage|0.15|1.72e10|3126|
|2|3|Titan Damage|0.15|5.15e10|3126|
|3|4|Titan Battle|0.075|6.87e10|6251|
|4|1|Capital Resource Gain|0.04|1.72e10|9376|
|4|2|Veil Fragment Gain|0.03|3.44e10|9376|
|5|2|Titan Damage|0.15|3.44e10|1.25e4|
|5|4|Titan Max Shields|0.15|6.87e10|1.25e4|

S6 I1 cost formula predicts base 2^34=17179869184, weights equal visual column for all ten nodes in tool, sum25. Assuming ten levels each, gross work per iteration1=250*2^34=4294967296000, excluding starting progress and penalties. Complexity formula with +1 predicts [1,3126,6251,9376,12501], matching tool output precision, whereas alternative clamp-only gives [1,3125,6250,9375,12500]. This is internal consistency with BKazooie's supplied formula, NOT independent in-game validation or resolution of offset discrepancy. Projected additive totals at L10 each: damage+4.5, shields+4.5, battle+.75, capital resource gain+.8, veil fragment gain+.3. Assuming standard first-level .001 Expertise/tick and six iterations, ten nodes contribute .01 times Expertise Gain per completed iteration, .06 across six iterations while active, subject to established completed-Strata freeze rule. Node cap, first-level expertise and iteration count are inherited model assumptions not displayed in this screenshot. Saved IDs, unlock/dependency semantics and exact values remain to verify. No SQL or application changes; experimental branch unchanged.
