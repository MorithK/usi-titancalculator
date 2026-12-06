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

**Next:** Identify save keys for `stratas_completed`, the four growth tracks, growth multiplier and active Growth selections. Validate against screenshots across an additional Strata completion or level purchase. Confirm whether the user interface automatically moves from one growth to the next with Auto Next enabled.


## Controlled Base 6 Finalizing Renovation comparison (2026-12-06)

**Evidence:** Two user-supplied original exports from 2026-11-05, both game version `0.90.2.3`, compressed save strings beginning `H4sIAAAAAAAACuy9XZP` (before upgrade) and `H4sIAAAAAAAACuy925L` (after upgrade). A historical in-game screenshot from this state shows Growth Multiplier **1.84682**, **7 completed Stratas**, four visible Growth tracks **Synth Speed, Warp Discharge Speed, Base Production, Mastery Gain**; Base Growth +0.00125, +0.0000625, +0.0025, +0.00125; caps/effects ×15, ×1.7, ×29, ×15 respectively.

**Verified decoded save difference:** The Base 6 renovation record changes `finalized:false → true` (with `_renovation_number:3` in both files), independently corroborating the player's stated completed action. The Compute record's `strata_growths` includes:
- **Before Renovation:** `SGBaseProduction = {active:false, hidden:false, highest_level_reached:11200, level:11200, progress:0, unlocked:true}`.
- **After Renovation:** `SGBaseProduction = {active:false, hidden:true, highest_level_reached:11200, level:0, progress:0, unlocked:true}`.
- The other three `strata_growths` keys (**`SGMasteryGain`, `SGSynthSpeed`, `SGWarpDischarge`**) remain present with `hidden:false`, `unlocked:true`, and `level:11200` in both saves.
- `strata_growth_auto_next:true` on both saves.
- The `strata_data` objects contain Stratas `one` through `eight`: `one`–`seven` have `completed_this_time:true`; `eight` has `completed_this_time:false` in both.

**Interpretation, with evidence confidence:** Finishing Base 6's **Finalizing Renovation** hides/resets **current Base Production growth** while retaining `highest_level_reached`; its `unlocked` flag remains true. Therefore `hidden` and `unlocked` are independent, and a hidden growth may still retain historical progress. This before/after pair confirms removal of Base Production from visible selectable Growth tracks, **not** the origin or unlock trigger of Overdrive.

**Unverified hypothesis:** Overdrive Charge Speed Growth appears once Strata 8 is completed and Strata 9 becomes available. This is consistent with the user's newer screenshot showing 8 completed Stratas and Overdrive in place of Base Production, but **neither November 5 export contains an Overdrive growth record or crosses the 8→9 unlock boundary**. To verify, compare exports immediately before and after completing Strata 8, ideally without other unlock changes.

### Implications for state mapping

- Distinguish `unlocked`, `hidden`, `level`, `highest_level_reached`, `active`, and `progress` in each per-growth record.
- A Growth track can be **game-version or progression gated**, and the visible list is not necessarily a fixed four-member set. At least five distinct historical track identities now exist: `SGSynthSpeed`, `SGWarpDischarge`, `SGMasteryGain`, `SGBaseProduction`, and a later **Overdrive Charge Speed** track (save key still to verify).
- Model availability rules separately from effect formulas and historical progression. Do not treat a hidden track as deleted or its stored history as current effect.
- Preserve the old four-track screenshot and latest screenshot as **separate version/progression observations**; revise earlier statements that the Compute system necessarily has exactly four lifetime tracks.

