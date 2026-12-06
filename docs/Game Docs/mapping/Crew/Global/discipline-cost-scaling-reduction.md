# discipline cost scaling reduction

**Raw:** [Game bonus extract](../../../bonuses/Crew/Global/discipline-cost-scaling-reduction.md). **Target domain:** Crew. **Verified formulas:** none asserted.

Base: 0; captured stat total: 0.2; visible entries: 3. Missing: not specified.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| 2x Splicing Corruption: Discipline Scaling Support | flat_add | +0.1 | Splicing Corruption | TBD | Unverified |
| Reinforce: Splice Scaling | flat_add | +0.05 | Reinforce | TBD | Unverified |
| Reinforce: Discipline Purity | flat_add | +0.05 | Reinforce | TBD | Unverified |

## Source classification

**Era:** pre-Titan/Titan unverified per source. **Simulation:** static imported baseline vs mutable progression vs equipped/active conditional unverified. Prior-era sources can change between imports even if read-only within this calculator. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.
