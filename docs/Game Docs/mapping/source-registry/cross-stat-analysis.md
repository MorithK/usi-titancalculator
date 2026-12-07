# Current Cross-stat Bonus Source Audit

**Refreshed 2026-12-06** from all **116** latest raw bonus extracts, including updated Crew, Research and specimen Mastery breakdowns. [Change log](./latest-refresh.md) · [Exact-label observations](./exact-label-candidates.json) · [SHA-tracked batches](./observations/).

- **805** modifier observations; **531** exact UI labels; **125** labels shared by multiple stats.
- **2** raw stat files contain no parsed bonus modifiers; **26** files explicitly note missing bonuses.
- A tooltip label is **not necessarily one source**. `Compute Strata: Growth Upgrades` appears across four target stats, but each Growth has its own state/effect. `Nx Research` counts group distinct Research upgrades. Shard color/link/Dissonance contributions are separately gated but may be combined for UI display.

## Most-shared labels

| Label | Distinct target stats |
|---|---:|
| Titan Synth: Titan Modules | 11 |
| Compute Strata: Strata Nodes | 10 |
| Reintegration: Reintegration | 10 |
| Ship: Titan Utilities | 10 |
| Reinforce: Titan Building | 9 |
| Alien Synth: Alien Integration | 7 |
| Fleet: Battle Clear Bonus | 7 |
| Shard: Mastery Shard XV | 7 |
| 2x Residuum: Titan Battle | 6 |
| 2x Shard: Titan Shard XIV | 6 |
| 4x Splicing: Combat Adaptation | 6 |
| 5x Research: Battle Tech | 6 |
| 5x Splicing Corruption: Titan Battle | 6 |
| Fleet: Titan Battle | 6 |
| Powercell: Battle | 6 |
| Reinforce: Task List Upgrade | 6 |
| Reintegration: Titan Combat | 6 |
| Shard: Specimen Shard XV | 6 |
| Veil Umbra: Titan Battle | 6 |
| Compute Strata: Growth Upgrades | 5 |
| Shard: Capital Research Shard XV | 5 |
| 2x Reinforce: Reinforce Bonus | 4 |
| 2x Senectus: Titan Damage | 4 |
| 2x Splicing: Alien Potency | 4 |
| 2x Splicing: Corruption Tolerance | 4 |
| 2x Splicing: Mastery Gain | 4 |
| 2x Splicing: Resistance Rate | 4 |
| 2x Tiberinus: Titan Damage | 4 |
| 3x Fleet: Titan Damage | 4 |
| 3x Research: Titan Damage | 4 |
| Compute Iteration: Titan Damage | 4 |
| Fixture 4: Titan Damage | 4 |
| Fleet: Starting Rank Points | 4 |
| Module: Titan Damage Amplifier | 4 |
| Reinforce: Splice Scaling | 4 |

## Next verification work

Use the normalized Supabase reference tables to assign canonical IDs only to verified source identities. Reuse existing Warp, Crew, Core reference definitions; do not copy mutable player upgrade levels into shared references. Check formula/effect activation using aligned saves. Synth Speed remains the recommended vertical slice in [detailed mapping](../synth/synth-speed.md).
