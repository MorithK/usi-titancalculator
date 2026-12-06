# shard drop amount

**Raw:** [Game bonus extract](../../bonuses/Void Device/shard-drop-amount.md). **Target domain:** Void Device. **Verified formulas:** none asserted.

Base: 1; captured stat total: 6.02e4; visible entries: 11. Missing: Missing:.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| 2x Research: Shard Resonance | flat_add | +2 | Research | TBD | Unverified |
| Xeno Phenomenologist: Creative Shard Utilization | flat_add | +1 | Xeno Phenomenologist | TBD | Unverified |
| Alien Synth: Alien Integration | multiply | x5 | Alien Synth | TBD | Unverified |
| Shard: Manifest Shard X | multiply | x5 | Shard | TBD | Unverified |
| Ship: Titan Utilities | multiply | x3 | Ship | TBD | Unverified |
| Research: Shard Gain Tech | multiply | x2.59 | Research | TBD | Unverified |
| Oizys: Shard Drop Amount | multiply | x2 | Oizys | TBD | Unverified |
| 5x Achievement: V. Device Achievement | multiply | x1.61051 | Achievement | TBD | Unverified |
| 2x Reinforce: Reinforce Bonus | multiply | x3 | Reinforce | TBD | Unverified |
| 2x Reinforce: Shard Drop Amount | multiply | x4 | Reinforce | TBD | Unverified |
| Fleet: Shard Drop Amount | multiply | x2 | Fleet | TBD | Unverified |

## Source classification

**Era:** pre-Titan/Titan unverified per source. **Simulation:** static imported baseline vs mutable progression vs equipped/active conditional unverified. Prior-era sources can change between imports even if read-only within this calculator. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.
