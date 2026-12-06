# damage

**Stat domain:** Cores. **Raw source:** [in-game bonus extract](../../../bonuses/Cores/Titan Array/damage.md). **Status:** Source inventory only, unverified mapping (2026-12-06).

**Base:** 400. **Snapshot final:** 2.97e21. **Parsed contributions:** 24. **Missing indicators:** none recorded (not proof of completeness).

## Bonus-to-stat relations

| Original bonus label | Operation | Observed effect | Producing system (candidate) | Era | Player-state key / formula |
|---|---|---:|---|---|---|
| Titan Array Core: Dmg + 100 | flat_add | +5200 | Titan Array Core | unverified | TBD |
| Titan Array Core: Titan Damage | multiply | x1.25 | Titan Array Core | unverified | TBD |
| Compute Strata: Strata Nodes | multiply | x93.75 | Compute Strata | unverified | TBD |
| Compute Iteration: Titan Damage | multiply | x1.5 | Compute Iteration | unverified | TBD |
| Module: Titan Damage Amplifier | multiply | x36 | Module | unverified | TBD |
| Fixture 4: Titan Damage | multiply | x15.41 | Fixture 4 | unverified | TBD |
| 2x Shard: Titan Shard XIV | multiply | x6 | Shard | unverified | TBD |
| Powercell: Battle | multiply | x18.19 | Powercell | unverified | TBD |
| 3x Research: Titan Damage | multiply | x2.81 | Research | unverified | TBD |
| 5x Research: Battle Tech | multiply | x8.93 | Research | unverified | TBD |
| 2x Residuum: Titan Battle | multiply | x6.2 | Residuum | unverified | TBD |
| 2x Senectus: Titan Damage | multiply | x9 | Senectus | unverified | TBD |
| 2x Tiberinus: Titan Damage | multiply | x6.25 | Tiberinus | unverified | TBD |
| Ullr: Titan Damage | multiply | x1.5 | Ullr | unverified | TBD |
| 4x Splicing: Combat Adaptation | multiply | x10.75 | Splicing | unverified | TBD |
| 5x Splicing Corruption: Titan Battle | multiply | x7.59 | Splicing Corruption | unverified | TBD |
| 4x Achievement: Colossal Destruction Achievement | multiply | x1.0406 | Achievement | unverified | TBD |
| 4x Achievement: Titan Array Shots Achievement | multiply | x1.0406 | Achievement | unverified | TBD |
| Reintegration: Reintegration | multiply | x4 | Reintegration | unverified | TBD |
| Reintegration: Titan Combat | multiply | x6 | Reintegration | unverified | TBD |
| 3x Fleet: Titan Damage | multiply | x8 | Fleet | unverified | TBD |
| Fleet: Titan Battle | multiply | x2 | Fleet | unverified | TBD |
| Veil Antumbra: Titan Damage | multiply | x5.05 | Veil Antumbra | unverified | TBD |
| Veil Umbra: Titan Battle | multiply | x22.19 | Veil Umbra | unverified | TBD |

## Calculator mapping policy

Each row is a snapshot, **not a verified formula**. Map source to owning progression system separately from the target-stat calculator. Pre-Titan vs Titan era, save key, activation requirement, and whether a source changes under this calculator are **not verified** here. Pre-Titan does not necessarily mean static across game imports. Track owned/unlocked/equipped/active distinctions, grouped sources and incomplete lists. Keep unknown totals incomplete rather than treating missing bonuses as zero. Supabase should store source and target definitions with a many-to-many effect relation; source save state stays in the shared PlayerWorkspace. Verify candidate formulas against at least two synchronized snapshots.
