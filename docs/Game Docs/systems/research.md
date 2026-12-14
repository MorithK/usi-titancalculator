# Research

**Documentation status:** Initial source-grounded outline. **Formula verification:** Incomplete.

**Primary reference:** [Unnamed Space Idle Wiki — Research](https://spaceidle.game-vault.net/wiki/Research). Additional observations come from the player's saved-game and bonus snapshots.

## Game mechanics

Research branches each have their **own income** and progression, while unlocked rewards grant bonuses as bars fill. The wiki distinguishes normal, capital and specimen research in different progression phases.

**Five specimen types:** Zephyrion, Yttaldar, Xyloquant, Wraithtex, Verdanix. Their gain and research bonuses must remain separate, despite shared global specimen modifiers.

## Existing bonus snapshots

See [Applied Research](../bonuses/Research/bonus-to-applied-research.md), [Fundamental Research](../bonuses/Research/bonus-to-fundamental-research.md) and [Specimen Research](../bonuses/Research/bonus-to-specimen-research.md). The [Research folder](../bonuses/Research/) also reserves per-specimen gain and research files, some intentionally empty.

## Calculator requirements

Import progress and levels **per branch**, calculate the currently unlocked reward effects, and account for resource rate and completion time. Do not assume bonuses only apply when a bar is fully filled: the wiki says rewards accumulate during filling.

## Unknowns

Determine the exact saved record names, tier scaling, simultaneous research allocation behavior, and the interaction between global and specimen-specific gain/research multipliers. Mark formulas as unverified until compared with in-game breakdowns.


## Next steps

Map saved keys and numeric formulas, verify against at least one game snapshot, then link the implemented calculation and its tests.

**Last reviewed:** 2026-11-26.


## Titan-era Capital Research branches and levels (player-confirmed 2026-12-06)

Titan-era Capital Research uses **two independently displayed branches**, **Applied Research** and **Fundamental Research**. The player identifies the Titan-era research range as **e103 through e126** so far, after the mandatory pre-Titan completion gate at **1.00e99**. This is a range of *research cost/progression tiers*, **not** the numeric value of the multiplicative Research contribution. The player's current run has reached only **e120**, so do not imply later rows are owned or completed.

Screenshots show the older completed research layout with Applied items such as Titan Array Capacity, Compute Throughput, Capital Resource Gain, Titan Damage, Overdrive Charge Speed and Fixture Speed; Fundamental items include Module Slot, Resistance Rate, Synth Speed, Titan Shields, Veil Fragment Gain and Warp Charge Speed. The newer tiers show a different row arrangement and other targets (e.g., Antum Components, Strata Expertise Gain, Residuum Gain, Adaptation Speed). The images represent **different tiers/scroll positions**, not mutually exclusive layouts or independently verified exhaustive lists. Some lower-tier rows display full progress while newer e124–e126 rows show zero progress.

### Crew Research upgrade reference: Google Sheet

**Source:** `USI - Titan Calulator`, `ReferenceData!U141:Z158` (read 2026-12-06). This is a partially filled **lookup list**, not the game's exhaustive Research graph.

| Fundamental Research target | Level / tier | Listed bonus | Bonus operation |
|---|---|---:|---|
| Adaptation Speed | e106 | ×3 | multiply |
| Adaptation Speed | e110 | ×3 | multiply |
| Adaptation Speed | e113 | ×2.5 | multiply |
| Adaptation Speed | e117 | ×2.5 | multiply |
| Adaptation Speed | e121 | ×2 | multiply |
| Adaptation Speed | e125 | ×2 | multiply |
| Discipline Scaling Delay | e109 | +5 | additive (as sheet Type; exact game aggregation stage needs verification) |
| Discipline Scaling Delay | e115 | +5 | additive |
| Discipline Scaling Delay | e123 | +5 | additive |
| Resistance Rate | e104 | ×1.25 | multiply |
| Resistance Rate | e107 | ×1.25 | multiply |
| Resistance Rate | e110 | ×1.25 | multiply |
| Resistance Rate | e113 | ×1.25 | multiply |
| Resistance Rate | e117 | ×1.25 | multiply |
| Resistance Rate | e121 | ×1.25 | multiply |
| Resistance Rate | e125 | ×1.25 | multiply |

**Confirmed interpretation of grouped stat breakdown prefixes:** In labels such as `3x Research: Adaptation Speed` → `4x Research: Adaptation Speed` or `4x Research: Resistance Rate` → `5x Research: Resistance Rate`, the integer is a **count of individual Research contributions**. With the mapped upgrades through e120, there are four Adaptation Speed entries (106, 110, 113, 117) and five Resistance Rate entries (104, 107, 110, 113, 117). This fits the newer observed labels. The observed count is **not** an upgrade level and not a source identity: model the individual tier/branch Research upgrades and derive grouped counts for display. The next two entries for each multiplier are e121 and e125, beyond this run's reported e120 reach.

**Model boundary:** Each Research upgrade has a canonical target stat, branch (Applied/Fundamental when independently verified), tier/required cost, bonus operation and value/formula. **Player confirmation (2026-12-06): All 16 Crew Research upgrades in `ReferenceData!U141:Z158` belong to the Fundamental Research branch.** Treat this as confirmed branch ownership for these mapped entries only; other Research upgrades still need branch assignment. Store player completion/progress separately from fixed upgrade definitions. A saved grouped `Nx Research` tooltip is evidence for total active contributions, not a substitute for underlying definitions.

**Mapping backlog:** Extend this reference for the other Research effects (not only Crew); reconcile screenshots, save field identities, tier progression e121–e126 and game-version changes. Preserve status `unmapped` for Research upgrades not yet observed.


**Branch confirmation (2026-12-06):** The player explicitly confirmed that the entire mapped 16-upgrade Crew Research set belongs to **Fundamental**, not Applied. Other Titan Research targets must still be classified separately.


### Fundamental Module Slot threshold confirmation (2026-12-12 local)
Screenshot 042928 confirms Fundamental Research Module Slot at 1e103, completed, granting +1 Active Module Slot per preceding live breakdown. Also shows completed Resistance Rate and Synth Speed at 1e104 each, Titan Shields, Veil Fragment Gain and Warp Charge Speed at 1e105 each. Fundamental Research rate 1.99e102/s at capture. Exact save identifier and latter five reward magnitudes not established by this screenshot. No SQL/application changes.


### U170 AF research mixed run checkpoint (025400 save, 2026-12-14 UTC)
Paired 015917→025400 saves (3272.873s). Eight Applied and eight Fundamental records amount_have0→1. Applied: ARAlignmentGain3 (1e115); ARTitanComputeThroughput4, ARTitanCapitalResourceGain4 (1e116 each); ARTitanDamage4, ARTitanODSpeed4, ARFixtureSpeed4 (1e117 each); ARTitanSpecimenResearch4, ARStrataExpertiseGain4 (1e118 each). Fundamental: FRTitanDiscplineScalingDelay4 (1e115); FRTitanVeilFragmentGain4, FRTitanWarpSpeed4 (1e116 each); FRTitanResiduumGain5, FRAdaptationSpeed5, FRTitanAcclimationRate5 (1e117 each); FRTitanSynthSpeed5, FRTitanMaxShields5 (1e118 each). Parenthetical amounts are saved resources_in rounded to nominal scientific values, not independently measured cost formulas. ResearchArea focus AllResearch at both endpoints. Mixed focus; no isolated research rate validation.
