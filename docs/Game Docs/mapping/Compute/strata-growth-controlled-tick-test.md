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
- Completing the progress bar resets **progress 5→0** and increases stored `level` and `highest_level_reached` by **9.87720979309961**.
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

1. Exact source of the **+9.8772097931 Growth level gained** from one bar completion; likely depends on Growth Multiplier but not proven. Verify displayed Growth Multiplier at that moment.
2. **Completed-Strata → Growth level cap** equation; observed historical cap levels **11200** at 7 completed and **15360** at 8 completed. Don't extrapolate a global recurrence from only two levels.
3. Strata Tick timing, Compute Throughput scaling, Expertise/Complexity penalty and how multiple selected non-capped tracks split progress.
4. An aligned tooltip reading of Overdrive's **current effect** before/after completion, to upgrade the `1 + level × base_growth` candidate from highly supported to verified.
5. Potential `progress` value with overshoot or multi-completions, and what happens upon reaching cap.

**Supabase reference metadata:** Four existing Compute Growth target effect rows now carry candidate `formula_key=one_plus_base_growth_times_level`, respective Base Growth parameters and the permanent earned-bonus condition. They have `verification_status='candidate'` and must not silently be reported as confirmed totals. Actual player saves and React/TypeScript code were not modified.


## Confirmed Growth Multiplier role (player clarification, 2026-12-07)

The player explicitly confirms: **“Strata Growth Multiplier: Multiplies Strata Growth gained per completion.”** This rules out interpreting it as multiplying the number of Strata Ticks or their 0–10 bar-progress increments. In the three controlled exports, one tick increases `SGOverdrive.progress` from 4 to 5 without changing `level`, while completion increases `level` by **9.87720979309961**. Thus, this is the level-award stage on which the effective Growth Multiplier acts; the exact multiplier's numeric value has **not** yet been independently confirmed against the in-game UI or decoded as a single effect. Three relevant save records are `StrataGrowthMultiplier.amount_purchased = 12`, `UllrStrataGrowthMultiplier.amount_purchased = 10`, and `VerminusStrataGrowthMultiplier.amount_purchased = 0`. These are upgrade levels, **not the effective multiplier**. Candidate implementation flow: tick → bar progress → full bar completion → apply effective Growth Multiplier to earned Growth levels → calculate always-on stat effect from accumulated levels. Preserve full observed +9.8772097931 as regression target; do not assume it equals one standalone source's bonus.
