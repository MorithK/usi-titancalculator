# residiuum upgrade persist

**Raw:** [Game bonus extract](../../bonuses/Warp/residiuum-upgrade-persist.md). **Target domain:** Warp. **Verified formulas:** none asserted.

Base: 1; captured stat total: 7; visible entries: 3. Missing: Missing: None.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| Reinforce: Titan Transition | flat_add | +1 | Reinforce | TBD | Unverified |
| Fleet: Warp Residuum | flat_add | +1 | Fleet | TBD | Unverified |
| 3x Fleet: Warp Residuum Keep | flat_add | +4 | Fleet | TBD | Unverified |

## Source classification

**Era:** pre-Titan/Titan unverified per source. **Simulation:** static imported baseline vs mutable progression vs equipped/active conditional unverified. Prior-era sources can change between imports even if read-only within this calculator. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.
