# Compute Strata Growth Tracks: Source-to-Stat Mapping

**Evidence:** Player-provided Compute Strata screenshot (2026-12-06), current [Synth Speed](../../bonuses/Synth/synth-speed.md), [Mastery Gain](../../bonuses/Crew/Global/mastery-gain-multiplier.md), [Warp Discharge Speed](../../bonuses/Warp/warp-discharge-speed.md), [Overdrive Charge Speed](../../bonuses/Reactor/overdrive-speed.md) raw extracts, and [Compute wiki](https://spaceidle.game-vault.net/wiki/Compute).  
**Status:** Four growth tracks are displayed at a time in each sampled screenshot, but at least **five distinct tracks exist across progression/history**. Availability and replacement rules are under investigation; current effect equations and save key for Overdrive are not verified. Numerical growth/cap equations and save keys not yet verified.

## Core modeling decision

The displayed tooltip source label **`Compute Strata: Growth Upgrades`** groups bonuses from **four visible upgrades in the newer screenshot**, each targeting a different stat. Historical evidence also identifies a fifth, **Base Production**, hidden following Finalizing Renovation. One shared upstream **Compute Strata Growth system** owns the progression and cap mechanics, and model **one track definition per distinct track** (at least five known historically), with a separate effect-to-stat mapping for each, not a single numeric source applied to all targets. Visibility is conditional.

### Live screenshot: 8 completed Stratas

| Growth track | On-screen progress | On-screen Base Growth | On-screen Stat Cap | On-screen Current Effect | Target statistic / consuming calculator |
| --- | ---: | ---: | ---: | ---: | --- |
| Synth Speed | 0.0/10.0 | +0.00125 | ×20.2 | ×20.2 | `synth_speed` / Synth |
| Warp Discharge Speed | 0.0/10.0 | +0.0000625 | ×1.96 | ×1.96 | `warp_discharge_speed` / Warp |
| Mastery Gain | 0.0/10.0 | +0.00125 | ×20.2 | ×20.2 | `mastery_gain_multiplier` / Crew |
| Overdrive Charge Speed | 3.0/10.0 | +0.0005 | ×8.68 (time remaining shown) | ×5.8 | `overdrive_charge_speed` / Reactor |

Other on-screen values: **Growth Multiplier 5.93**, **Stratas Completed 8**, **Auto Purchase** enabled, **Auto Next** enabled, and a purchasable **×1.05** item with displayed cost **5.00e16**. Do not assign that item's source, cost equation, or target without more evidence.

**Snapshot cautions:** These are UI values from one moment. Their effects may include permanent completed growth plus ongoing progress; `0.0/10.0` does not imply ×1. Current Effect is not necessarily equal to the cap. The four screen values are not interchangeable with values from older bonus breakdowns.

### Existing game bonus extracts (different dates/save states)

| Target | Display label in breakdown | Observed contribution |
| --- | --- | ---: |
| Synth Speed | `Compute Strata: Growth Upgrades` | ×20.2 |
| Warp Discharge Speed | `Compute Strata: Growth Upgrades` | ×1.22961 |
| Mastery Gain | `Compute Strata: Growth Upgrades` | ×20.2 |
| Overdrive Charge Speed | `Compute Strata: Growth Upgrades` | ×1.84544 |

The **Warp and Overdrive factors do not match the current screenshot** because the extracts represent other progression snapshots. No inference of formula or automatic data correction is warranted.

### Compute wiki compatibility note

The wiki (last edited 2026-11-24) describes Strata Growths but lists **Synth Speed Base Growth 0.0125**, whereas the player's screenshot displays **0.00125**. The wiki's list of growth tracks also does not include **Overdrive Charge Speed**. Treat the screenshot as the current observed UI and the wiki as potentially outdated or differently scoped until independently reconciled. Wiki says completing a Strata increases the cap, while selected Growths share progress from Strata ticks; exact equations remain unverified.

## Database design implications

**Option for Supabase:** one `compute_strata_growth_reference` row per track with `growth_code`, `target_stat_id`, `base_growth_observed`, `formula_status`, `cap_formula_key`, `activation_rule`; each track linked to `game_bonus_effect_reference` under a shared group/display alias. Track player growth progress/effect only once in Compute PlayerWorkspace and project evaluated effects into respective calculators. `stratas_completed` is shared progression input. Progress values, purchase levels and automation preferences must be parsed from actual save fields before implementing.

Do not create the four as four unrelated source systems, and do not store the current effect factors as static lookup coefficients.

**Next:** Identify any additional unlock rules, confirm growth formula and cap, and parse available active Growth selection data. The Overdrive save key `SGOverdrive` and its first appearance on Strata 8 entry are now verified. Validate against screenshots across an additional Strata completion or level purchase. Confirm whether the user interface automatically moves from one growth to the next with Auto Next enabled.


## Controlled Base 6 Finalizing Renovation comparison (2026-12-06)

**Evidence:** Two user-supplied original exports from 2026-11-05, both game version `0.90.2.3`, compressed save strings beginning `H4sIAAAAAAAACuy9XZP` (before upgrade) and `H4sIAAAAAAAACuy925L` (after upgrade). A historical in-game screenshot from this state shows Growth Multiplier **1.84682**, **7 completed Stratas**, four visible Growth tracks **Synth Speed, Warp Discharge Speed, Base Production, Mastery Gain**; Base Growth +0.00125, +0.0000625, +0.0025, +0.00125; caps/effects ×15, ×1.7, ×29, ×15 respectively.

**Verified decoded save difference:** The Base 6 renovation record changes `finalized:false → true` (with `_renovation_number:3` in both files), independently corroborating the player's stated completed action. The Compute record's `strata_growths` includes:
- **Before Renovation:** `SGBaseProduction = {active:false, hidden:false, highest_level_reached:11200, level:11200, progress:0, unlocked:true}`.
- **After Renovation:** `SGBaseProduction = {active:false, hidden:true, highest_level_reached:11200, level:0, progress:0, unlocked:true}`.
- The other three `strata_growths` keys (**`SGMasteryGain`, `SGSynthSpeed`, `SGWarpDischarge`**) remain present with `hidden:false`, `unlocked:true`, and `level:11200` in both saves.
- `strata_growth_auto_next:true` on both saves.
- The `strata_data` objects contain Stratas `one` through `eight`: `one`–`seven` have `completed_this_time:true`; `eight` has `completed_this_time:false` in both.

**Interpretation, with evidence confidence:** Finishing Base 6's **Finalizing Renovation** hides/resets **current Base Production growth** while retaining `highest_level_reached`; its `unlocked` flag remains true. Therefore `hidden` and `unlocked` are independent, and a hidden growth may still retain historical progress. This before/after pair confirms removal of Base Production from visible selectable Growth tracks, **not** the origin or unlock trigger of Overdrive.

**Historical hypothesis superseded by controlled evidence below:** The idea that Overdrive appears only after Strata 8 completion was incorrect. Overdrive first appears on entry to Strata 8, after completing Strata 7. This is consistent with the user's newer screenshot showing 8 completed Stratas and Overdrive in place of Base Production, but **neither November 5 export contains an Overdrive growth record or crosses the 8→9 unlock boundary**. This transition has since been verified in the controlled Strata 7 → 8 exports below.

### Implications for state mapping

- Distinguish `unlocked`, `hidden`, `level`, `highest_level_reached`, `active`, and `progress` in each per-growth record.
- A Growth track can be **game-version or progression gated**, and the visible list is not necessarily a fixed four-member set. At least five distinct historical track identities now exist: `SGSynthSpeed`, `SGWarpDischarge`, `SGMasteryGain`, `SGBaseProduction`, and a later **Overdrive Charge Speed** track (save key still to verify).
- Model availability rules separately from effect formulas and historical progression. Do not treat a hidden track as deleted or its stored history as current effect.
- Preserve the old four-track screenshot and latest screenshot as **separate version/progression observations**; revise earlier statements that the Compute system necessarily has exactly four lifetime tracks.



## Confirmed Strata 8 entry unlocks Overdrive Growth (2026-12-06)

**Evidence:** User-supplied controlled exports, both game version `0.90.2.3`:
- **Before:** export beginning `H4sIAAAAAAAACuy9XZPcuJEoug`; user labels this Strata 7 Iteration 6/6; no Overdrive Growth visible.
- **After:** export beginning `H4sIAAAAAAAACuy9XZPcOJIgOA`; user labels this Strata 8 Iteration 1/6; Overdrive Growth visible.

Both exports decoded by decompressing the base64-gzip save and reading newline-separated JSON records. Under `save_name: TitanComputeController`, the exact fields are:

| Serialized field | Before, Strata 7 | After, Strata 8 |
|---|---|---|
| `strata_data.seven.completed_this_time` | `false` | `true` |
| `strata_data.seven.iterations` | `5` | `6` |
| `strata_data.seven.times_completed` | `0` | `1` |
| `strata_data.eight` | Absent | Present, `completed_this_time:false`, `iterations:0` |
| `strata_growths.SGOverdrive` | Absent | Present |
| `strata_growths.SGOverdrive.unlocked` | — | `true` |
| `strata_growths.SGOverdrive.hidden` | — | `false` |
| `strata_growths.SGOverdrive.active` | — | `false` |
| `strata_growths.SGOverdrive.level` | — | `1772.43461601217` |
| `strata_growths.SGOverdrive.highest_level_reached` | — | `1772.43461601217` |
| `strata_growths.SGOverdrive.progress` | — | `5` |
| `strata_growths.SGBaseProduction.hidden` | `true` | `true` |

**Conclusion:** Strata 7 completion / Strata 8 entry is the directly observed threshold for `SGOverdrive` availability. **Strata 8 does not need to be completed**, and Strata 9 is not involved in the observed unlock. Do not interpret absence of `SGOverdrive` as the same serialized state as `unlocked:false`: the record is missing altogether before the threshold.

**Iteration indexing:** The UI's `6/6` Strata 7 corresponds to `iterations:5` while the UI's `1/6` Strata 8 corresponds to `iterations:0`. A display offset is indicated for in-progress iteration numbering; completed Strata 7 serializes `iterations:6`.

**Initialization modeling decision (player-provided assumption, 2026-12-06):** Treat the newly unlocked `SGOverdrive` Growth as starting at **level 0** at the precise unlock moment (Strata 8 entry). The follow-up save records `level:1772.43461601217` because it was not captured instantly at unlock; this observed later level must not be used as an initial/default value. The starting level of 0 is a **working assumption**, not directly verified by a save captured at the unlock boundary. If later evidence contradicts it, revise the rule. The save pair also has changes to other Growth levels and active selection; this is an observed transition, not an isolated mutation of one field.

**Mapping:** Canonical `SGOverdrive` track belongs to Compute, targets Reactor's `overdrive_charge_speed`. Track availability should depend on verified Strata progression/record presence and distinct `hidden`, `unlocked` and `active` fields, rather than a rule requiring Strata 8 completion. Earlier hypotheses in this document are superseded by this evidence.


## In-game Strata Help confirmation (2026-12-07)

Player supplied an in-game Help screenshot and confirmed **Synth Speed Base Growth +0.00125** (current displayed value; older wiki gives +0.0125, likely outdated).

Help states:
- **Strata Ticks** drive upgrades; tick progress depends on **Compute Throughput**.
- If **Strata Expertise** is below upgrade **Complexity**, progress per tick is reduced.
- Upgrades with at least one level completed contribute to Expertise gain every Strata Tick (exact wording: "For every upgrade you have completed at least 1 level of, you will gain Strata Tick every Expertise"; ambiguous formula).
- Finishing all upgrades completes an **Iteration** and awards **one Iteration Point**; upgrades return with higher costs and Complexity.
- Finishing all Iterations completes the **Strata**, unlocks the next Strata, resets Expertise and increases Growth stat caps.
- **Growth** progress from ticks is divided evenly among *selected non-capped Growths*. A **full Growth progress completion** increases its bonus by the indicated amount.

**Important:** Player calls +0.00125 "per tick", but the Help separates per-tick progress from per-completion stat increases. Treat +0.00125 as the confirmed **Base Growth** value, not proof that each tick directly adds +0.00125 to Synth Speed. Growth Multiplier, progress completion threshold, cap scaling and earned-bonus equation remain to be verified. Earned bonuses stay active regardless of which Growth is currently selected for progress.


## Controlled single-tick and completed-Growth test (2026-12-07)

Three user exports cover `SGOverdrive.progress` **4 → 5 → 0** and `SGOverdrive.level` **13126.2790420857 → 13126.2790420857 → 13136.1562518788**. Thus one tick advances the Growth progress without increasing Growth level; finishing a 0–10 bar increases Growth level by **9.8772097931** and resets progress. The current Strata 9 iteration counter does not change. The +9.877 value may be the Growth Multiplier, but that identity is **not yet proven**.

**Breakthrough candidate:** `earned multiplier ≈ 1 + (Growth level × Base Growth)`. The recorded level cap **15360** at eight completed Strata reproduces **Synth x20.2**, **Mastery x20.2**, **Warp x1.96**, and **Overdrive x8.68** using respective Base Growth 0.00125, 0.00125, 0.0000625 and 0.0005. Historical seven-Strata level **11200** reproduces Synth x15 and Warp x1.7. Predicted live Overdrive earned multiplier in this save increases from **×7.5631395210** to **×7.5680781259**, requiring in-game confirmation before marking the equation verified. The exact Strata count → cap-level equation remains unknown. [Full three-save test](./strata-growth-controlled-tick-test.md).


### Confirmed Growth Multiplier placement (2026-12-07)

Player confirms the **Strata Growth Multiplier multiplies Strata Growth gained per completed Growth bar**, rather than Strata Tick progress. In the three-save Overdrive test, tick progress 4→5 leaves Growth `level` unchanged; completing the bar resets progress to 0 and yields **+9.8772097931** Growth levels. The exact effective Growth Multiplier causing that increase remains unmeasured. Save has `StrataGrowthMultiplier` level 12, `UllrStrataGrowthMultiplier` level 10, and `VerminusStrataGrowthMultiplier` level 0. Do not mistake upgrade levels for multipliers or assume the total comes from one source. [Controlled test and calculation boundary](./strata-growth-controlled-tick-test.md).


### Two completions explain the controlled save delta (2026-12-07 correction)

Player provided effective Strata Growth Multiplier breakdown: **Compute ×1.79586 × Ullr ×1.25 × Fleet New Growth ×1.1 × Fleet Strata Growth ×2 = ×4.938615**, displayed ×4.94. The observed Overdrive Growth level change **+9.87720979309961 = 2 × 4.938604896549805**, matching this breakdown within displayed rounding. The third export therefore **most likely spans two completed 0–10 bars**, rather than one bar adding +9.877. The two-bar count is inferred, not individually recorded. Replace earlier references to a 'single completion gain +9.877' with this corrected interpretation. Candidate `level_delta = completed_bars × effective_growth_multiplier`. [Detailed reconciliation](./strata-growth-controlled-tick-test.md).


### Isolated 2→9→0/10 completed bar: confirmed single-award relationship (2026-12-07)

Three additional user saves explicitly observed at **2/10**, **9/10**, and **0/10 of the next progress bar** show `SGOverdrive.level = 13160.8492763617, 13160.8492763617, 13165.7878812582`. Exactly one bar completion awards **+4.9386048965** saved Growth levels, agreeing with the effective Strata Growth Multiplier **×4.93860489655** inferred from prior two-bar save difference and the displayed breakdown ×4.94. This confirms the *per-bar* award rather than merely inferring it from an old doubled interval. Neither intermediate progress advancement nor the selected Growth's `active` flag changes already earned stat effects. Cap clipping remains untested. Full evidence: [controlled tick test](./strata-growth-controlled-tick-test.md).


### Cap reached means progression selection locked, not bonus disabled (player-confirmed 2026-12-07)

On reaching its Growth level cap, a track **cannot be selected to gain more progression** until completing the current Strata increases caps. Its already-earned stat multiplier **remains on**. The provided controlled saves have **Synth Speed, Warp Discharge Speed and Mastery Gain capped at level 15360**, with **Overdrive Charge Speed the only selected non-capped Growth**. Represent independently: stored accumulated level, current Strata cap, earned multiplier, selected-for-progress flag, and eligibility for future selection. No progress should be allocated to capped tracks. Selecting a non-capped track does not turn off other Growth bonuses. Precise handling of the final award crossing the cap has **not** been established.


### Strata Growth Multiplier exact source-product verification (2026-12-07)

A controlled one-bar Growth award of **4.9386048965** matches **(1.05^12) × (1 + 0.025×10) × 1.1 × 2 = 4.938604896560858** using live `StrataGrowthMultiplier` level 12, Ullr level 10 and observed Fleet x1.1/x2. Compute's power rule is verified in this state. Ullr's linear-level equation remains candidate, and exact Fleet saved node IDs remain unknown. Historical ×4.71 stat breakdown contains separate Growth Tradeoff and Shard XIV effects and must not be treated as the current configuration. [Full source reconciliation](./strata-growth-multiplier-formula.md).


### Earned Overdrive Growth multiplier verified against live breakdown (2026-12-07)

The player's new attached v0.90.2.3 save gives `SGOverdrive.level=13254.6827693963`; the accompanying current Overdrive Charge Speed breakdown reports **Compute Strata: Growth Upgrades ×7.63**. Base Growth `0.0005`: `1 + 13254.6827693963 × 0.0005 = 7.62734138469815`, displayed **×7.63**, an exact rounded match at a noncapped level. Mark Overdrive earned-level effect formula **verified to displayed precision**; the same universal `1+level×base_growth` rule already fits historical Synth/Warp/Mastery capped observations but should retain their independent verification statuses. [Controlled evidence](./strata-growth-controlled-tick-test.md).


### Historical Growth extraction (2026-12-11)
25 mounted exports 073643 through 094427 decoded directly; 75 Growth records, embedded UTC times 07:36:08–09:44:22. All contain only SGBaseProduction, SGSynthSpeed, SGWarpDischarge in TitanComputeController.strata_growths. Synth level and highest_level_reached 650.019438750003, progress 4, inactive throughout. Warp selected throughout; level 126.946865 (rounded) -> 382.20573006, progress 6 -> 9, latest highest_level_reached equals level. Base hidden, unlocked, inactive, level 0 throughout. Mastery/Overdrive records absent, not evidence of locked status. Existing earned-effect formula predicts Synth x1.8125242984 and Warp x1.0238878581 at final snapshot. Full 75-row CSV extracted for player; no SQL or application changes. Earlier exports not mounted in this conversation were not re-extracted.


### Unattended progression, 2026-12-11
Direct paired exports 094427 and 161929, embedded UTC 09:44:22.916–16:19:20.881 (23697.965s). Player confirms no manual changes during the overnight interval, but manually switched Growth from Warp to Synth before bed, after the baseline export. Strata 5 and 6 completed, Strata 7 iterations=1; run iterations 26→35. Growth auto-next true both; active selection Warp→Synth, Warp level 382.20573006→399.157939913906, progress 9→6; Synth 650.019438750003→1605.15779854864, progress 4→0. Growth multiplier purchase level 6→8, Throughput 36→43, Expertise 19→20. Player confirms the selection transition was manual, not automatic. This pair does not validate auto-next behavior; the exact switch time is unknown. Base remains hidden zero; Mastery/Overdrive absent. Sector 167B distance unchanged. No SQL/application changes.


### Auto Next tooltip and six-Strata cap (2026-12-11)
Player screenshot 163337 explicitly states that when a selected Growth upgrade reaches its cap, it is disabled and the next one selected. Player confirms cap-triggered Auto Next; no timed rotation. Exact next-track ordering, wraparound and behavior when multiple tracks are selected remain to be verified. Six completed Stratas: cap 11520 for all four visible tracks; Growth Multiplier displayed 3.74, next x1.05 purchase costs 5e12 Expertise. Synth selected, displayed level 1638, progress 3/10, effect x3.048, cap x15.4; Warp level 399, progress 6/10, effect x1.02495, cap x1.72; Mastery and Overdrive level/progress zero, effect x1, caps x15.4 and x6.76 respectively. All cap effects match 1 + 11520 * target coefficient. Candidate cap=1920 * completed Stratas fits current 2/6 and historical 8 completed observations, but historical 7-completed cap 11200 conflicts (would predict 13440); investigate progression/version/configuration before implementing universal formula. No SQL/application changes.


### Multiple simultaneous Growth selections (2026-12-11)
Screenshot 163500 and directly decoded export 163508 (3258 records, timestamp 1797006904.028) confirm all four visible Growths may be active simultaneously. `strata_growths`: SGSynthSpeed active true level/highest 1642.5374212765 progress 1.75; SGWarpDischarge active true level/highest 399.157939913906 progress 6.75; SGMasteryGain and SGOverdrive active true level/highest 0 progress 0.75 each. All four visible and unlocked. SGBaseProduction active false hidden true unlocked true level/highest/progress 0. `strata_growth_auto_next=true`. Screenshot cap 11520, multiplier 3.74, displayed progress 1.5/6.5/0.5/0.5 respectively; later save each +0.25, consistent with one shared progress tick split equally across four selected tracks. Screenshot time to Synth cap approximately 11d 00:13:56 versus previous single-selection 2d 18:04:45 (different captured levels); consistent with fourfold allocation dilution. First current-run records for Mastery/Overdrive materialize upon selection in this observation; exact creation trigger not isolated. Model independent active flags, fractional progress and equal sharing among eligible selected tracks, not a single selected ID. Auto Next handling when a subset/all tracks are selected remains untested. No SQL/application changes.


### Growth selection controlled checkpoint (2026-12-11)
Player confirms manually disabling Synth Growth before export 164924. Direct decoded exports 164924 and 165252 (3258 records each), timestamps 1797007759.331 and 1797007955.107, interval 195.776s. Both have only SGWarpDischarge active. SGSynthSpeed inactive level 1650.01334582207 progress 4.5 unchanged; SGMasteryGain/SGOverdrive inactive level 7.47592454557266 progress 3.5 unchanged. Warp level 410.371826732265 -> 417.847751277838, progress 3.5 -> 5.5, delta 7.475924545573 consistent with two completed bars. Synth earned multiplier 3.06251668227759 remains despite deselection. Manual switch, not Auto Next evidence. Synth Growth contribution fixed during interval, not proof total Synth Speed fixed. No SQL/application changes.


### Single-track allocation strategy (2026-12-12)
Victoria confirms Synth Growth deselection in the latest checkpoint was manual; she generally selects only one Growth at a time and is uncertain of the optimal strategy. Existing Help and four-track fractional tick evidence establish equal sharing, not independent full throughput. Single-track selection accelerates the chosen benefit but does not increase aggregate allocated progress, assuming no cap overflow or allocation loss. Optimiser should compare marginal relative stat gain per completed bar and downstream effects/time-to-target, not just current Growth level or coefficient. Manual deselection is not evidence of auto-next. No SQL/application changes.
