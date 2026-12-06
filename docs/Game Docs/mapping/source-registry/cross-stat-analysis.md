> **Refresh notice (2026-12-06):** The original exact-label audit below used snapshots before updated Crew bonus files were committed. In particular, the current `Crew/Global/mastery-gain-multiplier.md` now includes `Compute Strata: Growth Upgrades ×20.2`; it was **absent from the older 743-row dataset**. Consequently the historical counts below are an audit of the earlier snapshot, not the latest complete repository census. The Compute source has **four target-specific growth tracks**: Synth Speed, Warp Discharge Speed, Mastery Gain and Overdrive Charge Speed. See [four growth tracks](../Compute/strata-growth-targets.md). Rebuild all nine observation batches and candidate counts after the latest Crew bonus changes before importing them as reference data.

# Cross-stat Bonus Source Registry: Exact-label Matching (First Pass)

**Audited:** 2026-12-06. **Inputs:** all 116 raw `Game Docs/bonuses/` stat files; see [nine observation JSON files](./observations/). **Output files:** [Exact-label occurrence registry](./exact-label-candidates.json) and this report.

## Coverage and caveats

- **116 stats examined**; **743 parsed modifier observations**.
- **496 distinct exact tooltip strings**, of which **106 occur in more than one target stat file**.
- **488 strings after removing a leading `N x` display count**; **107 occur across multiple stats**. This normalized matching is **candidate alias discovery only**, not safe for automated deduplication.
- **9 raw files have no parseable modifier entries** (see audit list below). They are *not verified empty statistics*.
- **65 Synth Speed entries**; **11 have an exact-label match in other target files**, and **2 more have a count-prefix-normalized-only match**.

**Crucial:** equal tooltip labels are candidates for one upstream source identity, not proof of identical formula, source record, stacking mechanism, or activation. Matching a source can generate different effect amounts and operations per target. A label with a leading count can be an aggregate of multiple upgrades.

## Synth Speed: exact repeated source labels

| Source label in Synth Speed | Other stat files | Other exact-match targets |
|---|---:|---|
| Compute Strata: Growth Upgrades | 2 | Reactor/overdrive-speed.md, Warp/warp-discharge-speed.md |
| Alien Synth: Alien Integration | 6 | Crew/Global/adaptation-speed.md, Crew/Global/resistance-rate.md, Research/bonus-to-specimen-research.md, Research/specimen-gain-bonus.md, Void Device/shard-drop-amount.md, Warp/warp-discharge-speed.md |
| Shard: Manifest Shard X | 1 | Void Device/shard-drop-amount.md |
| Shard: Flex Shard XI | 1 | Warp/warp-core-charge-speed.md |
| Reinforce: Task List Upgrade | 5 | Reactor/overdrive-speed.md, Research/bonus-to-applied-research.md, Research/bonus-to-fundamental-research.md, Research/bonus-to-specimen-research.md, Warp/warp-discharge-speed.md |
| Ship: Titan Utilities | 9 | Reactor/overdrive-speed.md, Research/bonus-to-applied-research.md, Research/bonus-to-fundamental-research.md, Research/bonus-to-specimen-research.md, Synth/alien-synth-speed-multiplier.md, Synth/fixture-creation-speed.md, Void Device/shard-drop-amount.md, Warp/warp-core-charge-speed.md, Warp/warp-skein-gain.md |
| Overdrive: Synth Active | 1 | Synth/synth-output-multplier.md |
| 3x Reinforce: Reinforce Bonus | 2 | Resource/capital-resource-gain.md, Void Device/previously-completed-shard-drop-amount.md |
| Reinforce: Titan Building | 8 | Crew/Global/resistance-adaptation-coefficient.md, Reactor/overdrive-speed.md, Research/bonus-to-applied-research.md, Research/bonus-to-fundamental-research.md, Research/bonus-to-specimen-research.md, Resource/capital-resource-gain.md, Void Device/previously-completed-shard-drop-amount.md, Warp/warp-discharge-speed.md |
| Reintegration: Reintegration | 9 | Battle/titan-damage.md, Battle/titan-max-shields.md, Cores/Titan Array/damage.md, Cores/Titan Cannon/damage.md, Cores/Titan Laser/damage.md, Cores/Titan Shield/max-shields.md, Reactor/overdrive-speed.md, Resource/veil-fragment-gain.md, Synth/fixture-creation-speed.md |
| Fleet: Battle Clear Bonus | 5 | Compute/compute-throughput.md, Crew/Global/mastery-gain-multiplier.md, Reactor/overdrive-speed.md, Synth/fixture-creation-speed.md, Warp/warp-skein-gain.md |

## Synth Speed: normalized-only potential aliases (do not merge yet)

