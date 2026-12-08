# alien synth speed multiplier

**Raw:** [Game bonus extract](../../bonuses/Synth/alien-synth-speed-multiplier.md). **Target domain:** Synth. **Verified formulas:** none asserted.

Base: Discipline Mastery Renovation: x8; captured stat total: 201.83; visible entries: 6. Missing: Missing: None.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| Shard: Synth Shard XIV | multiply | x1.3 | Shard | TBD | Unverified |
| Base: Discipline Mastery Renovation | multiply | x8 | Base (static) | Not required for Titan runtime | Fixed x8; static classification player-confirmed |
| Ship: Titan Utilities | multiply | x2.3 | Ship (static, innate legacy utilities) | Not required for Titan runtime | Fixed x2.3; player-confirmed static; reuse shared innate Titan Utilities source identity |
| Splicing Corruption: Alien Synth Speed | multiply | x1.25 | Splicing Corruption (pre-Titan origin, variable purchase state) | `Corruption11AlienSynth` (purchase-state field pending verification) | Player confirms single purchase x1.25, otherwise x1; row 11 of 13 |
| 2x Reinforce: Synth Speed | multiply | x2.25 | Reinforce (static, sectors 138 and 145) | Not required for Titan runtime | Player confirms each x1.5 Alien Synth Speed and x20 regular Synth Speed; combined x2.25 |
| Fleet: Alien Synth | multiply | x3 | Fleet (Galaxy 12, Titan era, variable) | `galaxy12_u43.amount_have` | Player confirms Galaxy 12 row 4 column 3; observed x3. Per-level coefficient and cap pending confirmation. |

## Source classification

**Era:** pre-Titan/Titan unverified per source. **Simulation:** static imported baseline vs mutable progression vs equipped/active conditional unverified. Prior-era sources can change between imports even if read-only within this calculator. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.


### Titan baseline classification (2026-12-08)

Player confirms Base: Discipline Mastery Renovation is static during Titan progression. Use fixed multiplier ×8 from the observed breakdown; no player-specific level or activation check required. Preserve the Base source identity for the canonical reference registry. Historical unlock/save key is not needed for the Titan runtime resolver. Remaining source classifications in the inventory are pending individual reconciliation.

Player confirms `Ship: Titan Utilities` is static ×2.3 for Alien Synth Speed Multiplier. Reuse the same canonical innate legacy Utility Core source as regular Synth Speed, with a separate target-specific effect. Do not derive from equipped Titan utility components or their levels.

Player confirms `Corruption11AlienSynth` is a single-purchase Corruption Point upgrade granting ×1.25 Alien Synth Speed Multiplier, available before Titan but highly unlikely to be purchased by Titan entry. It is row 11 of the currently available 13 Corruption upgrade rows. Keep origin pre-Titan and runtime contribution purchase-conditional, not guaranteed static. Formula `1+0.25*P` with binary purchase state P. Exact save purchase-state field remains to verify. No SQL or app changes.

Player confirms sector 138 and sector 145 Reinforce rewards each grant ×20 regular Synth Speed and ×1.5 Alien Synth Speed Multiplier. Both are mandatory pre-Titan progression; static combined Alien Synth contribution ×2.25, regular Synth contribution ×400. Model as two distinct Reinforce sources with separate target-specific effects, not duplicated grouped contributions. Exact historical save keys not needed for Titan runtime and not confirmed by this evidence.

Player confirms Fleet: Alien Synth is Galaxy 12 artifact upgrade `galaxy12_u43` (row 4, occupied column 3), not a pre-Titan static contribution. Reuse existing Galaxy upgrade amount_have convention and completion-state handling. Observed multiplier ×3; do not assume the +0.4 per level and cap 5 of Galaxy 12 regular Synth Speed also apply until independently confirmed.
