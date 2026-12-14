# Synth Speed

**System:** Synth  
**Stat:** Synth Speed  
**Status:** Mapping in progress  
**Reference:** In-game stat breakdown supplied November 25, 2026

## 1. Overview

Synth Speed determines the effective production speed of the Synth system.

The final value is calculated from a base stat, flat additions, and multiplicative bonuses contributed by numerous game systems.

### Reference snapshot

| Component | Value |
|---|---:|
| Base Synth Speed | 1 |
| Flat additions | +1.48 |
| Stat after flat additions | 2.48 |
| Total multiplicative bonus | ×1.04e152 |
| **Final Synth Speed** | **2.57e152** |

Values are taken from an in-game stat breakdown and may be rounded for display.

### Calculation structure

```text
BaseStat = 1

FlatStat = BaseStat + SUM(FlatBonuses)

TotalMultiplier = PRODUCT(AllActiveMultipliers)

FinalSynthSpeed = FlatStat × TotalMultiplier
```

**Verification status:** Formula structure identified from the in-game breakdown. Individual multiplier formulas have not yet been verified.

---

## 2. System Dependency Diagram

The following diagram identifies major contributing systems.

```mermaid
flowchart TD
    SYN["Synth "] --> SS["Effective Synth Speed"]
    SYN["Alien Synth "] --> SS
    MOD["Synth Modules"] --> SS
    FIX["Fixtures"] --> SS
    COM["Compute / Strata"] --> SS
    REA["Reactor"] --> SS
    RES["Research"] --> SS
    WRP["Warp / Residium"] --> SS
    CRE["Crew / Ingenuity"] --> SS
    BAS["Bases"] --> SS
    FLE["Fleet / Reinforce"] --> SS
    OTH["Other Bonuses"] --> SS

    SS --> PROD["Synth Production Rate"]
    PROD --> MAT["Crafted Resources"]
    MAT --> UP["Synth Module Upgrades"]
    UP --> MOD
```

This is a high-level dependency diagram, not a complete calculation model.

---

## 3. Flat Value Additions

| Source | Bonus | Save JSON Key | Formula | Verified |
|---|---:|---|---|---|
| Synth Enhancer Core: S. Speed +0.04 | +1.48 | TBD | TBD | No |

**Total Flat Bonus:** +1.48

---

## 4. Multiplicative Bonuses

These are the actual values displayed by the game in the reference snapshot.

They are observations, not yet verified mathematical formulas.

### Synth, Modules and Compute

| Source | Multiplier | JSON Key | Formula |
|---|---:|---|---|
| Synth Enhancer Core: Synth Speed | ×2 | TBD | TBD |
| Compute Strata: Growth Upgrades | ×17.8 | TBD | TBD |
| Alien Synth: Alien Integration | ×8 | TBD | TBD |
| Alien Synth: Antum Concentrate | ×1.94872 | TBD | TBD |
| Module: Synth Speeder | ×9 | `SynthSpeeder` (candidate) | TBD |
| 9x Synth: Synth Synth Speed | ×30.9 | TBD | TBD |

### Fixtures

| Source | Multiplier | JSON Key | Formula |
|---|---:|---|---|
| Fixture: Synth Speed Fixture | ×590.67 | `FixtureSynthSpeed1` (candidate) | TBD |
| Fixture 2: Synth Speed Fixture | ×3657.26 | TBD | TBD |
| Fixture 3: Synth Speed Fixture | ×95.4 | TBD | TBD |
| Fixture 4: Synth Speed Fixture | ×66.25 | TBD | TBD |

### Shards and Bases

| Source | Multiplier | JSON Key | Formula |
|---|---:|---|---|
| Shard: Manifest Shard X | ×6.65 | TBD | TBD |
| Shard: Flex Shard XI | ×160 | TBD | TBD |
| Base: Base 3 Finalized | ×1.00e9 | TBD | TBD |
| Base: Synth Knowledge | ×5 | TBD | TBD |
| Base: Base 7 Upgrade | ×3.01 | TBD | TBD |

### Ship, Overdrive and Reactor

