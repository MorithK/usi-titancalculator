# warp core charge speed

**Raw:** [Game bonus extract](../../bonuses/Warp/warp-core-charge-speed.md). **Target domain:** Warp. **Verified formulas:** none asserted.

Base: 1; captured stat total: 2.35e8; visible entries: 25. Missing: Potentially Missing:.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| 3x Synth: Synth Warp Charge | flat_add | +0.3 | Synth | TBD | Unverified |
| Warp: Warp Core Charge Rate MK 1 | flat_add | +0.1 | Warp | TBD | Unverified |
| Researcher: Warp Study | flat_add | +222.84 | Researcher | TBD | Unverified |
| Xeno Phenomenologist: Warp Understanding | flat_add | +1671.32 | Xeno Phenomenologist | TBD | Unverified |
| Titan Synth: Titan Modules | additive_multiplier | +119 | Titan Synth | TBD | Unverified |
| Shard: Warp Shard X | additive_multiplier | +4 | Shard | TBD | Unverified |
| Shard: Flex Shard XI | additive_multiplier | +8 | Shard | TBD | Unverified |
| Ship: Titan Utilities | multiply | x1.05e4 | Ship | TBD | Unverified |
| Overdrive: Warp Active | multiply | x2.5 | Overdrive | TBD | Unverified |
| 10x Research: Warp Charge Speed | multiply | x6.19 | Research | TBD | Unverified |
| Research: Warp Tech | multiply | x304.48 | Research | TBD | Unverified |
| Capital: Massive Warp Drive | multiply | x0.015 | Capital | TBD | Unverified |
| 3x Warp: Warp Size Increase | multiply | x1.0e-6 | Warp | TBD | Unverified |
| 2x Residuum: Warp Charge Speed | multiply | x2.06 | Residuum | TBD | Unverified |
| 2x Oizys: Warp Charge Speed | multiply | x1.44 | Oizys | TBD | Unverified |
| Quirinus: Warp Charge Speed | multiply | x1.4 | Quirinus | TBD | Unverified |
| Rumina: Warp Charge Speed | multiply | x1.2 | Rumina | TBD | Unverified |
| Senectus: Warp Charge Speed | multiply | x1.25 | Senectus | TBD | Unverified |
| Spliced Researcher: Warp Study | multiply | x1.88416 | Spliced Researcher | TBD | Unverified |
| 2x Splicing: Warp Adaptation | multiply | x2.46 | Splicing | TBD | Unverified |
| 2x Splicing Humanity: Warp Support | multiply | x1.5625 | Splicing Humanity | TBD | Unverified |
| 8x Achievement: Warp Achievement | multiply | x1.17166 | Achievement | TBD | Unverified |
| Reinforce: Reinforce Bonus | multiply | x2 | Reinforce | TBD | Unverified |
| 2x Fleet: Warp Charge Speed | multiply | x12 | Fleet | TBD | Unverified |
| The [wiki's Massive Warp Drive section](https://spaceidle.game-vault.net/wiki/Warp_Drive) confirms that upgrading the Massive Warp Drive includes a **×0.015** Warp Core charge-speed factor, matching the snapshot's `Capital: Massive Warp Drive | multiply | x0.015`. This confirms the **effect factor**, not the full charge-duration equation or its save key. The later Titan tether section says charge duration depends on this effective speed. | The [wiki's Massive Warp Drive section](https | TBD | Unverified |

## Source classification

**Era:** pre-Titan/Titan unverified per source. **Simulation:** static imported baseline vs mutable progression vs equipped/active conditional unverified. Prior-era sources can change between imports even if read-only within this calculator. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.
