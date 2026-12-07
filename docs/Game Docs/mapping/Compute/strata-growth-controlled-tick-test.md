# Compute Strata Growth: controlled tick and completion test

**Date:** 2026-12-07. **Game version:** 0.90.2.3. **Source:** player-provided three sequential compressed player-save exports; private raw exports remain out of GitHub. Player explicitly states the selected Growth is **Overdrive Charge Speed** (Base Growth **+0.0005**) and the first two exports are on either side of one tick; third is after the selected 0–10 bar completed.

## Raw sequence from `TitanComputeController`

| Field | Save 1, before tick | Save 2, after tick | Save 3, after completion |
|---|---:|---:|---:|
| Save Unix timestamp (seconds) | 1796651612.794 | 1796651622.961 | 1796651757.958 |
| `strata_growths.SGOverdrive.active` | true | true | true |
| `strata_growths.SGOverdrive.progress` | 4 | 5 | 0 |
| `strata_growths.SGOverdrive.level` | 13126.2790420857 | 13126.2790420857 | 13136.1562518788 |
| `strata_growths.SGOverdrive.highest_level_reached` | 13126.2790420857 | 13126.2790420857 | 13136.1562518788 |
| `strata_growths.SGSynthSpeed.level` | 15360 | 15360 | 15360 |
| `strata_growths.SGWarpDischarge.level` | 15360 | 15360 | 15360 |
| `strata_growths.SGMasteryGain.level` | 15360 | 15360 | 15360 |
| `strata_data.nine.iterations` | 4 | 4 | 4 |
| `strata_data.nine.completed_this_time` | false | false | false |

**Directly observed:**
- One tick increases **progress 4→5** with **no change** to Growth level.
- Completing the progress bar resets **progress 5→0** and increases stored `level` and `highest_level_reached` by **9.87720979309961 total across an interval now inferred to contain TWO bar completions**.
- This completion is **not** a Strata Iteration completion (iteration counter unchanged).
- Nonselected capped Growth levels remain 15360. The currently selected track is SGOverdrive; earned bonuses in nonselected tracks remain continuously active (player-confirmed previously).

**Potential distinction:** The amount +9.8772097931 on one Growth bar completion plausibly reflects the UI's separate *Growth Multiplier*. However, none of these three exports directly identifies this +9.877 value as a named multiplier, so the complete rule that computes the level award from Strata Tick/Throughput/Growth Multiplier is **unverified**.

## Strong candidate for Growth level → earned effect

The following relationship matches **every** earlier displayed Growth cap when paired with the exact Growth-level limit represented in the saves:

```text
earned_growth_multiplier ≈ 1 + (growth_level × base_growth)
```

| Growth | Confirmed Base Growth | At historical 7-completed-Strata level/cap 11200 | At 8-completed-Strata level/cap 15360 |
|---|---:|---:|---:|
| Synth Speed | 0.00125 | 1 + 11200×0.00125 = **×15** (observed) | 1 + 15360×0.00125 = **×20.2** (observed) |
| Warp Discharge | 0.0000625 | 1 + 11200×0.0000625 = **×1.7** (observed) | 1 + 15360×0.0000625 = **×1.96** (observed) |
| Mastery Gain | 0.00125 | Not available in this audit | 1 + 15360×0.00125 = **×20.2** (observed) |
| Overdrive Charge | 0.0005 | Not unlocked in the prior seven-Strata snapshot | 1 + 15360×0.0005 = **×8.68** (observed cap) |

This is a **strong cross-track and cross-Strata numerical fit** but it remains a **candidate until an aligned, non-capped Overdrive UI bonus is compared to the saved level**. Do not conflate level and current completed Strata count; the later controls specifically have 8 completed Strata and are working in Strata 9.

With the formula candidate, the controlled Overdrive values imply:
- Before completion: `1 + 13126.2790420857 × 0.0005 = ×7.56313952104285`.
- After completion: `1 + 13136.1562518788 × 0.0005 = ×7.5680781259394`.
- Change in the *multiplier* predicted: **+0.00493860489655**, which equals `9.8772097931 × 0.0005`.

**Important:** The player's description “Base growth +0.0005 per tick” names the Base Growth field. The controlled experiment shows ticks advance the **bar's progress**, whereas **completed bars raise level**. The base-growth coefficient likely converts stored level to awarded multiplier; it does **not** add +0.0005 to the effect on each tick.

## Separate calculations still needed

1. Exact source of the **+9.8772097931 Growth level gained** across two likely bar completions; likely depends on Growth Multiplier but not proven. Verify displayed Growth Multiplier at that moment.
2. **Completed-Strata → Growth level cap** equation; observed historical cap levels **11200** at 7 completed and **15360** at 8 completed. Don't extrapolate a global recurrence from only two levels.
3. Strata Tick timing, Compute Throughput scaling, Expertise/Complexity penalty and how multiple selected non-capped tracks split progress.
4. An aligned tooltip reading of Overdrive's **current effect** before/after completion, to upgrade the `1 + level × base_growth` candidate from highly supported to verified.
5. Potential `progress` value with overshoot or multi-completions, and what happens upon reaching cap.