| Source | Multiplier | JSON Key | Formula |
|---|---:|---|---|
| Ship: Titan Utilities | ×5.40e7 | TBD | TBD |
| 2x Powercell: Synth Speed | ×358.98 | TBD | TBD |
| Overdrive: Synth Active | ×2 | TBD | TBD |
| Overdrive: Synth Passive | ×2.22e19 | TBD | TBD |
| Overdrive: Synth Tier Bonus | ×1.05e6 | TBD | TBD |
| Reactor: Massive Reactor | ×7.25e8 | TBD | TBD |

### Research

| Source | Multiplier | JSON Key | Formula |
|---|---:|---|---|
| 6x Research: Improved Synthing | ×7.12 | TBD | TBD |
| 30x Research: Synth Speed | ×807.79 | TBD | TBD |
| Research: Normal Research Mastered | ×3.95e9 | TBD | TBD |

### Warp and Residium

| Source | Multiplier | JSON Key | Formula |
|---|---:|---|---|
| 2x Warp: Materials Improvement | ×10.13 | TBD | TBD |
| Warp: Synth Improvement MK 1 | ×2.59 | TBD | TBD |
| Warp: Synth Improvement MK 2 | ×3.39 | TBD | TBD |
| Warp: Synth Improvement MK 3 | ×11.47 | TBD | TBD |
| Warp: Synth Improvement MK 4 | ×6.19 | TBD | TBD |
| Warp: Synth Improvement MK 5 | ×131.5 | TBD | TBD |
| Warp: Synth Improvement MK 6 | ×95.4 | TBD | TBD |
| Warp: Synth Improvement MK 7 | ×97.66 | TBD | TBD |
| Warp: Synth Systems | ×1.05 | TBD | TBD |
| 5x Warp: Synth Improvement | ×1.404e4 | TBD | TBD |
| 3x Residuum: Synth Speed | ×151.69 | TBD | TBD |
| 2x Oizys: Synth Speed | ×36 | TBD | TBD |
| 2x Quirinus: Synth Speed | ×36 | TBD | TBD |
| 2x Rumina: Synth Speed | ×81 | TBD | TBD |
| 2x Senectus: Synth Speed | ×6.25 | TBD | TBD |
| Ullr: Synth Speed | ×3 | TBD | TBD |

### Crew, Mastery, Ingenuity and Splicing

| Source | Multiplier | JSON Key | Formula |
|---|---:|---|---|
| Cyber Specialist: Mathematical Materials | ×2229.43 | TBD | TBD |
| Cyber Specialist: Synth Enjoyer | ×1.34e4 | TBD | TBD |
| Materials Engineer: Steady Hand | ×3343.64 | TBD | TBD |
| Materials Engineer: Coordinated Synthing | ×3343.64 | TBD | TBD |
| Materials Engineer: Masterful Synthing | ×4457.86 | TBD | TBD |
| Crew Mastery: Synth Mastery | ×5 | TBD | TBD |
| Crew Mastery 2: Synth Mastery | ×5 | TBD | TBD |
| 15x Ingenuity: Ingenuity Synth Speed | ×15.41 | TBD | TBD |
| 4x Ingenuity: Ingenuity Savant | ×2.86 | TBD | TBD |
| Spliced Materials Engineer: Enhanced Synthing | ×1.88416 | TBD | TBD |
| 2x Splicing: Synth Adaptation | ×3.29 | TBD | TBD |
| 3x Splicing Humanity: Synth Support | ×15.63 | TBD | TBD |

### Achievements, AI, Reinforcement and Fleet

| Source | Multiplier | JSON Key | Formula |
|---|---:|---|---|
| 19x Achievement: Synth Infinite Achievement | ×6.12 | TBD | TBD |
| AI: AI Synth | ×1.1 | TBD | TBD |
| AI Fleet: AI Synth | ×1.1 | TBD | TBD |
| Reinforce: Task List Upgrade | ×4 | TBD | TBD |
| 3x Reinforce: Reinforce Bonus | ×2500 | TBD | TBD |
| 4x Reinforce: Synth Speed | ×2.000e4 | TBD | TBD |
| Reinforce: Titan Building | ×4 | TBD | TBD |
| Reintegration: Reintegration | ×2 | TBD | TBD |
| Fleet: Battle Clear Bonus | ×10.83 | TBD | TBD |
| Fleet Unstable: Unstable Synth Speed | ×1835.28 | TBD | TBD |
| 9x Fleet: Synth Speed | ×8139.55 | TBD | TBD |
| Fleet: Void Energy Replacement | ×2 | TBD | TBD |
| Fleet: Synth Plans | ×10 | TBD | TBD |

