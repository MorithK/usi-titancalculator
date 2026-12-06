# Mastery Gain Multiplier: Source Mapping

**Target stat:** `mastery_gain_multiplier`. **Consuming calculator:** Crew.  
**Raw evidence:** [Current in-game extract](../../../bonuses/Crew/Global/mastery-gain-multiplier.md).  
**Mapping reviewed:** 2026-12-06. **Data status:** Observed, formulas/save paths mostly unverified.

**Current snapshot:** Base **1**, total multiplier **×4.40e21**, final stat **4.40e21**; **23** multiplicative contributions.

This page supersedes an earlier generated mapping based on **2.11e18** with 19 entries. The old values were observations from a different snapshot, not static coefficients, and should not be used as the current reference.

## Current bonus source inventory

| In-game source label | Observed factor | Operation | Producing domain | Verified save key/formula |
| --- | ---: | --- | --- | --- |
| Splicing Lab Core: Mastery + 2% | ×2.6 | multiply | Crew / Splicing | TBD |
| Splicing Lab Core: Mastery Gain | ×2.5 | multiply | Crew / Splicing | TBD |
| Compute Strata: Growth Upgrades | ×20.2 | multiply | Compute / Strata | TBD |
| Titan Synth: Titan Modules | ×181 | multiply | Titan Synth | TBD |
| Alien Synth: Penum Extract | ×1.25 | multiply | Alien Synth | TBD |
| Module: Mastery Imbuer | ×3 | multiply | Module | TBD |
| Synth: Synth Mastery Gain | ×2.5 | multiply | Synth | TBD |
| Shard: Mastery Shard XV | ×3.22 | multiply | Shards / Void Device | TBD |
| Base: Base 5 Finalized | ×5 | multiply | Base | TBD |
| Powercell: Mastery | ×8.92 | multiply | Powercell | TBD |
| 6x Research: Mastery Gain | ×64 | multiply | Research | TBD |
| Research: Mastery Tech | ×18.68 | multiply | Research | TBD |
| 5x Warp: Crew Mastery Gain | ×28.69 | multiply | Warp | TBD |
| 2x Residuum: Mastery Gain | ×28.93 | multiply | Residuum | TBD |
| 2x Rumina: Mastery Gain | ×4 | multiply | Rumina | TBD |
| Ullr: Mastery Gain | ×3.5 | multiply | Ullr | TBD |
| Spliced Phenomenologist: Enhanced Mastery | ×20 | multiply | Crew / Splicing | TBD |
| Spliced Phenomenologist: Corrupt Mastery | ×23.7 | multiply | Crew / Splicing | TBD |
| Splicing Humanity: Mastery Support | ×2 | multiply | Crew / Splicing | TBD |
| AI Fleet: AI Crew Mastery | ×1.1 | multiply | AI Fleet | TBD |
| Fleet: Battle Clear Bonus | ×6.83 | multiply | Fleet | TBD |
| Fleet Unstable: Unstable Mastery Gain | ×103.17 | multiply | Fleet Unstable | TBD |
| 2x Fleet: Crew Mastery | ×13.5 | multiply | Fleet | TBD |

## Compute Strata Growth Upgrade contribution

**Confirmed missing source now restored:** `Compute Strata: Growth Upgrades ×20.2`. It represents the **Mastery Gain** member of four independent Strata Growth tracks, rather than a single shared value used by all targets. Other tracks target Synth Speed, Warp Discharge Speed, and Overdrive Charge Speed. Canonical Strata Growth definitions and player-specific levels belong in the Compute domain; Crew consumes the evaluated Mastery effect. The current screenshot shows Mastery growth at **0.0/10.0**, with **Stat Cap ×20.2** and **Current Effect ×20.2** after **8 Stratas Completed**. Do not infer the full progression formula from these observations.

See [Four Compute Strata Growth tracks](../../Compute/strata-growth-targets.md).

## Verification backlog

- Confirm source game-save identifiers, per-source formulas, conditions and game-version applicability.
- Check which Crew Snapshot factors changed and distinguish upgrades added from purely numeric progression changes.
- Rebuild the cross-stat source registry against current Crew snapshots; its earlier count-based reports are historical.
- Do not conflate `mastery_gain_multiplier` with `discipline_mastery_gain_multiplier` or other independent Crew stats.
