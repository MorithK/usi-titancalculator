# max shields

**Domain:** Cores. **Raw source:** [in-game bonus extract](../../../bonuses/Cores/Titan Shield/max-shields.md). **Status:** inventory, not formula verification (2026-12-06).

**Base:** 300. **Snapshot total:** 3.41e21. **Modifier entries:** 22. **Missing notes:** not stated; not proof of completeness.

## Modifier mappings

| Exact source | Operation stage | Observed contribution | Producer candidate | Era / scenario behavior | Save key / formula |
|---|---|---:|---|---|---|
| Titan Shield Core: Shld + 30 | flat_add | +2070 | Titan Shield Core | unverified | TBD |
| 4x Titan Shield Core: Titan Max Shields | multiply | x2.44 | Titan Shield Core | unverified | TBD |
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

## Verification and ownership

Source producers and stat consumers are independent; a stat's folder is **not** proof that its bonuses belong to that subsystem. Determine source save path, active/equipped/owned conditions, era and formula before treating displayed values as computed rules. Older pre-Titan bonuses may be fixed in our *current simulator*, while still changing between imports. Mark such policies per scenario, not permanently. Respect flat, additive-multiplier and multiplicative stages; aggregates and negative modifiers are valid. Store definitions and source/stat effects in Supabase, progression in player workspace, and snapshot values as evidence rather than coefficients. Incomplete mappings must remain explicitly incomplete.
