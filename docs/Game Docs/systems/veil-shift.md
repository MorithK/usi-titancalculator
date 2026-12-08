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

## Post-reintegration region boundary and current end of content (player clarification, 2026-11-29)

On the player's **current post-reintegration run**, sectors **151–168** are merged Umbra regions. Clearing one of these sectors advances Antumbra, Penumbra and Umbra clear-depth counters together. The observed 167A → 168 transition therefore raised all three from depth 17 to 18 and produced the combined Titan combat-stat ×1.32 jump described above.

Starting with **sector 169**, progression returns to separate **Surface, Antumbra and Penumbra** regions. Those clear-depth bonuses **do not necessarily increase at the same time**; track each regional clear and depth independently, and do not apply a universal ×1.32 correction to 169+ clears. The player does **not** expect another Umbra clear-depth increase until a future major game update, and reports that no reintegration bonuses remain to acquire on this run.

For the **current content update as reported by the player**, **sector 173** is considered **end of content (EOC)**. This is a content/progression milestone, **not the end of gameplay**: players can continue upgrading and maximizing other systems in preparation for later content. The EOC boundary and available reintegration rewards are **version-dependent**, not hardcoded lifetime caps.

**Implementation implications:** retain per-region progress, merged-vs-separated region state, game version/content boundary and post-EOC upgrade activity as distinct concepts. The save data and the associated game version should determine which rules apply; the examples above describe the reported current run and content update, not every past or future patch.


## Reintegration reward reference (2026-12-08)

Source: [Reinforce wiki, Reintegrate](https://spaceidle.game-vault.net/wiki/Reinforce#Reintegrate). Unlock after clearing sector155 in both Antumbra and Penumbra; rewards are milestone-based, not compounded per reset.

| Sector | Effects |
|---:|---|
| 155 | Titan Damage x4; Titan Max Shields x4; Synth Speed x2; Overdrive Charge Speed x2; Fixture Creation Speed x1.5; Veil Fragment Gain x1.5 |
| 156 | Bonus to Specimen Research x5 |
| 157 | Compute Throughput x4 |
| 158 | Specimen Gain Bonus x4 |
| 159 | Strata Growth Cap Per Completion (numeric amount not given by wiki) |
| 160 | Unlock Antumbra Overdrive Charge Speed x1.2 per effective depth and Penumbra Fixture Creation Speed x1.1 per effective depth, starting depth5 |

After sector160 reward earned, Antumbra Overdrive = 1.2^max(0,antumbra_depth−4), Penumbra Fixture = 1.1^max(0,penumbra_depth−4). Both apply globally, not only in active region, as confirmed by player screenshot. At depth20 these give x18.4884 and x4.595 respectively. Preserve separate reward-earned gating and depth levels; exact saved milestone flags require reconciliation. Sector155 also permits next galaxy unlock at151 and reduces enemy scaling from158; exact scaling amount not specified here. No SQL/application changes.
