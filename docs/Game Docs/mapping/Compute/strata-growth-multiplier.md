# strata growth multiplier

**Stat domain:** Compute. **Raw source:** [in-game bonus extract](../../bonuses/Compute/strata-growth-multiplier.md). **Status:** Source inventory only, unverified mapping (2026-12-06).

**Base:** 1. **Snapshot final:** 4.71. **Parsed contributions:** 5. **Missing indicators:** none recorded (not proof of completeness).

## Bonus-to-stat relations

| Original bonus label | Operation | Observed effect | Producing system (candidate) | Era | Player-state key / formula |
|---|---|---:|---|---|---|
| Compute Iteration: Growth Tradeoff | multiply | x1.2 | Compute Iteration | unverified | TBD |
| Compute Strata: Strata Growth Multiplier | multiply | x1.55133 | Compute Strata | unverified | TBD |
| Shard: Strata Shard XIV | multiply | x1.15 | Shard | unverified | TBD |
| Fleet: New Growth | multiply | x1.1 | Fleet | unverified | TBD |
| Fleet: Strata Growth Multiplier | multiply | x2 | Fleet | unverified | TBD |

## Calculator mapping policy

Each row is a snapshot, **not a verified formula**. Map source to owning progression system separately from the target-stat calculator. Pre-Titan vs Titan era, save key, activation requirement, and whether a source changes under this calculator are **not verified** here. Pre-Titan does not necessarily mean static across game imports. Track owned/unlocked/equipped/active distinctions, grouped sources and incomplete lists. Keep unknown totals incomplete rather than treating missing bonuses as zero. Supabase should store source and target definitions with a many-to-many effect relation; source save state stays in the shared PlayerWorkspace. Verify candidate formulas against at least two synchronized snapshots.
