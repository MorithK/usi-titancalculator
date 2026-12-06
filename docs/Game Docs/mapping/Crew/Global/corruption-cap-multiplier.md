# corruption cap multiplier

**Raw:** [Game bonus extract](../../../bonuses/Crew/Global/corruption-cap-multiplier.md). **Target domain:** Crew. **Verified formulas:** none asserted.

Base: 1; captured stat total: 2.87; visible entries: 6. Missing: not specified.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| Splicing: Corruption Cap | flat_add | +1.15 | Splicing | TBD | Unverified |
| Synth: Synth Corruption Cap | multiply | x1.025 | Synth | TBD | Unverified |
| Residuum: Corruption Cap | multiply | x1.05101 | Residuum | TBD | Unverified |
| Phonoi: Corruption Cap | multiply | x1.1 | Phonoi | TBD | Unverified |
| Splicing Humanity: Corruption Support | multiply | x1.025 | Splicing Humanity | TBD | Unverified |
| Reinforce: Splice Scaling | multiply | x1.1 | Reinforce | TBD | Unverified |

## Source classification

**Era:** pre-Titan/Titan unverified per source. **Simulation:** static imported baseline vs mutable progression vs equipped/active conditional unverified. Prior-era sources can change between imports even if read-only within this calculator. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.
