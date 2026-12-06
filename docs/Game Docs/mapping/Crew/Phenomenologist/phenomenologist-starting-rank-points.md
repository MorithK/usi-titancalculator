# phenomenologist starting rank points

**Raw:** [Game bonus extract](../../../bonuses/Crew/Phenomenologist/phenomenologist-starting-rank-points.md). **Target domain:** Crew. **Verified formulas:** none asserted.

Base: 0; captured stat total: 20; visible entries: 3. Missing: not specified.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| Tiberinus: Phenomenologist Rank Points | flat_add | +10 | Tiberinus | TBD | Unverified |
| Splicing Humanity: Starting Rank Points | flat_add | +5 | Splicing Humanity | TBD | Unverified |
| Fleet: Starting Rank Points | flat_add | +5 | Fleet | TBD | Unverified |

## Source classification

**Era:** pre-Titan/Titan unverified per source. **Simulation:** static imported baseline vs mutable progression vs equipped/active conditional unverified. Prior-era sources can change between imports even if read-only within this calculator. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.