**Supabase reference metadata:** Four existing Compute Growth target effect rows now carry candidate `formula_key=one_plus_base_growth_times_level`, respective Base Growth parameters and the permanent earned-bonus condition. They have `verification_status='candidate'` and must not silently be reported as confirmed totals. Actual player saves and React/TypeScript code were not modified.


## Confirmed Growth Multiplier role (player clarification, 2026-12-07)

The player explicitly confirms: **“Strata Growth Multiplier: Multiplies Strata Growth gained per completion.”** This rules out interpreting it as multiplying the number of Strata Ticks or their 0–10 bar-progress increments. In the three controlled exports, one tick increases `SGOverdrive.progress` from 4 to 5 without changing `level`, while completion increases `level` by **9.87720979309961**. Thus, this is the level-award stage on which the effective Growth Multiplier acts; the exact multiplier's numeric value has **not** yet been independently confirmed against the in-game UI or decoded as a single effect. Three relevant save records are `StrataGrowthMultiplier.amount_purchased = 12`, `UllrStrataGrowthMultiplier.amount_purchased = 10`, and `VerminusStrataGrowthMultiplier.amount_purchased = 0`. These are upgrade levels, **not the effective multiplier**. Candidate implementation flow: tick → bar progress → full bar completion → apply effective Growth Multiplier to earned Growth levels → calculate always-on stat effect from accumulated levels. Preserve full observed +9.8772097931 as regression target; do not assume it equals one standalone source's bonus.


## Correction after exact Growth Multiplier breakdown (2026-12-07)

User supplied the in-game **Strata Growth Multiplier** breakdown: **Base 1**; multiplicative contributors **Compute Strata ×1.79586**, **Ullr ×1.25**, **Fleet New Growth ×1.1**, **Fleet Strata Growth ×2**; rounded **Total ×4.94**. Using displayed factor precision, product = **4.938615**. Controlled save level increase **9.87720979309961** divided by two equals **4.938604896549805**. The difference from the displayed-product result is **0.000010103450195** (about 0.0002%), compatible with rounding of the displayed Compute ×1.79586 component. The observed level increase is therefore very strong evidence for **TWO Growth bar completions** occurring between save 2 and save 3, each awarding the effective Growth Multiplier. The exact number of completions was not serialized as a separate counter, so it remains an inference, not a direct observation. Do **not** describe +9.8772097931 as one bar's gain or as the effective multiplier. Previously documented single-completion language is superseded by this correction.

**Candidate award equation:** `growth_level_delta = completed_bars × effective_strata_growth_multiplier` (subject to cap). Bar progress snapshots 5→0 are consistent with more than one completion because multiple ticks elapsed between exports. The already-confirmed tick 4→5 without level change is unaffected. The non-rounded effective factor implied by the save is **×4.938604896549805**. Computing the four source factors from their underlying levels, and cap behavior when the award overshoots, remain separate work.


## Follow-up controlled single-completion proof (2026-12-07, three additional exports)

**This follow-up supersedes previous uncertainty about the number of completions in the first experiment.** User supplied three NEW complete save exports, all inspected directly via gzip/base64 decoding of the attached player saves. The save sequence, as explicitly observed by the player, was **2/10**, **9/10**, then **0/10 of the *next* progress bar**. Each uses `TitanComputeController.strata_growths.SGOverdrive.active=true`:

| Save | SGOverdrive.progress | SGOverdrive.level | highest_level_reached |
|---|---:|---:|---:|
| First, 2/10 | 2.0 | 13160.8492763617 | 13160.8492763617 |
| Second, 9/10 | 9.0 | 13160.8492763617 | 13160.8492763617 |
| Third, next 0/10 | 0.0 | 13165.7878812582 | 13165.7878812582 |

**Direct stored delta at ONE confirmed bar completion:** `13165.7878812582 - 13160.8492763617 = 4.9386048965` (precision limited by JSON number serialization). This is identical, to available precision, to **half** the old two-bar delta `9.87720979309961/2 = 4.938604896549805`. The user's in-game Growth Multiplier UI showed base 1, Compute Strata ×1.79586, Ullr ×1.25, Fleet New Growth ×1.1, Fleet Strata Growth ×2, yielding ×4.938615 using *rounded* UI coefficients and game displayed total ×4.94. Difference between saved one-completion award and rounded-product prediction is only **0.0000101035**, compatible with UI rounding.

**Conclusion:** one completed Growth progress bar awards an amount equal to the **effective Strata Growth Multiplier**, with **no level change for intermediate progress**, confirmed by one isolated completion. The earlier +9.8772097931 interval **very strongly suggests two completions**, though the old saves alone did not record the count. This new test independently proves the per-bar award without assuming the count from numerical division. `Growth level after = min(level cap, Growth level before + completed_bars × effective Growth Multiplier)` is the **candidate capped implementation**; actual cap clipping/overflow mechanics still require a capped test. The stored level-to-stat equation `1 + level×Base Growth` remains a separate strongly-supported candidate pending same-state tooltip comparison. The private raw exports are not committed to GitHub.


