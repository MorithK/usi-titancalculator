# Veil Shift

**Documentation status:** Initial source-grounded outline. **Formula verification:** Incomplete.

**Primary reference:** [Unnamed Space Idle Wiki — Veil Shift](https://spaceidle.game-vault.net/wiki/Unlocks/Sector_Unlocks). Additional observations come from the player's saved-game and bonus snapshots.

## Scope

Veil progression includes Surface, Antumbra, Penumbra and reintegrated Umbra states; **historically unlocked** is not the same as **cleared in the current run**. A/B sector variants are distinct and should not be auto-completed together.

## Observed alignment statistics

- [Alignment Gain Multiplier](../bonuses/Veil%20Shift/alignment-gain-multiplier.md): observed **9.13**.
- [Normal Sector Scaling Coefficient](../bonuses/Veil%20Shift/alignment-normal-sector-scaling-coefficient.md): base **3** + **1** Reintegration alignment improvement = **4**.
- [Shifted Sector Scaling Coefficient](../bonuses/Veil%20Shift/alignment-shifted-sector-scaling-coefficient.md): likewise **4** in the captured snapshot.

Identical observed coefficients do not establish identical progression rules in every run.

## Calculator requirements

Track region, sector, variant unlock/clear state, depth and reintegration history separately. Apply only confirmed alignment modifiers. A reintegration can reset Titan components while retaining specific cross-system progression; reconstruct effective stats from **current** state, not historic highest sector.


## Next steps

Map saved keys and numeric formulas, verify against at least one game snapshot, then link the implemented calculation and its tests.

**Last reviewed:** 2026-11-26.

## Verified player-provided Veil clear modifier mapping (2026-11-29)

The following saved upgrade keys correspond to regional Veil Shift clear progression. These are **three separate target statistics**, not one general Veil bonus:

| Game save key | Regional clear | Target stat | Observed multiplier at depth 18 (sector 168) |
|---|---|---|---:|
| `VSACTitanDamage` | Antumbra | Titan Damage | ×5.5599 |
| `VSPCTitanShields` | Penumbra | Titan Shields | ×5.5599 |
| `VSUCTitanBattle` | Umbra | Titan Battle | ×26.6233 |

Prefixes: `VS` Veil Shift; `AC` Antumbra Clear; `PC` Penumbra Clear; `UC` Umbra Clear. The game explicitly states **×1.1 per Antumbra depth** for Titan Damage, **×1.1 per Penumbra depth** for Titan Shields, and **×1.2 per Umbra depth** for Titan Battle. Therefore their separate depth formulas are `1.1 ^ antumbraDepth`, `1.1 ^ penumbraDepth`, and `1.2 ^ umbraDepth`. At depth 18 these yield approximately ×5.5599, ×5.5599, and ×26.6233, matching the owner's observations. Keep the three depths independent when they diverge.

The observed 167A clear raised all three saved progression counters from 17 to 18. **Assuming Titan Battle multiplies both Titan Damage and Titan Shields** (as indicated by the matching saved combat-stat change), this predicts a one-depth jump in each of `1.1 × 1.2 = 1.32`. The paired saves record exactly ×1.32 changes in Titan Array base damage and Titan Shield max shields. This validates the **combined change for that checkpoint**, not necessarily the complete formula for every component or every sector. Reverse post-clear stats only after identifying all relevant intervening changes and the exact target metric; never treat all post-clear values as pre-clear by default.

See [Sector Clear Library paired-save evidence](../../Code%20Design/sector-clear-library-architecture.md).
