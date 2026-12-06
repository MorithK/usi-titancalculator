# Current Cross-stat Bonus Source Audit

**Status:** Refreshed 2026-12-06 from 116 current source files. [Detailed change log](./refresh-change-log.md) · [JSON occurrence registry](./exact-label-candidates.json) · [Nine source observation batches](./observations/).

## Current counts

- **755 individual modifier observations**, **506 exact tooltip labels**.
- **106 labels recur across more than one stat file**; **497 count-prefix-normalized labels**, **108 with cross-stat reuse**.
- **8 stat files** have no parseable modifier rows (inspect raw evidence, not necessarily zero).
- **33 source files** explicitly list missing modifiers.
- Synth Speed: **65 observed modifiers**, **11 exact labels** matching other target stats, **2 additional count-normalization-only aliases.

## Highest-reuse exact tooltip labels

| Exact label | Distinct stat targets | Target areas |
|---|---:|---|
| Compute Strata: Strata Nodes | 10 | Battle, Cores, Resource |
| Reintegration: Reintegration | 10 | Battle, Cores, Reactor, Resource, Synth |
| Ship: Titan Utilities | 10 | Reactor, Research, Synth, Void Device, Warp |
| Titan Synth: Titan Modules | 10 | Crew, Reactor, Research, Synth, Warp |
| Reinforce: Titan Building | 9 | Crew, Reactor, Research, Resource, Synth, Void Device, Warp |
| Shard: Capital Research Shard XIV | 8 | Research |
| Alien Synth: Alien Integration | 7 | Crew, Research, Synth, Void Device, Warp |
| 2x Residuum: Titan Battle | 6 | Battle, Cores |
| 2x Shard: Titan Shard XIV | 6 | Battle, Cores |
| 4x Splicing: Combat Adaptation | 6 | Battle, Cores |
| 5x Research: Battle Tech | 6 | Battle, Cores |
| 5x Splicing Corruption: Titan Battle | 6 | Battle, Cores |
| Fleet: Battle Clear Bonus | 6 | Compute, Crew, Reactor, Synth, Warp |
| Fleet: Titan Battle | 6 | Battle, Cores |
| Powercell: Battle | 6 | Battle, Cores |
| Reinforce: Task List Upgrade | 6 | Reactor, Research, Synth, Warp |
| Reintegration: Titan Combat | 6 | Battle, Cores |
| Veil Umbra: Titan Battle | 6 | Battle, Cores |
| 2x Splicing: Mastery Gain | 5 | Crew |
| Shard: Mastery Shard XIV | 5 | Crew |
| 2x Reinforce: Reinforce Bonus | 4 | Reactor, Research, Void Device |
| 2x Senectus: Titan Damage | 4 | Battle, Cores |
| 2x Splicing: Alien Potency | 4 | Crew |
| 2x Splicing: Corruption Tolerance | 4 | Crew |
| 2x Tiberinus: Titan Damage | 4 | Battle, Cores |
| 3x Fleet: Titan Damage | 4 | Battle, Cores |
| 3x Research: Titan Damage | 4 | Battle, Cores |
| Compute Iteration: Titan Damage | 4 | Battle, Cores |
| Compute Strata: Growth Upgrades | 4 | Crew, Reactor, Synth, Warp |
| Fixture 4: Titan Damage | 4 | Battle, Cores |
| Fleet: Starting Rank Points | 4 | Crew |
| Module: Titan Damage Amplifier | 4 | Battle, Cores |
| Reinforce: Splice Scaling | 4 | Crew |
| Shard: Versatile Shard XIV | 4 | Compute, Crew, Reactor, Synth |
| Splicing Humanity: Starting Rank Points | 4 | Crew |

**Do not conflate labels and source identities.** `Compute Strata: Growth Upgrades` is the clearest counterexample: **4 target-specific Compute Growth tracks** share the in-game label (Synth Speed, Warp Discharge Speed, Mastery Gain and Overdrive Charge Speed). The Compute domain owns their growth levels/availability; each consumes its own effect. [Compute details](../Compute/strata-growth-targets.md).

## Synth Speed: exact-label cross-stat reuse

| Synth bonus label | Other stat files | Matching targets |
|---|---:|---|
| Compute Strata: Growth Upgrades | 3 | Crew/Global/mastery-gain-multiplier.md, Reactor/overdrive-speed.md, Warp/warp-discharge-speed.md |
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

## Synth Speed: count-prefix-only potential aliases

| Synth bonus label | Different count label(s) | Targets |
|---|---|---|
| 2x Shard: Synth Shard XIV | Shard: Synth Shard XIV | Synth/alien-synth-speed-multiplier.md, Synth/fixture-creation-speed.md |
| 4x Reinforce: Synth Speed | 2x Reinforce: Synth Speed | Synth/alien-synth-speed-multiplier.md |

**52 Synth entries have no cross-stat match under these two narrow criteria.** That does not establish the absence of game dependencies.

## Reference-model boundaries

1. **Stat → effect → source** is many-to-many. Producer system, target stat and consuming UI calculator are separate.
2. Candidate exact-label groups need save-field and existing Supabase reference reconciliation before assigning canonical IDs.
3. **Shards/V-Device** is an independent calculator even when a Shard contributes to Synth/Crew/other stat targets; Core owns Infusion management and Crew consumes relevant effects.
4. **Compute Strata Growths** need distinct growth track definitions, availability rules and separate effects for target stats. `SGOverdrive` appears on **entry to Strata 8** (after completing Strata 7); level-zero initial state is a documented implementation assumption, not a measured value.
5. The Titan Task List fixes required pre-Titan progression (Synth regular materials through T17 Infinite, T1 Alien Synth, Fixture Rows 1–3; Reactor loop 12; Research to 1e99/specimen max; Warp through Rumina; Key Shards; Fleet through Galaxy 10; Sector 149). Equipment/activation and later Titan progression remain distinct.
6. Preserve raw `Nx` group prefixes, additive/multiplicative operation stages, signed notation, unresolved missing labels and source version evidence.

**This document is current as of the captured raw markdown blob SHAs, but is not a verified formula registry.**
