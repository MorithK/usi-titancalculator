# alien potency

**Raw:** [Game bonus extract](../../../bonuses/Crew/Global/alien-potency.md). **Target domain:** Crew. **Verified formulas:** none asserted.

Base: 1; captured stat total: 1.12875; visible entries: 2. Missing: not specified.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| Rumina: Alien Potency | multiply | x1.05 | Rumina | TBD | Unverified |
| Splicing Corruption: Alien Potency Support | multiply | x1.075 | Splicing Corruption | TBD | Unverified |

## Source classification

**Era:** pre-Titan/Titan unverified per source. **Simulation:** static imported baseline vs mutable progression vs equipped/active conditional unverified. Prior-era sources can change between imports even if read-only within this calculator. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.


## Alien Aspect calculation stage (2026-12-11)

Player confirms Alien Potency Adaptation directly modifies the Per Level bonus of Alien Aspect skills, not their final stat modifier. Resolve the effective per-level coefficient before evaluating the skill's level and scaling formula. Do not apply the same potency again to the resulting stat. Exact combination of global, specialist-specific and adaptation potency, and individual skill formulas, remain to be validated.


### Technician and Phenomenologist Adaptation checkpoint (2026-12-12 local)
Screenshots 010246 and 010302 show both Alien Potency Adaptations at L7, +0.01 per level and current effect x1.07 (not x1.7). Next cost5.00e41 for both, creation time approximately 8s Technician and 212s Phenomenologist. These are individual member multipliers. Prior corruption tooltips imply total effective potency 1.806870229 and 1.806640625 respectively; dividing by 1.07 gives approximately 1.688664 and 1.688449 remaining combined factors, subject to rounding and snapshot alignment. No new cost curve inferred. No SQL/application changes.