## Player-confirmed cap-selection lock (2026-12-07)

When a Growth reaches its **current Strata cap**, the player **cannot select it for further Growth progression** until the **current Strata is completed** and the cap is raised. Its previously earned **stat bonus remains permanently applied**. In all three controlled saves, **SGSynthSpeed, SGWarpDischarge, and SGMasteryGain are capped at level 15360**, while **SGOverdrive is still below the cap and selected to progress**. The active flag is a progression focus, not a bonus enabled/disabled flag. Modeling must distinguish earned_bonus, selected_for_progression, and eligible_to_select/is_capped. **Do not equate capped with inactive**. This confirms selection lock and eventual re-eligibility, not how a completion reward is clipped if it would exceed the cap: overshoot behavior remains untested.


## Capped Growth overflow audit against supplied saves (2026-12-07)

**Question:** Is there evidence that capped Synth Speed, Warp Discharge Speed or Mastery Gain have a stored level or highest attained level above their stated bonuses at eight completed Strata?

**Method:** Re-opened supplied game's compressed saves (base64/GZIP with record header, newline-delimited JSON) and inspected each `TitanComputeController.strata_growths` record directly. This was a direct comparison of **stored `level`, `highest_level_reached`, `progress`, `active`**, not a guess from rounded tooltip totals.

| Growth | Latest capped level | highest_level_reached | progress | active | Base Growth | Predicted/corroborated effect |
|---|---:|---:|---:|---|---:|---:|
| `SGSynthSpeed` | 15360 | 15360 | 0 | false | 0.00125 | `1 + 15360×0.00125 = ×20.2` |
| `SGWarpDischarge` | 15360 | 15360 | 0 | false | 0.0000625 | `1 + 15360×0.0000625 = ×1.96` |
| `SGMasteryGain` | 15360 | 15360 | 0 | false | 0.00125 | `1 + 15360×0.00125 = ×20.2` |

**Repeated result:** All supplied later capped snapshots (including the three newest saves and prior Dec 7 examples) have exactly these three values; neither current nor highest levels exceed **15360**. Earlier seven-Strata capped snapshots consistently have exactly **11200** in both level and highest_level_reached for all three, also with progress 0. This demonstrates **no retained overflow in either level field** at two different Strata caps.

**Interpretation:** Strong evidence the game **enforces an effective hard stored Growth-level cap**, corroborating the player-confirmed lockout of capped Growths until the next Strata completion. The data do **not** prove whether the final reward is truncated before adding, whether overflow is discarded afterward, or whether any hidden carry-over exists outside these fields. For calculator projections, a capped `min(level_cap, old_level+earned_growth)` model is **consistent** with observations, but its precise internal rule is still a candidate. It would be inaccurate to claim overflow is independently proved lost; current and highest_level_reached simply never store excess.

**Scope:** This audit addresses Compute Growth levels and these three capped earned effects, **not overall Synth/Warp/Mastery stats**, which also receive bonuses from other sources. Raw private saves remain out of GitHub.


### Exact multiplier source-product established (2026-12-07)

Current source levels and game bonus breakdown reproduce the observed isolated bar-completion award to numerical precision: `(1.05 ^ StrataGrowthMultiplier.amount_purchased=12) × (1 + 0.025 × UllrStrataGrowthMultiplier.amount_purchased=10) × FleetNewGrowth(1.1) × FleetStrataGrowth(2) = 4.938604896560858`; save observed **4.9386048965**. Ullr's formula remains a candidate until another level confirms it; the Fleet effective factors are observed but exact owning Fleet node save keys remain unknown. [Full formula/source crosswalk](./strata-growth-multiplier-formula.md).


## Direct uncapped Overdrive earned-multiplier verification (2026-12-07 14:32 save)

Player submitted a **new complete v0.90.2.3 save** and Overdrive Charge Speed stat breakdown in the same message. The game's contributor **Compute Strata: Growth Upgrades** reads **×7.63**, within overall Overdrive Charge Speed total **1.04e38**. Directly decoded `TitanComputeController.strata_growths.SGOverdrive`: `level=13254.6827693963`, `highest_level_reached=13254.6827693963`, `progress=0`, `active=true`. Player-confirmed Overdrive **Base Growth = 0.0005**. Calculation:

```text
Earned Overdrive Growth multiplier = 1 + 13254.6827693963 × 0.0005
                                  = 7.62734138469815
Displayed to 2 decimals          = ×7.63 (game: ×7.63)
```

This is a **direct noncapped current-level match**, not merely a cap comparison. A previous level `13215.1739302238` predicted ×7.60759 and did not match a later pasted ×7.62 UI value, because snapshots may differ in time; **do not treat that older mismatch as evidence against the earned-level formula**. The new save+breakdown supplied together align to displayed precision, although exact same-millisecond timing is not independently established. Thus `1 + stored_level × base_growth` is now **verified to game-displayed precision for Overdrive**, with Synth, Warp and Mastery cross-checks at cap remaining strong supporting evidence. Other factors contributing to the overall ×1.04e38 require their own formulas/evidence.
