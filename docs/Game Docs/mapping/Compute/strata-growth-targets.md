# Compute Strata Growth Tracks: Source-to-Stat Mapping

**Evidence:** Player-provided Compute Strata screenshot (2026-12-06), current [Synth Speed](../../bonuses/Synth/synth-speed.md), [Mastery Gain](../../bonuses/Crew/Global/mastery-gain-multiplier.md), [Warp Discharge Speed](../../bonuses/Warp/warp-discharge-speed.md), [Overdrive Charge Speed](../../bonuses/Reactor/overdrive-speed.md) raw extracts, and [Compute wiki](https://spaceidle.game-vault.net/wiki/Compute).  
**Status:** Four distinct growth tracks confirmed by screenshot. Numerical growth/cap equations and save keys not yet verified.

## Core modeling decision

The displayed tooltip source label **`Compute Strata: Growth Upgrades`** groups bonuses from **four separate upgrades**, each targeting a different stat. One shared upstream **Compute Strata Growth system** owns the progression and cap mechanics, but model **four separate track definitions and four effect-to-stat records**, not a single numeric source applied to all targets.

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

**Next:** Identify save keys for `stratas_completed`, the four growth tracks, growth multiplier and active Growth selections. Validate against screenshots across an additional Strata completion or level purchase. Confirm whether the user interface automatically moves from one growth to the next with Auto Next enabled.
