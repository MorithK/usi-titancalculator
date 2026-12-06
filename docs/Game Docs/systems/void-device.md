# V-Device

**Documentation status:** Initial source-grounded outline. **Formula verification:** Incomplete.

**Primary reference:** [Unnamed Space Idle Wiki — V-Device](https://spaceidle.game-vault.net/wiki/V-Device). Additional observations come from the player's saved-game and bonus snapshots.

## Scope

V-Devices are also called **Shards**. **Void Device / Shards is an independent calculator area, not a Warp subsection.** Shard progression and currently configured/active devices are distinct from the stat bonuses they produce. Shard data must appear on consuming pages such as Synth (Synth-affecting Shards) and Crew (Crew-affecting Shards) without duplicating the underlying state. This mirrors Crew Infusions: tracked on Core for specimen collection and used by the Crew calculator.

**Titan Task List:** All *Key Shards* must be unlocked before Titan progression. This makes their required unlock baseline fixed at Titan entry. It does not imply every Shard is equipped, actively linked, maximized, or unaffected by Titan-era extensions.

## Reference and uncertainties

The [wiki V-Device section](https://spaceidle.game-vault.net/wiki/V-Device) is the candidate reference; this system has not yet been compared in detail against the user's JSON and game breakdowns.

## Implementation requirements

Own one canonical Shard state in PlayerWorkspace and define source-to-target effects used across calculators. Identify save keys, levels, active settings and any equipment/usage limits. Map each bonus to canonical target statistics, with activation requirements and evidence. Do not invent formula scaling or simulate device changes until source data has been verified.


## Next steps

Map saved keys and numeric formulas, verify against at least one game snapshot, then link the implemented calculation and its tests.

**Last reviewed:** 2026-11-26.

## Shard color bonuses and Veil Dissonance (player-confirmed 2026-12-06)

A Shard has **independent color/linked bonuses** and a **region-specific Dissonance progression**. Dissonance is accrued by leveling the Shard in the appropriate Veil-shifted region, not merely by owning it. Region, progress, target effect and current region eligibility must be modeled separately from the Shard's color bonuses. A completed Dissonance can supply an additional bonus to a stat already affected by that Shard; the game can display the aggregate as `2x Shard: ...`. Keep the underlying effects separate and aggregate only for display.

### Corruption Shard XIV (observed screenshot)

- **Tier 14**, slot colors **Red, Green**, resonance **1.00e10/1.00e10**.
- **Red**: Global **Resistance Rate ×31.5**.
- **Green**: Global **Adaptation Speed ×625**.
- **Antumbra Dissonance 1000/1000 (complete)**: additional Global **Resistance Rate ×1.5**. Tooltip shows associated sectors `166B 167B 168`, whose exact unlocking semantics still need verifying.
- The current Global Resistance Rate breakdown shows **`2x Shard: Corruption Shard XIV ×47.25`**. This matches **×31.5 × ×1.5 = ×47.25**, confirming that the leading `2x` groups the red bonus with the Dissonance bonus for **Resistance Rate**. Green ×625 targets **Adaptation Speed**, not Resistance Rate.
- A previous Resistance Rate observation `Shard: Corruption Shard XIV ×31.5` is consistent with the *same* base color bonus without the extra active Dissonance contribution. Do not create a second canonical Shard based on the tooltip prefix.

### Mastery Shard XV (observed screenshot)

- **Tier 15**, slot colors **Orange, Blue**, resonance **1.00e11/1.00e11**.
- **Five specimen Mastery Gain bonus links** shown: Zephyrion **Red Link ×60**, Yttaldar **Orange ×60**, Xyloquant **Pink Link ×60**, Wraithtex **Blue ×60**, Verdanix **Green Link ×60**. These are individually targeted effects; link activation/availability for colors not in the stated slot must be verified rather than inferred from the tooltip.
- **Penumbra Dissonance 811.29/2000 (incomplete)** contributes to the **Global Mastery Gain Multiplier and global specimen-specific Mastery Gain Multipliers** (player-confirmed). The tooltip explicitly shows **Global Mastery Gain ×3.2169**, corresponding to **`Shard: Mastery Shard XV ×3.22`** in the rounded current global breakdown. The distinct per-specimen contribution(s) attributable specifically to Dissonance, versus the displayed five ×60 color/link bonuses, still require direct stat-breakdown or save verification; do **not** assume ×60 is the Dissonance coefficient.
- Tooltip also says `Not in correct Region to gain Dissonance`, so the **current region is not eligible for Penumbra progress** at capture; do not assume the existing ×3.2169 effect is inactive while progress is paused. Tooltip lists sectors `170 171 172`; exact progression meaning to verify.
- Distinguish resonance (currently full), per-color/linked effects, Dissonance earned/current cap, **required region to gain more Dissonance**, and effects applied to global/specimen targets.

### Concrete reference-model requirements

For each Shard, keep a unique source identity and child effects:
1. **Shard reference:** identity, tier, allowed slot colors, resonance reference and sector availability.
2. **Color/link effect records:** color or link type, target stat (including one per specimen Mastery Gain stat), value/formula and applicability/activation; do not assume all link descriptions are currently equipped effects.
3. **Dissonance reference:** required Veil region, cap, level/progress formula, unlock and effect targets. **Corruption XIV requires Antumbra; Mastery XV requires Penumbra** for progress.
4. **Player Shard state:** resonance, equipped/configured state, current level, Dissonance progress and visibility/activation conditions. Current region determines whether **more progress can accrue**, not necessarily whether previously earned effects apply.
5. **Display aggregation:** group multiple active contributions by Shard for tooltips, but retain separate effects for calculations. Example: Corruption XIV Resistance Rate ×31.5 and Dissonance ×1.5 become `2x Shard: Corruption Shard XIV ×47.25`.

**Known formulas verified from observations:** Corruption Resistance combined multiplier ×31.5 × ×1.5 = ×47.25. No general Dissonance scaling formula has yet been verified; Mastery ×3.2169 is an observed current value, not an inferred curve.

