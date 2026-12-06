# active module slots

**Raw:** [Game bonus extract](../../bonuses/Synth/active-module-slots.md). **Target domain:** Synth. **Verified formulas:** none asserted.

Base: 3; captured stat total: 8; visible entries: 9. Missing: Missing: None.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| Titan Synth: Titan Modules | flat_add | -14 | Titan Synth | TBD | Unverified |
| Alien Synth: Veil Concentrate | flat_add | +1 | Alien Synth | TBD | Unverified |
| 11x Synth: Active Module Slot | flat_add | +11 | Synth | TBD | Unverified |
| 2x Research: Module Slot | flat_add | +2 | Research | TBD | Unverified |
| Senectus: Active Module Slot | flat_add | +1 | Senectus | TBD | Unverified |
| Tiberinus: Active Module Slot | flat_add | +1 | Tiberinus | TBD | Unverified |
| Crew Mastery: Module Mastery | flat_add | +1 | Crew Mastery | TBD | Unverified |
| Crew Mastery 2: Module Mastery | flat_add | +1 | Crew Mastery 2 | TBD | Unverified |
| Splicing Humanity: Module Slot | flat_add | +1 | Splicing Humanity | TBD | Unverified |

## Source classification

**Era:** pre-Titan/Titan unverified per source. **Simulation:** static imported baseline vs mutable progression vs equipped/active conditional unverified. Prior-era sources can change between imports even if read-only within this calculator. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.
