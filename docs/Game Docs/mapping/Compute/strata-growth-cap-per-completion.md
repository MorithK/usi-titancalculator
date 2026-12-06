# strata growth cap per completion

**Stat domain:** Compute. **Raw source:** [in-game bonus extract](../../bonuses/Compute/strata-growth-cap-per-completion.md). **Status:** Source inventory only, unverified mapping (2026-12-06).

**Base:** 800. **Snapshot final:** 1920. **Parsed contributions:** 2. **Missing indicators:** none recorded (not proof of completeness).

## Bonus-to-stat relations

| Original bonus label | Operation | Observed effect | Producing system (candidate) | Era | Player-state key / formula |
|---|---|---:|---|---|---|
| Reintegration: Strata Growth Cap | multiply | x2 | Reintegration | unverified | TBD |
| Fleet: New Growth | multiply | x1.2 | Fleet | unverified | TBD |

## Calculator mapping policy

Each row is a snapshot, **not a verified formula**. Map source to owning progression system separately from the target-stat calculator. Pre-Titan vs Titan era, save key, activation requirement, and whether a source changes under this calculator are **not verified** here. Pre-Titan does not necessarily mean static across game imports. Track owned/unlocked/equipped/active distinctions, grouped sources and incomplete lists. Keep unknown totals incomplete rather than treating missing bonuses as zero. Supabase should store source and target definitions with a many-to-many effect relation; source save state stays in the shared PlayerWorkspace. Verify candidate formulas against at least two synchronized snapshots.
