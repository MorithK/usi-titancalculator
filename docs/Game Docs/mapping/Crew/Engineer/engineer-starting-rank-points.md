# engineer starting rank points

**Domain:** Crew. **Raw source:** [in-game bonus extract](../../../bonuses/Crew/Engineer/engineer-starting-rank-points.md). **Status:** inventory, not formula verification (2026-12-06).

**Base:** 0. **Snapshot total:** 20. **Modifier entries:** 3. **Missing notes:** not stated; not proof of completeness.

## Modifier mappings

| Exact source | Operation stage | Observed contribution | Producer candidate | Era / scenario behavior | Save key / formula |
|---|---|---:|---|---|---|
| Tiberinus: Engineer Rank Points | flat_add | +10 | Tiberinus | unverified | TBD |
| Splicing Humanity: Starting Rank Points | flat_add | +5 | Splicing Humanity | unverified | TBD |
| Fleet: Starting Rank Points | flat_add | +5 | Fleet | unverified | TBD |

## Verification and ownership

Source producers and stat consumers are independent; a stat's folder is **not** proof that its bonuses belong to that subsystem. Determine source save path, active/equipped/owned conditions, era and formula before treating displayed values as computed rules. Older pre-Titan bonuses may be fixed in our *current simulator*, while still changing between imports. Mark such policies per scenario, not permanently. Respect flat, additive-multiplier and multiplicative stages; aggregates and negative modifiers are valid. Store definitions and source/stat effects in Supabase, progression in player workspace, and snapshot values as evidence rather than coefficients. Incomplete mappings must remain explicitly incomplete.