**Reported Total Multiplicative Bonus:** ×1.04e152

---

## 5. Save JSON Investigation

The save contains individual progression data that can potentially be mapped to the sources above.

### Known candidate fields

| Component | Candidate JSON key | Saved properties | Mapping status |
|---|---|---|---|
| Synth Speeder module | `SynthSpeeder` | `active`, `level`, `tier`, `locked` | Key identified, formula unknown |
| Synth Speed Fixture 1 | `FixtureSynthSpeed1` | `amount_purchased`, `effect_multiplier`, `progress` | Key identified, formula unknown |
| Compute Strata Synth Speed | `SGSynthSpeed` | `active`, `level`, `progress`, `unlocked` | Key identified, formula unknown |

These field mappings were observed in a previously decoded save. Candidate mappings still need confirmation against the game.

Do not assume `effect_multiplier` represents the final displayed multiplier without verification.

### Important distinction

The JSON contains component progression state and some aggregate statistics.

The detailed source-by-source bonus breakdown may be calculated internally by the game rather than stored directly.

---

## 6. Modifier Rules

The following behaviour must be accounted for when implementing the final calculation.

- Flat bonuses are applied to the base value before multiplication.
- Multiplicative bonuses are combined to produce the final multiplier.
- Only eligible and active bonuses should contribute.
- Synth Modules have a limit of seven simultaneously active modules.
- Purchased upgrades are not necessarily equivalent to active bonuses.
- Formula calculations must retain sufficient precision for scientific notation.
- Display rounding must not affect calculation precision.

**To investigate:** Whether there are additional special-case stacking rules, caps, or conditional bonuses.

---

## 7. Verification Method

Each mapped bonus should be tested against actual game behaviour.

1. Record the relevant saved progression values.
2. Record the in-game displayed multiplier.
3. Identify the candidate formula.
4. Calculate the expected multiplier.
5. Compare it against the game.
6. Repeat at another progression level when possible.
7. Mark the formula verified only when the evidence supports it.

### Verification statuses

| Status | Meaning |
|---|---|
| Unmapped | No JSON source identified |
| Identified | Save field identified |
| Formula Candidate | Formula proposed but not confirmed |
| Verified | Formula successfully compared with game |
| Conditional | Additional activation rules need investigation |

---

## 8. Open Questions

- How is the Synth Enhancer Core's flat addition calculated?
- What is the formula for each Synth Speed Fixture?
- How does the Synth Speeder module's level and tier determine its multiplier?
- Are grouped bonuses such as `9x Synth` calculated from individual upgrades or an aggregate mechanic?
- How are Crew bonuses affected by Humanity, Corruption, Mastery and Splicing?
- Which bonuses are conditional on equipped or active components?
- Can the final Synth Speed value be reproduced from the decoded save alone?

---

## 9. Implementation Notes

**Planned location:** Shared game modifier calculation layer.

**Preferred numerical library:** `decimal.js`

The calculation engine should preserve individual bonus contributions and their source identities before aggregating them.

The output should support both a final effective stat and an explanatory breakdown.

### Future implementation

```text
Save JSON
    ↓
Extract Progression State
    ↓
Calculate Individual Bonuses
    ↓
Resolve Active Conditions
    ↓
Combine Flat Additions
    ↓
Multiply Active Bonuses
    ↓
Effective Synth Speed
    ↓
Synth Calculator
```

No implementation is considered verified until the calculated result matches the corresponding game-state reference.

---

## Current bonus extract reconciliation (2026-12-06)

The moved mapping above describes an **older November 25 snapshot**. The current [raw in-game Synth Speed extract](../../bonuses/Synth/synth-speed.md) is a **different later snapshot**, not a direct correction of its captured values.

| Field | Older mapping snapshot | Current raw snapshot |
| --- | ---: | ---: |
| Base | 1 | 1 |
| Flat addition total | +1.48 | +1.76 |
| After flat additions | 2.48 | 2.76 |
| Multiplicative total | ×1.04e152 | ×4.09e161 |
| Final Synth Speed | 2.57e152 | 1.13e162 |

