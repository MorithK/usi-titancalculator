# Registry Refresh Change Log (2026-12-06)

**Scope:** Full re-extraction from current `Game Docs/bonuses/` markdown for every stat, preserving exact labels, modifier stages, source blob SHAs, target file, line number, and displayed values.

| Metric | Previous audit | Current refresh |
|---|---:|---:|
| Stat files | 116 | 116 |
| Modifier observations | 743 | 755 |
| Exact tooltip labels | 496 | 506 |
| Exact labels reused across distinct stat files | 106 | 106 |
| Prefix-normalized candidate labels | 488 | 497 |
| Prefix-normalized cross-stat candidate labels | 107 | 108 |
| Synth Speed modifier observations | 65 | 65 |
| Synth Speed exact cross-stat matches | 11 | 11 |
| Synth Speed normalized-only matches | 2 | 2 |

12 new exact labels, 2 no longer present, 17 existing labels with changed observed values and/or targets. These reflect **current raw files**, not guaranteed temporal differences in the same save.

## New labels

- `2x Reinforce: Rapid Development`
- `2x Shard: Corruption Shard XIV`
- `4x Research: Adaptation Speed`
- `5x Research: Resistance Rate`
- `Module: Mastery Imbuer`
- `Residuum: Discipline Scaling Delay`
- `Shard: Mastery Shard XV`
- `Splicing Lab Core: Mastery Gain`
- `Ullr: Discipline Scaling Delay`
- `Ullr: Mastery Gain`
- `Ullr: Resistance Rate`
- `Ullr: Starting Rank Points`

## Removed or superseded exact labels

- `3x Research: Adaptation Speed`
- `4x Research: Resistance Rate`

## Existing labels with changed observations

| Label | Previous target count | Current target count | Previous sample | Current sample |
|---|---:|---:|---|---|
| 2x Splicing: Alien Potency | 4 | 4 | Crew/Engineer/engineer-alien-potency.md: x1.4688; Crew/Phenomenologist/phenomenologist-alien-potency.md: x1.4416 | Crew/Engineer/engineer-alien-potency.md: x1.5232; Crew/Phenomenologist/phenomenologist-alien-potency.md: x1.496 |
| 2x Splicing: Corruption Tolerance | 4 | 4 | Crew/Engineer/engineer-base-corruption-cap.md: +161; Crew/Phenomenologist/phenomenologist-base-corruption-cap.md: +150 | Crew/Engineer/engineer-base-corruption-cap.md: +188; Crew/Phenomenologist/phenomenologist-base-corruption-cap.md: +177 |
| 2x Splicing: Mastery Gain | 5 | 5 | Crew/Engineer/engineer-mastery-gain-multiplier.md: x1047.6; Crew/Phenomenologist/phenomenologist-mastery-gain-multiplier.md: x860.4 | Crew/Engineer/engineer-mastery-gain-multiplier.md: x1522.8; Crew/Phenomenologist/phenomenologist-mastery-gain-multiplier.md: x1335.6 |
| 2x Splicing: Resistance Rate | 3 | 3 | Crew/Engineer/engineer-resistance-rate-multiplier.md: x149.88; Crew/Phenomenologist/phenomenologist-resistance-rate-multiplier.md: x125.13 | Crew/Engineer/engineer-resistance-rate-multiplier.md: x213.81; Crew/Phenomenologist/phenomenologist-resistance-rate-multiplier.md: x125.13 |
| Splicing: Wraithtex Infusion | 2 | 2 | Crew/Engineer/engineer-wraithtex-resistance-rate-multiplier.md: x1.9965; Crew/Technician/technician-wraithtex-resistance-rate-multiplier.md: x9.23 | Crew/Engineer/engineer-wraithtex-resistance-rate-multiplier.md: x3.11; Crew/Technician/technician-wraithtex-resistance-rate-multiplier.md: x9.23 |
| Splicing: Yttaldar Infusion | 2 | 2 | Crew/Engineer/engineer-yttaldar-resistance-rate-multiplier.md: x10.7; Crew/Phenomenologist/phenomenologist-yttaldar-resistance-rate-multiplier.md: x6.37 | Crew/Engineer/engineer-yttaldar-resistance-rate-multiplier.md: x16.29; Crew/Phenomenologist/phenomenologist-yttaldar-resistance-rate-multiplier.md: x6.37 |
| Splicing: Zephyrion Infusion | 2 | 2 | Crew/Engineer/engineer-zephyrion-resistance-rate-multiplier.md: x10.19; Crew/Researcher/researcher-zephyrion-resistance-rate-multiplier.md: x1.9965 | Crew/Engineer/engineer-zephyrion-resistance-rate-multiplier.md: x15.5; Crew/Researcher/researcher-zephyrion-resistance-rate-multiplier.md: x1.9965 |
| Fixture 4: Adaptation Speed | 1 | 1 | Crew/Global/adaptation-speed.md: x51.19 | Crew/Global/adaptation-speed.md: x5756.13 |
| Shard: Corruption Shard XIV | 2 | 1 | Crew/Global/adaptation-speed.md: x625; Crew/Global/resistance-rate.md: x31.5 | Crew/Global/adaptation-speed.md: x625 |
| Splicing: Corruption Cap | 1 | 1 | Crew/Global/corruption-cap-multiplier.md: +1.15 | Crew/Global/corruption-cap-multiplier.md: +1.4 |
| Splicing Lab Core: Mastery + 2% | 1 | 1 | Crew/Global/mastery-gain-multiplier.md: x2.24 | Crew/Global/mastery-gain-multiplier.md: x2.6 |
| Compute Strata: Growth Upgrades | 3 | 4 | Reactor/overdrive-speed.md: x1.84544; Synth/synth-speed.md: x20.2 | Crew/Global/mastery-gain-multiplier.md: x20.2; Reactor/overdrive-speed.md: x1.84544 |
| Spliced Phenomenologist: Enhanced Mastery | 1 | 1 | Crew/Global/mastery-gain-multiplier.md: x15.18 | Crew/Global/mastery-gain-multiplier.md: x20 |
| Spliced Phenomenologist: Corrupt Mastery | 1 | 1 | Crew/Global/mastery-gain-multiplier.md: x15.53 | Crew/Global/mastery-gain-multiplier.md: x23.7 |
| Fleet Unstable: Unstable Mastery Gain | 1 | 1 | Crew/Global/mastery-gain-multiplier.md: x98.33 | Crew/Global/mastery-gain-multiplier.md: x103.17 |
| Powercell: Resistance Rate | 1 | 1 | Crew/Global/resistance-rate.md: x7.43 | Crew/Global/resistance-rate.md: x12.84 |
| Shard: Mastery Shard XIV | 6 | 5 | Crew/Global/mastery-gain-multiplier.md: x2; Crew/Global/verdanix-mastery-gain-multiplier.md: x29 | Crew/Global/verdanix-mastery-gain-multiplier.md: x29; Crew/Global/wraithtex-mastery-gain-multiplier.md: x29 |