| Synth Speed label | Other observed exact label(s) with different leading count | Other stat files |
|---|---|---|
| 2x Shard: Synth Shard XIV | Shard: Synth Shard XIV | Synth/alien-synth-speed-multiplier.md, Synth/fixture-creation-speed.md |
| 4x Reinforce: Synth Speed | 2x Reinforce: Synth Speed | Synth/alien-synth-speed-multiplier.md |

**No cross-stat match found for 52 other Synth Speed labels** by these two strict methods; these are not necessarily unique game sources. See the full 65-entry [Synth Speed source inventory](./synth-speed.md) and the JSON observation files for source values.

## High-reuse exact labels across the entire stat graph

| Exact tooltip label | Distinct stat targets | Target areas |
|---|---:|---|
| Compute Strata: Strata Nodes | 10 | Battle, Cores, Resource |
| Reintegration: Reintegration | 10 | Battle, Cores, Reactor, Resource, Synth |
| Titan Synth: Titan Modules | 10 | Crew, Reactor, Research, Synth, Warp |
| Ship: Titan Utilities | 10 | Reactor, Research, Synth, Void Device, Warp |
| Reinforce: Titan Building | 9 | Crew, Reactor, Research, Resource, Synth, Void Device, Warp |
| Shard: Capital Research Shard XIV | 8 | Research |
| Alien Synth: Alien Integration | 7 | Crew, Research, Synth, Void Device, Warp |
| 2x Shard: Titan Shard XIV | 6 | Battle, Cores |
| Powercell: Battle | 6 | Battle, Cores |
| 5x Research: Battle Tech | 6 | Battle, Cores |
| 2x Residuum: Titan Battle | 6 | Battle, Cores |
| 4x Splicing: Combat Adaptation | 6 | Battle, Cores |
| 5x Splicing Corruption: Titan Battle | 6 | Battle, Cores |
| Reintegration: Titan Combat | 6 | Battle, Cores |
| Fleet: Titan Battle | 6 | Battle, Cores |
| Veil Umbra: Titan Battle | 6 | Battle, Cores |
| Fleet: Battle Clear Bonus | 6 | Compute, Crew, Reactor, Synth, Warp |
| Shard: Mastery Shard XIV | 6 | Crew |
| Reinforce: Task List Upgrade | 6 | Reactor, Research, Synth, Warp |
| 2x Splicing: Mastery Gain | 5 | Crew |
| Compute Iteration: Titan Damage | 4 | Battle, Cores |
| Module: Titan Damage Amplifier | 4 | Battle, Cores |

This list is sorted by reuse count, **not** formula confidence or implementation priority.

## Proposed cross-reference rules for Supabase

1. Create an independent, stable `source_code` **only after** matching the tooltip label to a specific save-state entity or immutable prerequisite. One upstream entity may have multiple source-to-stat effects.
2. Preserve original tooltip labels and leading `Nx` prefixes as observations/aliases. Do not generate permanent DB keys solely from normalized labels.
3. Each effect links `source_id → stat_id`, with independent operation, stage order, formula, activation, version and evidence.
4. A source may produce **different effect values for different stats**, even when its label is the same. Do not reuse displayed rounded multipliers as reusable coefficients.
5. **Shards / Void Device** is its own owning calculator. Shared source state is projected into Synth, Crew and other consuming calculators. **Infusions** are tracked on Core and consumed in Crew; use the same ownership/display distinction.
6. For the fixed Titan-entry prerequisites: regular Synth materials through T17 Infinite, all T1 Alien materials, Fixtures Rows 1–3, Reactor loop 12, Research 1e99 plus specimen max, Warp through Rumina, all Key Shards unlocked, Fleet completion through Galaxy 10, and Sector 149 beaten. Later expansions and actively equipped Shards remain separate.
7. A file with zero parsed modifiers, or a game breakdown declaring a missing modifier, requires manual investigation before claiming the calculated stat is complete.

## Raw extracts with no parsed modifier rows

- `Battle/titan-armor-damage.md`
- `Battle/titan-shield-damage.md`
- `Crew/Global/discipline-mastery-gain-multiplier.md`
- `Crew/Global/mastery-gain-sector-start.md`
- `Research/verdanix-specimen-gain-bonus.md`
- `Research/wraithtex-specimen-gain-bonus.md`
- `Research/xyloquant-specimen-gain-bonus.md`
- `Research/yttaldar-specimen-gain-bonus.md`
- `Research/zephyrion-specimen-gain-bonus.md`

## Next verification priority

Map the highest-reuse exact-label sources to save keys and already-existing Supabase tables first (`Ship: Titan Utilities`, `Reintegration: Reintegration`, `Titan Synth: Titan Modules`, `Alien Synth: Alien Integration`, and relevant Shards). Resolve Synth Speed's leading-count aliases by inspecting game source records. Only then promote exact-label candidates to verified canonical source identities.

**No Supabase SQL, React or TypeScript changes performed.**
