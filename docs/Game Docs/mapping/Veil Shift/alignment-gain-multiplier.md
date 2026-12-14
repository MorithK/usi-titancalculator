# alignment gain multiplier

**Raw:** [Game bonus extract](../../bonuses/Veil Shift/alignment-gain-multiplier.md). **Target domain:** Veil Shift. **Verified formulas:** none asserted.

Base: 1; captured stat total: 9.13; visible entries: 4. Missing: Missing: None.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| 2x Research: Alignment Gain Multiplier | multiply | x1.21 | Research | TBD | Unverified |
| Ullr: Alignment Gain | multiply | x1.15 | Ullr | TBD | Unverified |
| Splicing Humanity: Alignment Gain | multiply | x1.5 | Splicing Humanity | TBD | Unverified |
| 2x Fleet: Alignment Gain | multiply | x4.38 | Fleet | TBD | Unverified |

## Source classification

**Era:** pre-Titan/Titan unverified per source. **Simulation:** static imported baseline vs mutable progression vs equipped/active conditional unverified. Prior-era sources can change between imports even if read-only within this calculator. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.


### U170 live validation (2026-12-14 UTC)
Five grouped contributions (see appended raw extract) x1.21 Research, x2.64 Phenomenologist Alignment Study, x2.79 Alignment Corruption, x1.5 Humanity, x4.38 Fleet; rounded product58.55431032 consistent with displayed58.6. No Powercell or Ullr contribution listed in this snapshot; absence is observed, not proof of activation rule. Use grouped effects once, not count multipliers. Combined global stat feeds established separate production formula .001*4^(current region sector-150)*4^(current-run highest Surface sector-150)*M in observed Reintegration configuration; sector170 both factors yields7.084305303e22/s at M58.6 matching screenshot7.08e22/s. Individual Crew/Fleet formulas and exact full-precision inputs not newly verified. No SQL/app changes.
