# strata expertise gain

**Stat domain:** Compute. **Raw source:** [in-game bonus extract](../../bonuses/Compute/strata-expertise-gain.md). **Status:** Source inventory only, unverified mapping (2026-12-06).

**Base:** 1. **Snapshot final:** 1.69e4. **Parsed contributions:** 12. **Missing indicators:** Missing:.

## Bonus-to-stat relations

| Original bonus label | Operation | Observed effect | Producing system (candidate) | Era | Player-state key / formula |
|---|---|---:|---|---|---|
| Compute Strata: Strata Expertise Gain | multiply | x3.23 | Compute Strata | unverified | TBD |
| Compute Iteration: Growth Tradeoff | multiply | x0.64 | Compute Iteration | unverified | TBD |
| Fixture 4: Strata Expertise | multiply | x2.08 | Fixture 4 | unverified | TBD |
| 2x Shard: Strata Shard XIV | multiply | x3 | Shard | unverified | TBD |
| Powercell: Strata Expertise Gain | multiply | x2.31 | Powercell | unverified | TBD |
| 3x Research: Strata Expertise Gain | multiply | x1.728 | Research | unverified | TBD |
| Residuum: Strata Expertise Gain | multiply | x1.27628 | Residuum | unverified | TBD |
| Ullr: Strata Expertise | multiply | x1.5 | Ullr | unverified | TBD |
| Splicing Humanity: Strata Expertise Gain | multiply | x1.25 | Splicing Humanity | unverified | TBD |
| 3x Achievement: Iterations Achievement | multiply | x1.0303 | Achievement | unverified | TBD |
| Fleet: Strata Expertise | multiply | x3 | Fleet | unverified | TBD |
| Veil Umbra: Strata Expertise Gain | multiply | x44.41 | Veil Umbra | unverified | TBD |

## Calculator mapping policy

Each row is a snapshot, **not a verified formula**. Map source to owning progression system separately from the target-stat calculator. Pre-Titan vs Titan era, save key, activation requirement, and whether a source changes under this calculator are **not verified** here. Pre-Titan does not necessarily mean static across game imports. Track owned/unlocked/equipped/active distinctions, grouped sources and incomplete lists. Keep unknown totals incomplete rather than treating missing bonuses as zero. Supabase should store source and target definitions with a many-to-many effect relation; source save state stays in the shared PlayerWorkspace. Verify candidate formulas against at least two synchronized snapshots.