New/changed displayed contributors include 2x Synth Enhancer Core (×4), 2x Synth Shard XIV (×2.400e4), Spliced Materials Engineer: **Corrupt Synthing** (×62.18), altered Research contributions, Synth Speed Fixture 4, and Fleet Unstable. Values are **snapshot observations**, not static bonus formula coefficients. Preserve exact source labels and game rounding.

### Updated modeling decisions

1. **Shared stat engine:** keep stable stat and bonus-source definitions in Supabase. A source produces effects toward one or more target stats, including stats owned by other calculators.
2. **Two distinct classifications:** record game era (pre-Titan/Titan/unknown) **separately from** simulator behavior (immutable-in-scenario/imported read-only/simulated/conditional). An old system may still change on new imports.
3. **Do not duplicate source ownership:** Crew, Reactor, Warp, Base, Fleet, Shards, Research and others calculate their contributions; Synth **consumes** effective Synth Speed. Fleet Galaxy and artifact progression are imported/read-only for current calculators, not inherently static game rules.
4. **Activation:** unlocked, purchased, equipped and active are distinct. In particular an unequipped shard does not contribute; never assume an upgrade's mere ownership makes its bonus active.
5. **Crew observations:** Crew calls rank-point purchases **Upgrades** (also inconsistent Skills); Alien Potency Tier 1 tooltip shows +0.02 per level, so observed level-1 factor is ×1.02. Spliced Crew multipliers and Tier-2 Potency must not be hardcoded from one save.
6. **Grouped sources:** `2x`, `9x`, `30x` entries are displayed aggregate labels and may require decomposition; do not equate them with one source record without verification.
7. **Effect precision:** calculate using exact decimal arithmetic, preserve raw scientific-notation strings and compare after display rounding. A rounded product can differ from a rounded total. The earlier `decimal.js` choice is a proposal, not a requirement.
8. **Incomplete source treatment:** if a source cannot be mapped to an imported save field and verified formula, report the computed total as incomplete; do not silently substitute a snapshot factor in other save states.
9. **Stage order:** Synth Speed uses flat additions then a product of active multipliers in both snapshots, but other stats (notably Warp Core Charge Speed) show an extra additive-multiplier stage. Define aggregation per stat.

### Integration direction

```text
Imported baseline (+ guest/auth workspace changes)
 → Source progression selector (Crew / Reactor / Warp / ...)
 → Verified source-to-stat effect and activation evaluator
 → Stat-specific aggregation stages
 → Effective Synth Speed with detailed provenance
 → Synth Calculator and dependent targets
```

**Remaining verification:** Current Synth Speed needs every identified source mapped to a stable source ID, save key, activation condition and versioned formula; compare against two matched exports/breakdowns before declaring it fully reproducible.


## Titan-entry Synth completion terminology (2026-12-06)

**Player-confirmed Titan Task List prerequisite:** Complete regular Synth materials **through Tier 17 (T17)** to Infinite, **all Tier 1 (T1) Alien Synth materials**, and **Fixtures Rows 1–3**. Regular Synth materials are organized in **tiers**; Fixtures are organized in **rows**. Do not say “Fixtures through T17”, and do not imply Tier 2 Alien Synth is a prerequisite.

