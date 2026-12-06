# compute throughput

**Stat domain:** Compute. **Raw source:** [in-game bonus extract](../../bonuses/Compute/compute-throughput.md). **Status:** Source inventory only, unverified mapping (2026-12-06).

**Base:** 1. **Snapshot final:** 9.84e13. **Parsed contributions:** 20. **Missing indicators:** none recorded (not proof of completeness).

## Bonus-to-stat relations

| Original bonus label | Operation | Observed effect | Producing system (candidate) | Era | Player-state key / formula |
|---|---|---:|---|---|---|
| Compute Strata: Compute Throughput | flat_add | +11.75 | Compute Strata | unverified | TBD |
| Compute Enhancer Core: C. TPut + 0.03 | multiply | x3.07 | Compute Enhancer Core | unverified | TBD |
| 3x Compute Enhancer Core: Compute Throughput | multiply | x6 | Compute Enhancer Core | unverified | TBD |
| Compute Iteration: Growth Tradeoff | multiply | x0.64 | Compute Iteration | unverified | TBD |
| Alien Synth: Antum Oil | multiply | x2.49 | Alien Synth | unverified | TBD |
| Module: Compute Throughputter | multiply | x36 | Module | unverified | TBD |
| Shard: Versatile Shard XIV | multiply | x2 | Shard | unverified | TBD |
| Shard: Strata Shard XIV | multiply | x6.5 | Shard | unverified | TBD |
| Powercell: Compute Throughput | multiply | x86.5 | Powercell | unverified | TBD |
| 4x Research: Compute Throughput | multiply | x3.4 | Research | unverified | TBD |
| Research: Throughput Tech | multiply | x4.05 | Research | unverified | TBD |
| 2x Residuum: Compute Throughput | multiply | x10.54 | Residuum | unverified | TBD |
| 2x Senectus: Compute Throughput | multiply | x6.25 | Senectus | unverified | TBD |
| Ullr: Compute Throughput | multiply | x4 | Ullr | unverified | TBD |
| Spliced Researcher: Throughput Study | multiply | x1.97569 | Spliced Researcher | unverified | TBD |
| Spliced Researcher: Throughput Corruption | multiply | x2.71 | Spliced Researcher | unverified | TBD |
| 2x Splicing Corruption: Compute Throughput | multiply | x2.25 | Splicing Corruption | unverified | TBD |
| Reintegration: Compute Throughput | multiply | x4 | Reintegration | unverified | TBD |
| Fleet: Battle Clear Bonus | multiply | x13.55 | Fleet | unverified | TBD |
| Fleet: Compute Throughput | multiply | x2.75 | Fleet | unverified | TBD |

## Calculator mapping policy

Each row is a snapshot, **not a verified formula**. Map source to owning progression system separately from the target-stat calculator. Pre-Titan vs Titan era, save key, activation requirement, and whether a source changes under this calculator are **not verified** here. Pre-Titan does not necessarily mean static across game imports. Track owned/unlocked/equipped/active distinctions, grouped sources and incomplete lists. Keep unknown totals incomplete rather than treating missing bonuses as zero. Supabase should store source and target definitions with a many-to-many effect relation; source save state stays in the shared PlayerWorkspace. Verify candidate formulas against at least two synchronized snapshots.
