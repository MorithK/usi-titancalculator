# titan max shields

**Stat domain:** Battle. **Raw source:** [in-game bonus extract](../../bonuses/Battle/titan-max-shields.md). **Status:** Source inventory only, unverified mapping (2026-12-06).

**Base:** 30. **Snapshot final:** 1.77e19. **Parsed contributions:** 20. **Missing indicators:** none recorded (not proof of completeness).

## Bonus-to-stat relations

| Original bonus label | Operation | Observed effect | Producing system (candidate) | Era | Player-state key / formula |
|---|---|---:|---|---|---|
| Compute Strata: Strata Nodes | multiply | x93.75 | Compute Strata | unverified | TBD |
| Compute Iteration: Titan Max Shields | multiply | x1.5 | Compute Iteration | unverified | TBD |
| Module: Titan Shield Amplifier | multiply | x36 | Module | unverified | TBD |
| Fixture 4: Titan Defense | multiply | x15.41 | Fixture 4 | unverified | TBD |
| 2x Shard: Titan Shard XIV | multiply | x6 | Shard | unverified | TBD |
| Powercell: Battle | multiply | x18.19 | Powercell | unverified | TBD |
| 4x Research: Titan Shields | multiply | x4.22 | Research | unverified | TBD |
| 5x Research: Battle Tech | multiply | x8.93 | Research | unverified | TBD |
| 2x Residuum: Titan Battle | multiply | x6.2 | Residuum | unverified | TBD |
| 2x Senectus: Titan Shield | multiply | x9 | Senectus | unverified | TBD |
| 2x Tiberinus: Titan Shield | multiply | x6.25 | Tiberinus | unverified | TBD |
| Ullr: Titan Shield | multiply | x1.5 | Ullr | unverified | TBD |
| 4x Splicing: Combat Adaptation | multiply | x10.75 | Splicing | unverified | TBD |
| 5x Splicing Corruption: Titan Battle | multiply | x7.59 | Splicing Corruption | unverified | TBD |
| Reintegration: Reintegration | multiply | x4 | Reintegration | unverified | TBD |
| Reintegration: Titan Combat | multiply | x6 | Reintegration | unverified | TBD |
| 3x Fleet: Titan Max Shields | multiply | x8 | Fleet | unverified | TBD |
| Fleet: Titan Battle | multiply | x2 | Fleet | unverified | TBD |
| Veil Penumbra: Titan Shield | multiply | x5.05 | Veil Penumbra | unverified | TBD |
| Veil Umbra: Titan Battle | multiply | x22.19 | Veil Umbra | unverified | TBD |

## Calculator mapping policy

Each row is a snapshot, **not a verified formula**. Map source to owning progression system separately from the target-stat calculator. Pre-Titan vs Titan era, save key, activation requirement, and whether a source changes under this calculator are **not verified** here. Pre-Titan does not necessarily mean static across game imports. Track owned/unlocked/equipped/active distinctions, grouped sources and incomplete lists. Keep unknown totals incomplete rather than treating missing bonuses as zero. Supabase should store source and target definitions with a many-to-many effect relation; source save state stays in the shared PlayerWorkspace. Verify candidate formulas against at least two synchronized snapshots.


## U170 mixed-run validation (2026-12-14 UTC)
See appended raw extract in linked bonus document. Player-provided follow-up after 025400 save, not precisely synchronized. Base 30, 20 grouped multiplicative rows, displayed total 3.69e22. Product of rounded rows 3.709700354915678e22, within 0.54% of displayed total; accumulated display rounding plausible, exact full-precision reconciliation pending. Confirmed T2L10 amplifier 6+3L=x36; prior save Fixture FixtureTitanDefense1.amount_purchased=25 gives 1.2^25=95.39621664, observed x95.4. Regional depth20 gives 1.1^20=6.727499949 and Umbra 1.2^20=38.33759992, matching x6.73/x38.34. Grouped Titan XV x22.39 is consistent with Orange x9 and positive Dissonance x2.48778 (candidate 1.5+.0005D implies D~1975.56), not two independent x22.39 sources; prior save D1970.2591 would predict x22.36616595, so do not claim precise synchronization. Remaining grouped factors are observed values, not newly proven formulas. Do not multiply by label occurrence counts. No SQL/application changes.