**Wiki cross-check:** [Synth](https://spaceidle.game-vault.net/wiki/Synth) separates regular recipes from Alien Synth recipes and identifies Fixture Rows 1–3 separately from Row 4. The wiki says Fixture Row 4 unlocks at sector 150 upon completing the second task list, consistent with Rows 1–3 being the relevant pre-Titan set. The exact Task List requirements above were supplied by the player, not independently transcribed from a Task List page.


## Save-key reconciliation completed (2026-12-06)

The [65-row Synth Speed save/reference crosswalk](./synth-speed-save-crosswalk.md) compares the newest raw bonus breakdown with the **later** v0.90.2.3 complete player save and current Supabase references. **29** raw labels have a direct matching state location, **12** are recognized grouped sources/effects, **11** have candidate matches, and **13** remain unresolved. These are identity classifications, **not verified formulas**. Note `FixtureTitanSynthSpeed1` for Titan Fixture Row 4, `TitanComputeController.strata_growths.SGSynthSpeed`, `VoidDeviceArea.harmony_data.Permamanifest_shard/Permaflex_shard`, and active Synth Shard XIV requiring Red–Blue link plus separately earned Dissonance. Save timestamp and raw stat breakdown are from **different snapshots** and must not be compared numerically as one state.

The initial Supabase identity seed now has **28 canonical sources** and **30 effects** across all stats (including **27 Synth Speed effects**), all with unresolved formulas. Existing Crew, Warp and Core reference tables remain the owners of their upgrade definitions.


## First formula verification pass (2026-12-07)

See [Synth Speed formula and activation evidence](./synth-speed-formula-evidence.md). Candidate Titan Synth Enhancer flat formula `0.04 * amount_purchased` matches level 44 → +1.76; grouped milestone ×4 has no proven per-milestone coefficients. Synth Shard XIV combines Red-linked ×16000 with complete Antumbra Dissonance ×1.5 = ×24000 when correctly placed/linked. Compute `SGSynthSpeed.active=false` in the later export does **not** establish that earned Growth's ×20.2 contribution should be disabled; its meaning still requires verification. Synth Speeder has a level/tier/active state but its ×9 formula is not established. Six provenance rows added to Supabase evidence; formula keys remain NULL.


### Synth Enhancer tooltip cross-check (2026-12-12 local)
Victoria's screenshots 004358–004520 corroborate existing core reference ID8 and bonus registry effect values: initial cost 1e8 Antum Fragments (resource identity from existing reference); flat Synth Speed +0.04 per purchased level; L20 Synth x2, L40 top Synth x2 or bottom Fixture Creation x1.5, L60 Synth x2, L80 Alien Synth x1.25, L100 Synth x2. All values match the preceding registry readback. No database changes required. Screenshots do not independently establish cost scaling, level cap or runtime activation and stacking. No application changes.


### Live Synth Enhancer and Synth Speeder cross-check (2026-12-13)
Player-supplied [2.48e159 live breakdown](../../bonuses/Synth/synth-speed.md) at equipped Synth Enhancer L35 and active Synth Speeder T2L8 confirms flat +1.4 = 0.04*35 and separate x2 L20 milestone; base 1 -> flat subtotal 2.4 -> core-only effective x4.8 at this state. Do not implement level growth as 1.04^L or generally multiply the flat contribution separately from other flat additions. Reported aggregate multiplier 1.04e159 is rounded; displayed total 2.48e159 need not exactly match product of displayed factors. Active Speeder x7.8 at T2L8 is additional direct effect evidence. Compute Growth x7.49, Fixture 4 x38.34, Powercell aggregate x299.15, Ullr x3 and other dynamic factors are live observations, not newly derived formulas. Earlier snapshots retained. No SQL or app changes.


## U170 post mixed-focus live validation (2026-12-14 UTC)
Player extract following 025400 save, not precisely synchronized. Total3.29e160, base1 +1.6=2.6, 67 multiplicative rows, rounded product including flat subtotal3.309594019e160 (+0.596%). Compared with prior complete 2.48e159 extract, ten changed values: flat subtotal2.4→2.6, enhancer milestones2→4, Growth7.49→7.88, Speeder7.8→9, Fixture4 38.34→95.4, Powercell299.15→430.78, Research807.79→1009.74, Enhanced Synthing43.81→43.07, Corrupt Synthing50.42→53.7, Adaptation3.06→3.29; all other displayed values unchanged. Ratio product13.26190224 vs observed13.26612903 (0.032% difference). Relative to later module-cap snapshot2.97e159, gain11.07744, different baseline. L40 enhancer +0.04*40=1.6, x2*x2 milestones L20/L40 Synth choice, core-only x10.4 vs4.8 previously. L25 fixture1.2^25=95.3962, T2L10 Speeder x9, research1.25^31=1009.74196 (26 Capital+5 Titan), all corroborate established models. Powercell observed ratio1.44001337 consistent with two effective Titan x1.2 levels; predicted combined 1.3^12*1.2^14=299.1284 and *1.2^16=430.7449, small absolute residual remains. Not proof of completed baseline loops. Super Material direct time1e161/3.29e160=3.0395s per craft per slot; 94 remaining crafts ideal continuous 71.43s with 4 fully supplied slots, excludes upstream production and scheduling; exact current XP not measured with extract. No SQL/application changes.