**Notable structure change:** `Compute Strata: Growth Upgrades` appears in **4 distinct stat breakdowns** after the updated Crew Mastery Gain file. The four current target-specific Compute Growth tracks are separate source definitions despite sharing a tooltip label; see [Compute Strata Growth mapping](../Compute/strata-growth-targets.md).

## Extraction QA

**No parseable modifier observations:** 8 files (not necessarily zero bonuses):

- `Battle/titan-armor-damage.md` (Titan Armor Damage)
- `Battle/titan-shield-damage.md` (Titan Shield Damage)
- `Crew/Global/discipline-mastery-gain-multiplier.md` (heading unknown)
- `Research/verdanix-specimen-gain-bonus.md` (heading unknown)
- `Research/wraithtex-specimen-gain-bonus.md` (heading unknown)
- `Research/xyloquant-specimen-gain-bonus.md` (heading unknown)
- `Research/yttaldar-specimen-gain-bonus.md` (heading unknown)
- `Research/zephyrion-specimen-gain-bonus.md` (heading unknown)

**Unparsed modifier-format exceptions:** None. The nonstandard `+-4` value is retained verbatim in the captured entries with a notation.

**Heading/filename mismatches requiring review (excluding common filename abbreviations):**

- `Crew/Technician/technician-resistance-rate-multiplier.md` has in-file heading `Technician Mastery Gain Multiplier`.

**Files declaring missing sources:** 33. The entries are preserved in the nine observation JSON batches.

**Modifier operation counts:** multiply: 661; flat_add: 91; additive_multiplier: 3.

**Snapshot integrity:** Every stat in the nine batch files has its raw markdown source path and blob SHA. Refreshing individual raw files later requires rebuilding the corresponding batch and derived registry. No save keys/formulas were invented.

**Confidence limit:** Identical label is only a candidate source match. The historical game snapshot values are not reference coefficients. Leading `Nx` prefixes might aggregate multiple game upgrades. Preserved `hidden`, `unlocked`, `active` distinctions from Compute observations are not inferred by these tooltip extracts.

**No SQL migrations, inserts, or React/TypeScript changes.**
