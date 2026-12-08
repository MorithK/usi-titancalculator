# alien synth speed multiplier

**Raw:** [Game bonus extract](../../bonuses/Synth/alien-synth-speed-multiplier.md). **Target domain:** Synth. **Verified formulas:** player-confirmed fixed baseline, Corruption purchase and Galaxy 12 level formula; shard interpolation pending.

Base: 1; captured stat total: 201.83; visible entries: 6. Missing: Missing: None.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| Shard: Synth Shard XIV | multiply | x1.3 | V-Device (variable, tiers XII–XV) | `VoidDeviceArea.harmony_data.ShardSlot*` and `link_data_load` | Reuse Blue color effect and native/link/White gating from [V-Device](../../systems/void-device.md); intermediate interpolation provisional |
| Base: Discipline Mastery Renovation | multiply | x8 | Base (static) | Not required for Titan runtime | Fixed x8; static classification player-confirmed |
| Ship: Titan Utilities | multiply | x2.3 | Ship (static, innate legacy utilities) | Not required for Titan runtime | Fixed x2.3; player-confirmed static; reuse shared innate Titan Utilities source identity |
| Splicing Corruption: Alien Synth Speed | multiply | x1.25 | Splicing Corruption (pre-Titan origin, variable purchase state) | `Corruption11AlienSynth.amount_purchased` | Player confirms single purchase x1.25, otherwise x1; row 11 of 13 |
| 2x Reinforce: Synth Speed | multiply | x2.25 | Reinforce (static, sectors 138 and 145) | Not required for Titan runtime | Player confirms each x1.5 Alien Synth Speed and x20 regular Synth Speed; combined x2.25 |
| Fleet: Alien Synth | multiply | x3 | Fleet (Galaxy 12, Titan era, variable) | `galaxy12_u43.amount_have` | Player confirms 1 + 0.4 × level, max level 5, x3 at cap. |

## Source classification

**Era and simulation:** classifications now established per source in the inventory. Optional pre-Titan Corruption purchase remains variable; guaranteed Base, innate Utilities and two Reinforce rewards are static. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.


### Titan baseline classification (2026-12-08)

Player confirms Base: Discipline Mastery Renovation is static during Titan progression. Use fixed multiplier ×8 from the observed breakdown; no player-specific level or activation check required. Preserve the Base source identity for the canonical reference registry. Historical unlock/save key is not needed for the Titan runtime resolver. All six displayed source groups now classified.

Player confirms `Ship: Titan Utilities` is static ×2.3 for Alien Synth Speed Multiplier. Reuse the same canonical innate legacy Utility Core source as regular Synth Speed, with a separate target-specific effect. Do not derive from equipped Titan utility components or their levels.

Player confirms `Corruption11AlienSynth` is a single-purchase Corruption Point upgrade granting ×1.25 Alien Synth Speed Multiplier, available before Titan but highly unlikely to be purchased by Titan entry. It is row 11 of the currently available 13 Corruption upgrade rows. Keep origin pre-Titan and runtime contribution purchase-conditional, not guaranteed static. Formula `1+0.25*P` with binary purchase state P. Purchase-state field verified in Dec8 save; see follow-up below. No SQL or app changes.

Player confirms sector 138 and sector 145 Reinforce rewards each grant ×20 regular Synth Speed and ×1.5 Alien Synth Speed Multiplier. Both are mandatory pre-Titan progression; static combined Alien Synth contribution ×2.25, regular Synth contribution ×400. Model as two distinct Reinforce sources with separate target-specific effects, not duplicated grouped contributions. Exact historical save keys not needed for Titan runtime and not confirmed by this evidence.

Player confirms Fleet: Alien Synth is Galaxy 12 artifact upgrade `galaxy12_u43` (row 4, occupied column 3), not a pre-Titan static contribution. Reuse existing Galaxy upgrade amount_have convention and completion-state handling. Player subsequently confirms +0.4 per level, max 5; formula 1+0.4×L, maximum ×3.

### Combined Alien Synth Speed Multiplier (2026-12-08)

Guaranteed baseline = 8×2.3×1.5×1.5 = 41.4. Effective multiplier = 41.4×BlueSynthShardEffect×(1+0.25×P)×(1+0.4×L), where P is binary Corruption11AlienSynth purchase, L is galaxy12_u43.amount_have (0–5), and BlueSynthShardEffect is 1 when absent/inactive. At observed x1.3, P=1, L=5, result 201.825 (display 201.83). Intermediate shard interpolation remains open; Corruption purchase-state field verified below. The separate level-80 Titan Synth Enhancer x1.25 effect documented in regular Synth Speed formula evidence is a later potential source not in this historical six-group snapshot; do not omit it when eligible or double-count existing effects. No SQL/app changes.


### Corruption purchase-state verification (2026-12-08)

Direct Dec8 05:08 save decode: Corruption11AlienSynth amount_have=1 and amount_purchased=1. Positive control Corruption13TitanCombat has both amounts=1; negative control Corruption13Resistance has both amounts=0; both unlocked=true. Use amount_purchased as binary purchase ownership, not unlocked. Both fields agree in these observations; divergence behavior not tested. No SQL/app changes.
