# Splicing and Crew Extensions

**Documentation status:** Initial source-grounded outline. **Formula verification:** Incomplete.

**Primary reference:** [Unnamed Space Idle Wiki — Splicing and Crew Extensions](https://spaceidle.game-vault.net/wiki/Splice). Additional observations come from the player's saved-game and bonus snapshots.

## Scope

Splicing, Humanity and Corruption upgrades contribute cross-system effects but must remain distinct from basic Crew XP and specialist levels.

## Observed effects

The in-game breakdowns show sources including `Splicing Humanity: Synth Support`, `Splicing Corruption: Warp Discharge Support`, `Spliced Materials Engineer: Enhanced Synthing`, and `Spliced Researcher: Research Discipline`. Preserve exact source names until mapped to save keys.

## Architecture

Build Crew/splicing progression as an independent state model. Export modifiers based on currently purchased, active and applicable upgrades. Avoid applying all Humanity and Corruption modifiers unconditionally; source presence is not proof of activation.

## Verification

The [Crew wiki](https://spaceidle.game-vault.net/wiki/Crew) includes upgrade and point mechanics, but Titan-era progression may add conditions. Verify current game source before implementing point costs and cross-system formulas.


## Next steps

Map saved keys and numeric formulas, verify against at least one game snapshot, then link the implemented calculation and its tests.

**Last reviewed:** 2026-11-26.


## Mode and Skill terminology (confirmed 2026-12-03)

- **Cleanse mode** (`crew_save.<member>.active = false`): Crew gains **Adaptation levels** through the selected Adaptation. This mode is the state captured in the first of the two December 3 exports.
- **Splice mode** (`crew_save.<member>.active = true`): Crew gains **Aspect levels**, which generate **rank points** via Alien Aspect ranks. This mode is the state captured in the second export, with 90 unallocated Phenomenologist rank points.
- **Skills**: the rank-point purchases associated with Alien Aspects (e.g. Throughput Study and Throughput Corruption). Each Skill holds up to 50 allocated rank points; Corruption Skills become available once at least 20 points have been allocated across the Crew member's **standard Skills in total**; those points can be split among several Skills. **Terminology update (2026-12-03): The in-game Crew Help explicitly calls these purchases `Upgrades`; prefer `Upgrades` in player-facing language, with `Skills` recorded as an alternate term used elsewhere in the game.** The game save still stores Skill allocations in `aspects.*.upgrade_levels` and allocation history in `upgrade_order`.
- Keep the mode names distinct from the action of cleansing/resetting Aspects. A saved Adaptation record's own `active` boolean identifies its selection; it does not override the Crew member's current mode.

## Adaptation tiers: evidence from game saves (2026-12-02)

The historical save `savegames/preTitanSave.txt` (game v0.90.0.8, compatibility 41) has `Splice.adaptation_tier = 1`. It already contains both `AAlienpotency` and `AAlienpotency2` for each of the four Crew members, with levels:

| Crew | `AAlienpotency` | `AAlienpotency2` |
| --- | ---: | ---: |
| Researcher | 18 | 0 |
| Engineer | 18 | 0 |
| Technician | 18 | 0 |
| Phenomenologist | 17 | 0 |

The later `savegames/usi_spliced_crew_full.json` has `Splice.adaptation_tier = 2` and the following levels:

| Crew | `AAlienpotency` | `AAlienpotency2` |
| --- | ---: | ---: |
| Researcher | 18 | 10 |
| Engineer | 18 | 10 |
| Technician | 18 | 9 |
| Phenomenologist | 18 | 8 |

**Interpretation (strong hypothesis, not yet mechanically verified):** the unsuffixed Adaptation is Tier 1 and the suffixed `2` Adaptation is Tier 2. Both must be retained in imports. The active Adaptation shown by the UI is not proof that the other tier no longer contributes a bonus. The older save predates Titan progression, but its game version alone cannot prove when Splicing was introduced.

## Alien Potency bonus composition

Documented Crew bonus breakdowns under `bonuses/Crew/` show two global multipliers:

- Rumina (pre-Titan Warp): `×1.05`
- Splicing Corruption Alien Potency Support (save identifier `Corruption8AlienPotency`, row 8 of 13): `×1.075`
- Documented global product: `1.05 × 1.075 = 1.12875`

Crew-specific breakdowns show Tiberinus (`×1.1` for each Crew member) and an aggregate labelled `2x Splicing: Alien Potency`:

| Crew | Documented Splicing multiplier | Documented Crew multiplier (incl. Tiberinus) |
| --- | ---: | ---: |
| Researcher | 1.4824 | 1.63064 |
| Engineer | 1.4688 | 1.61568 |
| Technician | 1.4552 | 1.60072 |
| Phenomenologist | 1.4416 | 1.58576 |

An exact arithmetic pattern exists: the Splicing factors are `1.36 × 1.09`, `1.36 × 1.08`, `1.36 × 1.07`, `1.36 × 1.06`, respectively. **This is a numerical observation, not yet proof of the two individual upgrade formulas.** The documented modifiers were captured at a different time from the later Tier-2 save, so its Potency levels (10/10/9/8) must not be substituted into those historical breakdowns (which imply 9/8/7/6 under this factorization).

**Open verification:** find the Tier 1 and Tier 2 base formulas and whether the global and Crew-specific multipliers act on Alien Aspect rank-point coefficients, Aspect-level coefficients, or both. Do not treat earlier spreadsheet `LevelBonus` coefficients as unmodified base values. Store verified static definitions in Supabase, not Google Sheets. Reference table `public.crew_alien_aspect_upgrade_reference` stores observed coefficients separately from unknown base coefficients.


## Cleanse mode save comparison (2026-12-03)

Compared `savegames/usi_spliced_crew_full.json` with a player-provided game v0.90.2.3 export while the Phenomenologist was in Cleanse mode (both Splice `adaptation_tier = 2`). **These are snapshots at different times, not an isolated controlled before/after cleanse test.**

- `crew_save.splice_fourth.active` changed from `true` to `false`: corroborates `true` = Splice mode, `false` = Cleanse mode.
- All four current `aspects.*.level` values reset to **0** (Discipline 141, Verdanix 87, Xyloquant 504, Yttaldar 429 in earlier snapshot). The respective `highest_level` values were **unchanged** (325, 87, 504, 429).
- All eight Skill allocations (`aspects.*.upgrade_levels`) were zeroed, including `S4YMastery` and `S4YMastery2`, previously 48 points each. The new `upgrade_order` is an empty array. Previous order is retained/changed in `prev_upgrade_order`; do not assume its semantics without further tests.
- Alien Aspect `resistance_level` values were unchanged (Verdanix 26, Xyloquant 176, Yttaldar 138), and `resistance_upgrade_level` (Infusion levels) unchanged (23, 85, 83).
- The large decimal `resistance` amounts were **not reset**; all increased between the two snapshots. Xyloquant `mastery` dropped to zero. Preserve exact-decimal resistance and its progress rather than resetting it on cleanse.
- Every Adaptation level persists, notably Tier-1/Tier-2 Alien Potency 18/8 and Tier-2 Mastery Gain 283. Tier-2 `AAcclimationRate2` progressed 66→67.
- Tier-2 selected Adaptation changed: `AAcclimationRate2.active` true→false, `ACorruptionCap2.active` false→true. New Corruption Cap Adaptation `progress` is nonzero, consistent with active Adaptation training. Note `active: true` in an Adaptation record can still appear when the Crew member is in Splice mode, so differentiate selected from currently running.

**Simulation implications:** entering Cleanse mode is associated with a state transition that clears current levels and rank allocations but retains historical highest levels, Infusions, Resistance levels/progress and both Adaptation tiers. Avoid implementing cleanse as an unconditional reset of all Crew fields. Verify whether `highest_corruption` and other automation settings change on cleanse with a more controlled capture.


## Phenomenologist return to Splice mode (2026-12-03)

A second player-supplied v0.90.2.3 export was captured **after switching from Cleanse mode back into Splice mode**, before allocating any newly earned rank points. Compared with the immediately preceding Cleanse mode export:

| Field | Cleanse mode | Splice mode |
| --- | ---: | ---: |
| `splice_fourth.active` | `false` | `true` |
| Discipline current level | 0 | 8 |
| Verdanix current level | 0 | 47 |
| Xyloquant current level | 0 | 458 |
| Yttaldar current level | 0 | 389 |
| All eight allocated Skills | 0 | 0 |
| Highest Aspect levels | 325/87/504/429 | unchanged |
| Alien resistance levels (V/X/Y) | 26/176/138 | unchanged |
| Alien Infusion levels (V/X/Y) | 23/85/83 | unchanged |
| `upgrade_order` length | 0 | 0 |
| `prev_upgrade_order` length | 96 | 96 |

In-game reported **90 available rank points**, with none allocated. Using triangular rank boundaries (rank `r` earned at level `r(r+1)/2`), the current Verdanix level 47 is rank 9, Xyloquant 458 is rank 29, Yttaldar 389 is rank 27. These contribute **65 points**, implying **25 Starting Rank Points** if no other point sources exist. This exactly reconciles the player's 90-point in-game total. The 25 starting bonus is inferred from the reconciliation, not independently decoded from a bonus record.

**Important:** Current levels, rather than preserved `highest_level`, explain current spendable ranks; historical highest levels remain for catch-up progression. Points are pooled per Crew member and stay unspent until allocated; saved individual Skill allocations (`upgrade_levels`) can all be zero while the unallocated rank pool is nonzero. Do not infer unspent points solely from `upgrade_levels` or historical levels.

Adaptation levels had also progressed between captures (Tier 2 `AAcclimationRate2` 67→68, `ACombatSupport2` 35→36, `ACorruptionCap2` 56→58, `AMasteryGain2` 283→290, `S4AWarpChargeSpeed2` 26→27). Selected Adaptation switched to `AMasteryGain2`. **These are elapsed gameplay changes and should not be attributed automatically to switching to Splice mode.**

The saved `selected_aspect` changed from Xyloquant to Yttaldar; this and the mode flag indicate user/game selection changed but do not establish what the Splice button itself automatically selects.


## Corruption Skill unlocking: Crew-wide standard Skill threshold (confirmed 2026-12-03)

**Player-observed rule:** A Crew member's Corruption Skills unlock when **20 rank points have been allocated in total across that member's standard Skills**. No individual standard Skill needs 20 points. The previous assumption requiring 20 points in the corresponding Skill was **incorrect**.

Controlled comparison of Phenomenologist Splice-mode saves:
- Prior export: all eight Skill allocation values zero; `upgrade_order = []`; Corruption Skills displayed locked in game.
- New export: `S4YMastery = 10` (Enhanced Mastery) and `S4VAlignmentGain = 10` (Alignment Study). All Corruption allocations remain zero. `upgrade_order` contains ten `Y0` followed by ten `V0`. Player observed Corruption Skills becoming available upon reaching combined 20 standard points.
- `splice_fourth.locked` stays `false`; Aspect `locked` flags remain Discipline `true`, Verdanix/Xyloquant/Yttaldar `false`. These flags do **not** store per-Skill lock status.
- No explicit Skill-level lock flag is found within the compared Phenomenologist Splice records. The game likely derives availability from current Skill allocations. Do not conflate absence of a serialized flag with direct proof of game engine implementation.

**Simulation rule:** For each Crew member independently, `canAllocateCorruptionSkill = sum(allocations to all non-corrupted Skills of member) >= 20`. Each Skill remains separately capped at 50. Do not count Corruption Skill allocations toward the 20-point prerequisite. If reallocations/reset occur, recompute the condition rather than persist a redundant lock-state value.

**Supabase reference data:** `public.crew_alien_aspect_upgrade_reference.prerequisite_rank_points = 20` on Corruption Skills refers to the **Crew-wide sum** of standard Skill allocations. `prerequisite_scope = 'crew_standard_skills'` explicitly encodes this scope. Standard Skills have no prerequisite scope and zero prerequisite points.


## Splice automation mode IDs: Corruption and Discipline (confirmed 2026-12-03)

**Different concepts:** The Crew member's `active` flag identifies **Cleanse** (`false`, gains Adaptations) versus **Splice** (`true`, gains Aspect levels/rank points). **Automation controls Splice progression only; it has no effect in Cleanse mode.** **Automation applies only while in Splice mode.** Within Splice, `crew_save.<member>.automation_mode` identifies the strategy. In Cleanse mode, the stored automation setting may be retained but is not active.

Player-controlled Phenomenologist snapshots (v0.90.2.3) confirm:

| JSON | Corruption automation (save 8) | Discipline automation (save 9) |
| --- | --- | --- |
| `splice_fourth.automation_mode` | `3` | `2` |
| `splice_fourth.active` | `true` | `true` |
| `splice_fourth.selected_aspect` | `Yttaldar` | `Xyloquant` |
| `splice_fourth.highest_corruption` | 580 | 580 |
| Discipline current level | 36 | 317 |
| Discipline `highest_level` | 325 | 326 |
| Verdanix current level | 56 | 38 |
| Xyloquant current level | 468 | 447 |
| Yttaldar current level | 398 | 381 |
| Allocated Skill points | 20 (10 `S4YMastery`, 10 `S4VAlignmentGain`) | 0 (all eight) |
| `upgrade_order` | 20 entries | empty |

**Established mapping:** `automation_mode = 3` means **Corruption automation**; `automation_mode = 2` means **Discipline automation**. These are supported by direct player identification of the selected modes and save fields. Other Crew members retained `automation_mode = 3` in the new save, corroborating that automation setting is **per member**. The `discipline_auto_buying` and `corruption_auto_buying` global settings both stayed `true` in all compared saves; neither stores the member's selected automation strategy.

**Caution:** the user cleansed and re-entered Splice between the two captures; they are **not** a controlled mode-only test. Higher Discipline level in the Discipline automation snapshot is consistent with its name but does not establish its detailed prioritization algorithm. `selected_aspect` is not the automation mode. No Skill allocations in the new save means current available rank points should be derived from current Alien Aspect levels plus starting bonuses, without assuming historical `highest_level` is spendable.


## Splice automation focus: Humanity (confirmed 2026-12-03)

A further player-provided v0.90.2.3 save (`Pasted text(10).txt`) confirms the third Splice automation value: **`automation_mode = 1` is Humanity**. Existing snapshots establish `2` = Discipline and `3` = Corruption. These automation modes apply **only while the member is in Splice mode** (`active = true`), not during Cleanse mode.

Comparing Phenomenologist Splice snapshots:

| Field | Corruption focus (save 8) | Discipline focus (save 9) | Humanity focus (save 10) |
| --- | ---: | ---: | ---: |
| `automation_mode` | 3 | 2 | 1 |
| `active` | true | true | true |
| `selected_aspect` | Yttaldar | Xyloquant | Discipline |
| Discipline level | 36 | 317 | 320 |
| Verdanix level | 56 | 38 | 26 |
| Xyloquant level | 468 | 447 | 176 |
| Yttaldar level | 398 | 381 | 138 |
| Standard/Corruption Skill allocations | 20 / 0 | 0 / 0 | 0 / 0 |
| `upgrade_order` length | 20 | 0 | 0 |

In Humanity focus, all three Alien Aspect levels exactly match **their persisted Resistance levels**: Verdanix `level = resistance_level = 26`, Xyloquant `176`, Yttaldar `138`; Discipline is selected and at level 320. **This is an observation, not enough evidence to prove the automation's target formula.** Rank points from these three current levels are 6 + 18 + 16 = 40, implying 65 unspent with the previously inferred +25 starting points, if unchanged; no separate unspent-points field was identified.

Other Crew members remained `automation_mode = 3` (Corruption) in the Humanity-focus save, indicating per-member selection. `automation_aspect_priority=1`, `aspects_order=['Xyloquant','Yttaldar','Verdanix']`, `highest_corruption=580`, the global `discipline_auto_buying` / `corruption_auto_buying` switches, and `highest_humanity_cutoff=1407` were unchanged between the three captures. Do not mistake those fields for the selected focus. As the saves were captured following different user actions and elapsed gameplay, the level differences are not a controlled proof of focus-specific leveling mechanics.


## Splice automation focus: None (confirmed 2026-12-03)

A player-provided game v0.90.2.3 save (`Pasted text(20261203-181016).txt`) captured **Automation Focus: None** for the Phenomenologist. This establishes the fourth focus value:

| `crew_save.<member>.automation_mode` | In-game Automation Focus | Function |
| ---: | --- | --- |
| `0` | **None** | Disables automatic switching of Aspects for leveling; selected Aspect is controlled manually |
| `1` | **Humanity** | Humanity automation focus |
| `2` | **Discipline** | Discipline automation focus |
| `3` | **Corruption** | Corruption automation focus |

Automation focus is **per Crew member** and **applies only during Splice mode** (`active = true`). `automation_mode = 0` **does not** mean Cleanse mode, disabled Aspect leveling, or no selected Aspect. It means Splice continues without automatic Aspect switching.

In this snapshot `splice_fourth.active = true`, `automation_mode = 0`, `selected_aspect = "Discipline"`, Discipline level 321 (highest 326), and each Alien Aspect's **current level is zero** (Verdanix 0, Xyloquant 0, Yttaldar 0) while Resistance levels persist (26, 176, 138). All eight Skills have zero allocated points and `upgrade_order = []`. The other Crew members remain on Corruption focus (mode 3).

**Important distinction:** When None is selected, current Alien Aspect levels are **not automatically raised to or retained at Resistance level**. Previous Humanity focus snapshot's equality between current Alien Aspect levels and Resistance levels must not be generalized to all focus modes. The exact mechanics that cause those values under Humanity automation remain unverified.

**Implementation:** Store and expose automation focus as an independent per-Crew-member enum (0 None, 1 Humanity, 2 Discipline, 3 Corruption). During Cleanse mode, ignore automation for progression without deleting the saved preference. During Splice mode, None must not programmatically change the selected Aspect; allow manual selection. Do not auto-switch just because `aspects_order` or `automation_aspect_priority` fields have persisted values.


## Aspect Prioritization: Level versus Rank (confirmed 2026-12-03)

The Phenomenologist's in-game Splice automation settings show a distinct choice **"Prioritize fastest Aspect to: Level / Rank"**. A player-provided snapshot taken after changing the control from Level to Rank (`Pasted text(20261203-181321).txt`, game v0.90.2.3) establishes:

| `crew_save.<member>.automation_aspect_priority` | Game UI choice |
| ---: | --- |
| `0` | **Rank** |
| `1` | **Level** |

The new snapshot stores `splice_fourth.automation_mode = 3` (**Corruption** focus), `splice_fourth.automation_aspect_priority = 0` (**Rank** prioritization), `splice_fourth.active = true` (**Splice** mode), `selected_aspect = "Verdanix"`, and `aspects_order = ["Xyloquant","Yttaldar","Verdanix"]`. The other three Crew members retain `automation_aspect_priority = 1`, confirming this is **per-member**. The earlier Phenomenologist Corruption/Level snapshot had `automation_aspect_priority = 1`.

**Independent settings:** `automation_mode` selects the Splice automation **focus** (0 None, 1 Humanity, 2 Discipline, 3 Corruption); `automation_aspect_priority` selects **Level vs Rank** when automatically prioritizing which Aspect to level. The save proves the UI-to-ID mapping, **not** the exact algorithm for "fastest" or which future target the game uses. Do not use Rank prioritization to infer the player's rank-point allocations.

The same UI also has **Aspect Level Settings** for each Alien Aspect: **Max**, **Resistance**, or **Specific**, with the current `L` and Resistance `R` displayed. These are a *separate* control from prioritization. In the Rank-prioritization export the Phenomenologist's per-Aspect fields are:

| Aspect | `aspects.<name>.automation_mode` | `automation_specific` | Current Aspect `level` | `resistance_level` |
| --- | ---: | ---: | ---: | ---: |
| Verdanix | 0 | 0 | 39 | 26 |
| Xyloquant | 0 | 351 | 435 | 176 |
| Yttaldar | 0 | 300 | 378 | 138 |

The screenshot displays **Max** selected for all three Aspects. The stored numeric `automation_specific` values for Xyloquant and Yttaldar persist even though **Specific** is not selected, so do not treat the numeric value as an active cap unless the per-Aspect `automation_mode` selects it. **The per-Aspect `automation_mode` field is distinct from the Crew-level `automation_mode`.** The screenshot's displayed L/R numbers and the save's live levels are not an exact match; treat the image as a control reference rather than assuming both were captured at precisely the same instant.

The two priority enum values and per-Aspect mode values need separate typed mappings in the calculator; do not combine them into one automation enum. The behavioral effects of Rank vs Level and the remaining per-Aspect `automation_mode` enum IDs require further verification before implementing simulation logic.


## Per-Aspect level settings: Max, Specific, Resistance (confirmed 2026-12-03)

The Phenomenologist's Aspect Level Settings UI and a player-provided save `Pasted text(20261203-181757).txt` establish the **per-Aspect** `aspects.<aspect_name>.automation_mode` mapping. This is separate from the Crew-wide `automation_mode` and `automation_aspect_priority`.

| Per-Aspect `automation_mode` | Game UI | Meaning |
| ---: | --- | --- |
| `0` | **Max** | Level up to the game's maximum permitted by this setting |
| `1` | **Specific** | Use the per-Aspect configured `automation_specific` level |
| `2` | **Resistance** | Use that Aspect's Resistance level as its leveling limit |

Controlled setting comparison (Phenomenologist):

| Aspect | UI setting | `aspects.*.automation_mode` | `automation_specific` in new save | `level` in new save | `resistance_level` in new save |
| --- | --- | ---: | ---: | ---: | ---: |
| Xyloquant | Max | 0 | 351 | 452 | 176 |
| Yttaldar | Resistance | 2 | 300 | 138 | 138 |
| Verdanix | Specific | 1 | 1275 | 42 | 26 |

**Important:** The screenshot shows **L** and **R** fields beside each Aspect, e.g. Verdanix L=127 and R=50, but these **do not match** the save's current `level=42` and `resistance_level=26` or its `automation_specific=1275`. Do **not** interpret the on-screen L value as the configured Specific limit. The screenshot and exported save need not describe exactly the same runtime instant.

For Xyloquant and Yttaldar, `automation_specific` values 351 and 300 persisted even though Specific was not selected. **Preserve dormant Specific values, but only apply them when the Aspect's mode is 1.** The Yttaldar save's level equals resistance (138), consistent with the Resistance setting's intended meaning, although it is not a controlled test of limit enforcement.

The same save reports Crew-wide `automation_mode=3` (Corruption focus), `automation_aspect_priority=1` (Level), and `active=true` (Splice mode). These are three independent layers of settings, and Cleanse mode does not apply Splice automation.

**Implementation note:** Each Crew member needs one progression-mode flag, its own Automation Focus and Aspect Prioritization settings, plus a per-Aspect leveling-mode enum and `automation_specific` number. Save import should preserve all of them, including dormant Specific values.


## In-game Crew Help screens: terminology and mechanics (2026-12-03)

Player-provided screenshots of Crew Help pages 1–3 are primary evidence for the following game-facing terminology; these screens clarify behavior but do **not** independently validate numeric formula coefficients.

- **Focus categories:** Discipline (levels only) and Alien Aspects (levels, Resistance, and Rank Points spent on **Upgrades**).
- **Spliced / Cleansed:** Spliced is active; the selected focus earns Mastery through capital-ship kills. Cleansing sets current levels to zero and removes purchased Upgrades, while Adaptations can progress. The screens state that Crew progression is not reset on Prestige.
- **Resistance:** Each Alien Aspect has it. While Spliced, Resistance progresses over time based on that Aspect's level, requiring at least level 1. Resistance affects Adaptation speed and Corruption; Discipline also reduces Corruption. Reaching the Corruption maximum prevents further Alien Aspect leveling until Discipline rises or the member is cleansed.
- **Adaptations:** Progress while Cleansed; Adaptation Speed depends on the member's total Resistance level.
- **Automation Focus:** None (no automated Aspect switching), Humanity (keep Humanity as high as possible), Discipline (maximize Discipline Upgrades), Corruption (maximize Corruption Upgrades). Available after purchasing Splice Aspect Automation.
- **Per-Aspect automatic level target:** Max (progress toward cap, gaining Discipline as needed), Resistance (level only to current Resistance, yielding no Corruption from that Aspect), Specific (limit by configured Level or Rank). These are separate from Crew-wide focus and Level/Rank prioritization.
- **Upgrade modifier scope:** In-game help defines [Discipline] and [Corruption] as this member's values, while [Discipline Total] and [Verdanix Total] (similarly the other named Alien Aspects) are sums **across active Crew members**. These distinctions are essential when computing cross-Crew bonuses.
- **Game tip:** Upgrades are multiplicative; distributing Rank Points across Upgrades may produce better effects than maxing a single one. This is strategy guidance, not a verified universal optimization formula.

**Terminology convention for the calculator:** Use **Upgrades** for Rank-Point purchases, **Rank Points** for their currency, **Alien Aspects** for their source of progression, and **Adaptations** for Cleansed progression. Preserve literal JSON field names such as `upgrade_levels` and `automation_mode`. Older research notes using **Skills** mean the same Rank-Point purchases, not a second mechanic.


## Tier-1 Alien Potency controlled tooltip comparisons (2026-12-03)

The player loaded historical saves with **no Alien Potency**, and **Tier-1 Alien Potency level 1** with **no global modifier**, and transcribed Upgrade `LevelBonus` values for Aspect levels 1–6. Two screenshots confirm in-game **Alien Potency +0.02 per Adaptation level**, a baseline effect ×1 at level 0, and an observed ×1.02 at level 1 (Researcher and Technician).

**Tier-1 hypothesis supported by tooltip and controlled pairs:** `tier_1_alien_potency_multiplier = 1 + (0.02 * tier_1_adaptation_level)`. At 18 levels this predicts ×1.36, matching the earlier numerical factorization. This is a **Tier-1 local effect**; it does not independently establish the Tier-2 formula or global modifier placement.

| Crew / Upgrade | No Potency, user-transcribed levels 1–6 | Tier-1 Potency 1, no global modifiers, levels 1–6 |
| --- | --- | --- |
| Researcher Alien Study | 0.001, 0.002, 0.003, 0.004, 0.005, 0.006 | 0.00204, 0.00306, 0.00408, 0.0051, 0.00612, 0.00714 |
| Researcher Warp Study | 0.0005, 0.001, 0.0015, 0.002, 0.0025, 0.003 | 0.00051, 0.00102, 0.00153, 0.00204, 0.00255, 0.00306 |
| Engineer Enhanced Synth | 0.0005, 0.001, 0.0015, 0.002, 0.0025, 0.003 | 0.00051, 0.00102, 0.00153, 0.00204, 0.00255, 0.00306 |
| Engineer Enhanced Specimen Gain | 0.001, 0.002, 0.003, 0.004, 0.005, 0.006 | 0.00102, 0.00204, 0.00306, 0.00408, 0.0051, 0.00612 |
| Technician Enhanced Overdrive | 0.0005, 0.001, 0.0015, 0.002, 0.0025 | Not supplied |
| Technician Enhanced Fixtures | 0.0016, 0.0232, 0.024, 0.0248, 0.0256 | Not supplied |

**Directly supported baseline coefficient patterns (pending rechecks):** Researcher Alien Study 0.001 per Aspect level, Warp Study 0.0005; Engineer Enhanced Synth 0.0005 and Enhanced Specimen Gain 0.001; Technician Enhanced Overdrive 0.0005. For these, `LevelBonus = base_coefficient * AspectLevel * (1 + 0.02 * Tier1PotencyLevel)` fits the consistent controlled comparisons. This describes observed LevelBonus values, **not** necessarily the full final Upgrade multiplier.

**Remaining anomalies and confirmed transcription correction:**
- Researcher Alien Study's first level-1-Potency observation is 0.00204 and its entire sequence is offset by one compared to the no-Potency sequence (expected for levels 1–6: 0.00102–0.00612). Could be different Aspect-level indexing or a copied/missing first reading.
- Engineer Enhanced Specimen Gain fourth values were corrected by the player from transcription errors 0.0004 / 0.000408 to **0.004 / 0.00408**. This series now matches the linear baseline with ×1.02 Tier-1 Potency throughout.
- Technician Enhanced Fixtures values are not linear from level 1 to 2. Values from levels 2–5 differ by +0.0008 (0.0232, 0.024, 0.0248, 0.0256), while the first is 0.0016. Do not infer a coefficient or offset yet.
- Technician has no level-1-Potency controlled sequence in this dataset, and Tier-2 Alien Potency and remaining Crew upgrades are not yet measured.

**Next verification:** Recheck the three anomalies against the original game UI; capture level-0 and level-1 Tier-1 Potency snapshots at an identical Aspect level; compare final effect in the tooltip with Rank-Point Upgrade level and any global modifier. Only write independently validated per-Upgrade coefficients to Supabase source-of-record.


## Fixture Discipline tooltip evidence (2026-12-09)

Player screenshot explicitly states `Fixtures Speed + 0.002x per [Discipline]`, `Fixture Creation Speed x1.35438 (+0.35438 per level)`, current upgrade level 0/50 and current effect x1. Player confirms Materials Engineer Discipline level 116. The base coefficient is therefore 0.002 per individual Crew member's Discipline level. Unmodified level bonus 0.232; implied modifier on that coefficient = 0.35438/0.232 = 1.5275. This is an inferred effective potency factor, not yet confirmed against the same-time Alien Potency breakdown. Candidate final effect with R allocated rank points is 1+R*0.002*Discipline*P, rather than exponentiating the displayed per-level factor; zero allocation is directly observed neutral, nonzero allocation still requires validation. The tooltip provides the inherent coefficient without needing a cleanse or removal of potency. No SQL/application changes.


## Complete Fixture Crew coefficient evidence (2026-12-09)

Player screenshots confirm four inherent coefficients and scopes: Engineer Fixture Discipline 0.002*[Discipline], Fixture Enlightenment 0.0005*[Discipline Total], Technician Enhanced Fixtures 0.0008*[Verdanix Total], Corrupt Fixtures 0.002*[Corruption]. All are 0/50 allocated and actual x1. Displayed effective bonuses per point respectively 0.35438, 0.31466, 1.72027, 2.5078. Engineer Discipline116 implies coefficient modifier 1.5275; Technician Corruption663 implies 1.89125188537. Assuming common member-specific modifier across each pair, inferred Discipline Total 411.99345 (likely412), Verdanix Total 1136.99160 (likely1137). Near-integer totals support candidate shared formula but require actual same-time totals/potency breakdown. Scope totals sum active Crew per earlier help. Candidate final multiplier 1+R*c*input*P; nonzero allocation verification still pending. The explicit Enhanced Fixtures tooltip resolves earlier ambiguous coefficient measurements: scaling input is Verdanix Total, not local Aspect level. No SQL/app changes.


### Fixture Crew cross-member totals validation (2026-12-09)

Player's subsequent full Crew screenshot independently confirms Discipline levels Researcher136, Engineer116, Technician102, Phenomenologist58 (total412), and Verdanix levels Researcher564, Technician467, Phenomenologist106 (total1137; Engineer has no Verdanix aspect). These exactly match integer totals predicted from preceding tooltip comparisons using implied owning-member modifiers Engineer1.5275 and Technician1.89125188537. Predicted Fixture Enlightenment per-point bonus 0.0005*412*1.5275=0.314665; Enhanced Fixtures 0.0008*1137*1.89125188537=1.720282715, consistent with displayed precision and inferred modifier rounding. Supports common member-specific coefficient modifier across local and total scaling inputs. Potency composition and nonzero rank allocation scaling still require independent validation. No SQL/app changes.


## Discipline versus Alien Potency — resolved (2026-12-09)

Player Tier2 Alien Potency tooltips explicitly confirm +0.01 per Adaptation level, Engineer L13 x1.13 and Technician L12 x1.12. Direct decode of player export `Pasted text(20261209-150120).txt` (3258 records) confirms Splice.adaptation_tier=2, AAlienpotency.amount_have=18 for all four members, AAlienpotency2.amount_have Researcher13/Engineer13/Technician12/Phenomenologist11. RuminaDisciplinePotency and RuminaAlienPotency each amount_purchased10; TiberinusRPotency/EPotency/TPotency/PPotency each10; Corruption8AlienPotency purchased1. Humanity4DisciplinePotency and Humanity7DisciplinePotency purchased1; Humanity11DisciplinePotency purchased0.

**Correction:** Earlier inferred Engineer modifier 1.5275 was misidentified as Alien Potency. Existing raw [Discipline Potency](../../bonuses/Crew/Global/discipline-potency.md) breakdown explicitly reports x1.52749 from Rumina x1.1, two Humanity upgrades grouped x1.3225, Fleet x1.05. Product 1.5274875. Technician effective Alien Potency = (1+0.02*18)*(1+0.01*12)*1.1*1.05*1.075 = 1.8912432000000006. Engineer effective Alien Potency predicted 1.9081293, but NOT used by the two Discipline upgrades. The four per-point tooltip reconstructions using correct modifiers are Fixture Discipline 0.35437710000000006, Fixture Enlightenment 0.314662425, Enhanced Fixtures 1.7202748147200007, Corrupt Fixtures 2.507788483200001; all match displayed precision. Distinguish global Discipline Potency from owning-member Alien Potency (global Alien Potency times local). Two Humanity factors x1.15 each inferred from grouped x1.3225; individual factors and Fleet source selector still need confirmation. Rank allocation additive final formula remains candidate pending nonzero allocation observation. No SQL/application changes.


### Controlled Fixture Discipline rank allocation validation (2026-12-09)

Player screenshots hold Engineer Discipline at 364, with displayed bonus +1.11201 per rank point. Global Discipline Potency 1.5274875 yields 0.002*364*1.5274875=1.1120109. At allocated points 0/1/2/3/4, observed current effects x1/x2.112/x3.224/x4.336/x5.448 match 1+R*1.1120109 to displayed precision. Available rank points decline 57→53. Additive within-upgrade rank scaling is verified for Fixture Discipline; exponential scaling ruled out. Generalization to Alien Potency-based upgrades remains pending controlled Enhanced Fixtures test. No SQL/application changes.


### Controlled Enhanced Fixtures rank allocation validation (2026-12-09)

Player screenshots show Technician Verdanix435, Researcher564, Phenomenologist106, total1105 (Engineer has no Verdanix). Previously reconciled Technician effective Alien Potency1.8912432 predicts per-point bonus 0.0008*1105*1.8912432=1.6718589888, matching displayed +1.67186. At rank allocations0/1/2/3 observed current effects x1/x2.6719/x4.3437/x6.0156 match 1+R*1.6718589888 to displayed precision. Available rank points85→82. Wraithtex progresses during test while Verdanix and per-point coefficient stay constant. Together with prior Fixture Discipline controlled test, this verifies additive rank scaling for both global Discipline Potency and member-specific Alien Potency branches. Generalized candidate for other multiplicative Crew upgrades is 1+R*c*X*P; Fixture Enlightenment and Corrupt Fixtures per-point coefficients/scopes validated earlier, but nonzero allocation not independently tested for those two. Do not extrapolate to other operation types without evidence. No SQL/application changes.


### Final four Crew coefficients (2026-12-09)

Player tooltips confirm S3XBaseSeven Enhanced Base Production, Base 7 Production Multiplier, 0.000025 per Xyloquant Total; S3XBaseSeven2 Corrupt Base Production (corrected name), same target, 0.00005 per individual Corruption; S4VAlignmentGain Alignment Study, Alignment Gain Multiplier, 0.000025 per Verdanix Total; S4VAlignmentGain2 Alignment Corruption, same target, 0.00005 per individual Corruption. All cap50; corrupt upgrades retain 20-point prerequisite. Using prior screenshot totals Xyloquant1006, Verdanix1105 and effective member potencies Technician1.8912432, Phenomenologist1.8743571, predicted per-point bonuses 0.04756476648, 0.05825029056 (C616), 0.0517791148875, 0.060635452185 (C647), matching displayed 0.04756/0.05825/0.05178/0.06064. Alignment allocations40 and39 predict x3.0711645955 and x3.364782635215, matching x3.0712/x3.3648. Supabase crew_alien_aspect_upgrade_reference IDs29–32 updated with coefficients, scope, target names and observed per-point values; no schema or application changes. All 32 existing coefficients populated; remaining save keys pending. Earlier totals/potencies assumed unchanged where not visible in these screenshots.


### Final four Crew coefficients (2026-12-09)

Player tooltips confirm S3XBaseSeven Enhanced Base Production: Base 7 Production Multiplier, 0.000025*Xyloquant Total; S3XBaseSeven2 Corrupt Base Production (corrected name): same stat, 0.00005*individual Corruption; S4VAlignmentGain Alignment Study: Alignment Gain Multiplier, 0.000025*Verdanix Total; S4VAlignmentGain2 Alignment Corruption: same stat, 0.00005*individual Corruption. All cap50 and use owning-member Alien Potency. Corrupt Base Production tooltip confirms 20-point unlock requirement. Using previous totals Xyloquant1006, Verdanix1105, Technician potency1.8912432 and Phenomenologist1.8743571, predicted per-point bonuses 0.04756476648, 0.05825029056 (C616), 0.0517791148875, 0.060635452185 (C647), matching displayed 0.04756/0.05825/0.05178/0.06064. Alignment Study R40 predicts x3.0711645955 vs x3.0712; Alignment Corruption R39 predicts x3.364782635215 vs x3.3648, additional additive rank scaling validation. Supabase reference rows29–32 confirmed populated by readback after targeted UPDATE (RETURNING empty, so attribution uncertain). All32 coefficients populated, 12/32 save keys populated. No schema or app changes. Historical observed_level_bonus and base_level_bonus left untouched.


## Crew reference completion and point purchase inventory (2026-12-09)

Direct read of `savegames/usi_spliced_crew_full.json` confirms all 32 rank upgrade keys in `crew_save.<member>.aspects.<owning_aspect>.upgrade_levels`. Remaining 20 keys populated in Supabase `crew_alien_aspect_upgrade_reference`; readback 32 definitions, 32 non-null unique keys, 32 coefficients. Name-to-key assignments use the established paired normal/corrupt (or discipline/enlightenment) structure; individual remaining pairs not independently toggled. Corruption is a calculation input, not the storage aspect; corrupted upgrades are stored in the corresponding Alien Aspect record.

Permanent point upgrades: decoded `USI-decoded.json`, records at lines 1813–1908, confirms 96 standalone keys (44 Humanity, 52 Corruption), 4 entries per row, Humanity rows 1–11 and Corruption rows 1–13. Exact spelling preserved, notably `HumanityReseach`, `Humanity5Reseach`, `Humanity8Reseach`, and `Humanity2Base6Production` belongs to row 6 despite its key. Purchase reference rows seeded in save order: IDs 1–44 Humanity, 45–96 Corruption. The [Crew wiki](https://spaceidle.game-vault.net/wiki/Crew#Upgrades), accessed 2026-12-09, covers H1–10/C1–12: point costs H1–4/C1–4=1, H5–8/C5–8=2, H9–10=3, C9–12=4. These 88 entries model single purchases based on the upgrade tree and observed 0/1 records; eight newer H11/C13 entries have unknown cost/cap (NULL) and provisional names derived from keys where no tooltip available. `previous_track_row_complete` is proposed rule key, not implemented: all prior-row purchases in the same track required. Point purchases retain progress through Reinforce; distinct from resource-funded system purchases and individual rank allocations. No player point purchase state imported or client writes enabled.

### Registered point effects (first batch)

Ten source/effect pairs inserted and independently read back, linked to `crew_upgrade_cost_reference` by ID; `power_from_level` with base multiplier, amount_purchased and max_level 1; runtime resolver still must be implemented and avoid double-counting grouped extracts. Sources: Humanity2Synth, Humanity5Synth, Humanity9Synth each 2.5 (last Titan origin); Corruption3Fixtures, Corruption6Fixtures, Corruption10Fixtures each 1.5 (last Titan origin); Corruption11AlienSynth 1.25 (player confirms pre-Titan available); Humanity4DisciplinePotency, Humanity7DisciplinePotency each 1.15; Corruption8AlienPotency 1.075. Pre-Titan origin does not imply purchase is mandatory. Wiki corroborates known individual factors and user evidence supports grouped totals. All modeled as imported purchase-dependent effects. Remaining 86 purchase definitions do not yet have linked effects from this batch. Unknown costs/caps/effects for H11 and C13 remain to verify. No React/TS changes or schema changes in this pass.


### Final point upgrade rows — player-confirmed (2026-12-09)

Humanity row 11 costs 3 points per purchase (12 per row): `Humanity11ArrayCapacity` Titan Array Capacity +1 (flat addition); `Humanity11GrowthCapSpeed` Strata Growth Support: Strata Growth Cap Per Completion x1.2 and Strata Growth Multiplier x1.1; `Humanity11Base7Production` Base 7 Production Support x3 Base 7 Production Multiplier; `Humanity11DisciplinePotency` Discipline Potency Support x1.15. Corruption row 13 costs 8 points per purchase (32 per row): `Corruption13TitanCombat` Titan Battle x1.5 Titan Damage and x1.5 Titan Max Shields; `Corruption13Resistance` Resistance Support x1.25 global Resistance Rate; `Corruption13AdaptationSpeed` Adaptation Support x5 Adaptation Speed; `Corruption13WarpDischarge` Warp Discharge Support x1.075 Warp Discharge Speed. Single-purchase caps inferred from established tree structure. Supabase IDs41–44 and93–96 updated, names corrected, eight linked sources and ten effects inserted and independently read back; one flat_add using flat_per_purchased_level and nine multiply using power_from_level. All classified Titan-origin for these newest rows. Discipline Potency now includes Humanity4/7/11, each x1.15 when purchased: with Rumina x1.1 and Fleet x1.05, two purchases x1.5274875 and three x1.756610625. Readback: 96/96 point costs and caps populated, 18 linked sources and 20 effects. Remaining 78 point definitions need effect registration; older-row costs/names retain prior evidence status. Player state import, prerequisite enforcement and runtime resolver pending. No schema or React/TS changes.


### Permanent point bonus registry coverage (2026-12-09)

Reopened Crew Wiki Upgrades section (revision 4690, October 17 2026). Reconciled remaining 78 purchase definitions and registered 78 sources / 110 effects; live readback confirms 96/96 purchases linked to sources and effects, 130 effects total. Added 22 canonical target stats for legacy Capital, Base6, Fleet, acclimation, siphoning and eight specific Overdrive charge speeds; base values and aggregation profiles remain unverified. Early Humanity3Overdrive and Corruption2Overdrive emit four individual Overdrive effects each, not global Overdrive Speed; later global bonuses target Reactor/overdrive-speed. Discipline scaling reduction +0.05 and Strata Tick Time -1 use flat additions. Humanity9StartingRankPoints is conflicted: Wiki +3 versus all four existing in-game Crew starting rank point extracts +5 from Splicing Humanity. Registered +5 candidate on all four member-specific stats with conflicted status; exclude from verified resolver until confirmed. Earlier row costs match Wiki. Era classifications are provisional where inferred; some remain unknown; pre-Titan origin is not evidence of mandatory purchase. All remaining effects use existing flat_per_purchased_level or power_from_level formula keys, but runtime implementation and dependency handling remain untested. No player data, schema or application code changes. This completes registry coverage, not end-to-end stat validation.


### Starting Rank Points discrepancy resolved (2026-12-09)

Player tooltip (image 20261209-173557) explicitly confirms Humanity9StartingRankPoints, current level 1/1, grants +5 Starting Rank Points independently to Researcher, Engineer, Technician and Phenomenologist. Wiki +3 is superseded by direct game evidence. Existing four flat_add coefficients are unchanged; source and all four effects promoted from conflicted to verified. Supabase readback confirms 130/130 Crew point effects carry verified status. This is registry coverage/status, not end-to-end runtime validation.


### Permanent Crew player-state import architecture (2026-12-09)

Point balances are shared resources, not duplicate Crew state fields: resource_types ID 13 Humanity Points / HumanityPoint and ID 14 Corruption Points / CorruptionPoint, category Crew Point; save path PlayerInfo.resources_load. They do not accrue through continuous farming simulation. Supabase player_crew_state stores highest_humanity_cutoff, highest_corruption_cutoff, humanity_auto_purchase, corruption_auto_purchase and last_update, with player_saves FK and own-row SELECT RLS; client writes intentionally disabled until validated snapshot import. Save fields are Splice.highest_humanity_cutoff, Splice.highest_corruption_cutoff, Splice.discipline_auto_buying and Splice.corruption_auto_buying. Permanent purchase records use player_crew_upgrades with current_level constrained to 0 or 1. The pure crewPointUpgrades.ts extractor reads standalone amount_purchased and unlocked fields using Supabase reference definitions; absent Splice returns null, missing expected purchase records fail rather than fabricate zero. User reports extractor and resource activity changes compile successfully. Next local step is adding crewPoints to PublicImportDefinitions and loading the fifth reference dataset from crew_upgrade_cost_reference; no hard-coded catalog size. Snapshot wiring, persisted unlock-state representation, old-save compatibility, atomic persistence, purchase prerequisites and end-to-end tests remain pending. No new application code committed by assistant.


### Authenticated permanent Crew persistence (2026-12-09)

Added nullable unlocked column to player_crew_upgrades (unknown historical rows remain null). Enabled authenticated own-row INSERT/UPDATE on player_crew_state and player_crew_upgrades using invoker RLS; direct own-row writes are possible, as with existing snapshot storage. Added 12-argument overload of import_player_snapshot_with_history with required p_crew_points jsonb; retained legacy 11-argument overload. New overload validates full catalog, unique IDs, matching key/track/row, purchase/unlock booleans, integer cutoffs and whole point balances with zero/null rates. Calls legacy history importer in same transaction then upserts Crew state and purchases; sets point rates zero; returns crew_points_imported. Null payload preserves existing Crew state and purchase records, but supplied resource balances still follow legacy resource import semantics. No new revision check added; existing row lock retained. Frontend must pass payload through SaveImportPanel, App and importApi, validate returned count, extend cloud loader to include point resource IDs and reconstruct state from player rows. Runtime import/rollback and RLS role tests pending. No TypeScript changes committed by assistant.


### Permanent Crew purchase simulation (2026-12-09)

Authenticated import succeeded; SQL readback confirmed 96 purchase rows, no unknown unlock states, both point balances and zero production rates. Cloud restoration adapter and loader changes are present in GitHub, including resource IDs 13/14; runtime reload remains to be explicitly verified. Proposed pure workspace/crew/crewPointPurchases.ts separates preview from immutable apply, resolves currency by game save key, reads costs from definitions, validates purchased/unlocked state and configured previous_track_row_complete rule, rejects stale previews and unknown rules, and changes only the matching currency and purchase. No automatic subsequent row unlocking until game prerequisite rules are independently verified. Costs and prerequisite rule in reference table are configured values, not a new game audit. No server purchase persistence or ledger integration yet; user applies new TypeScript locally.


### Crew calculator interface (2026-12-09)

User reports fixed-cost purchase engine tests and full regression successful, GitHub updated. Existing App Crew navigation renders SplicedCrewPanel in guest and authenticated modes. Next local implementation wraps it in CrewPanel with Spliced Crew, Humanity and Corruption subsections. A shared CrewPointPanel loads public definitions, filters by track and groups by row; player balances and purchased/unlocked state come from simulatedState. Uses pure preview/apply engine; commitPreparedPurchase with expected workspace and updateSimulation ensures stale workspace cannot overwrite newer changes. Initial UI purchases are simulation-only for both account modes; no database writes, ledger integration, automatic row unlocks or stat recalculation yet. User applies TypeScript/React changes manually. Runtime UI verification pending.


Crew UI refinement: user requested an optional Hide purchased rows filter. Default off; hide only fully purchased rows, retain all cards in partially purchased rows and full-track summary totals. Display-only local React state; no changes to progression, balances or database. Local implementation and verification pending.


## Reintegration Crew persistence and recovery (2026-12-10)

Directly decoded seven exports: 202824, 214749 (pre-reset), 222427 (reset), 223042, 223510 (S151 unlocked), 223802, 224231 (S152 unlocked). Permanent point records unchanged across reset: Humanity 40/44, Corruption 51/52, balances 0/1, cutoffs 1441/2744, discipline_auto_buying=true, corruption_auto_buying=false, adaptation_tier=2. Per-member highest_corruption retained (Researcher 707, Engineer 697, Technician 680, Phenomenologist 664). All four members active, unlocked, same aspects_order. Discipline Mastery system upgrade levels by checkpoint: 150,150,0,92,94,95,96; Corruption Cap 29,29,0,0,17,18,18. Colossal mastery kill distance and rate reset to zero then rebuild (latest 104470 and 50251683897436856/s).

All T1 adaptation levels retained: common AAcclimationRate85, AAlienpotency18, ACombatSupport45, ACorruptionCap105, AMasteryGain350; member-specific S1AAFResearch/S2ASynth/S3AOverdrive/S4AWarpChargeSpeed33, T1 third-aspect unlocks retained. All T2 adaptation levels zero from reset through latest. Pre-reset T2 levels in R/E/T/P order: acclimation 109/105/98/92; potency13/13/12/11; combat57/55/52/48; cap96/93/88/83; mastery460/443/417/391; member-specific44/42/40/37. Active adaptation switches ACorruptionCap2 -> AMasteryGain2 on reset, cause unverified.

All aspect level/highest_level/mastery/resistance/resistance_level and allocated upgrade_levels reset to zero. Crucial exception: resistance_upgrade_level starts at 7 for first two configured alien aspects of each member and 0 for third and Discipline; source unknown, do not blanket-zero. Current upgrade_order empties while prev_upgrade_order records prior sequence (length R100/E100/T101/P40). auto_reapply_upgrades=false, auto_purchase_infusion=true, auto_cheapest_adaptation=false retained. Phenomenologist automation_mode changed 2->3 at reset while others remained 3; aspect priority 1 retained. Do not assume all configuration survives unchanged. Latest R/E/T/P combined aspect levels 950/907/877/836; allocated levels 68/63/58/58. No live tooltip reconstruction or automatic-reset simulation implemented. Evidence is from save records, not controlled proof of why changes occurred.


### Automatic Crew activation clarification (2026-12-10)
Player confirms Crew automatically activates on Reintegration. The first post-reset export is not necessarily a zero-time snapshot; observed resistance_upgrade_level=7 on first two configured alien aspects may represent immediate passive progression, not an inherent starting bonus. Do not hard-code seven or interpret active=true as evidence of retained activation. Exact reset-time resistance upgrade level remains unknown. Latest decoded 224906 vs 224231 at unchanged S152 unlock: all Discipline levels unchanged; combined aspect levels R960/E917/T883/P843; allocation order lengths 69/64/60/58; resistance upgrade levels unchanged; T2 adaptations remain zero. Discipline Mastery system level 96->97, Corruption Cap 18->19. No application/database changes.


### Research focus and pre-Cleanse adaptation checkpoint (2026-12-10)
Player reports switching to Research focus and not manually initiating Cleanse since Reintegration. Directly decoded 224906 and 225546 exports (398.586 s apart), both 3256 JSON records including metadata, current-run sector unlock 152 in all regions. All T2 adaptation levels remain zero, but selected AMasteryGain2 progress grows from zero to R 5.413617695902161e24, E 3.367686077410699e24, T 3.192337831556073e23, P 6.8156485651337335e22. Do not equate zero completed levels with zero adaptation progress, or assume manual Cleanse is required for progress. Current aspect levels can decline without player-initiated Cleanse: R Discipline/V/X/Z 236/365/311/48 ->245/357/304/40; E D/Y/Z/W 234/362/308/13 ->163/353/300/4; T D/W/V/X 229/353/301/0 ->238/342/291/0; P D/X/Y/V 221/336/286/0 ->231/326/277/0. Highest levels retained or increased, e.g. Engineer Discipline highest 234 while current 163. Resistance upgrade levels unchanged, but resistance_level and accumulated resistance change. Automation modes R/T/P 3->2, E remains 3; selected aspects Z/W/D/Y respectively. Corruption auto-buying false->true. Discipline Mastery 97->104, Corruption Cap 19 unchanged; permanent point balances/cutoffs unchanged. Exact mechanism of aspect level decreases and adaptation progress onset not isolated; do not infer causation from focus switch. No SQL/TS changes.


### Correction: brief Cleanse/resplice cycles
Player clarifies that brief Cleanse and resplice cycles for rank-point redistribution may have occurred between the 224906 and 225546 checkpoints. These are a confounding variable: nonzero Tier 2 adaptation progress is not evidence of accumulation during uninterrupted spliced activity, and reduced current Aspect levels are not evidence of passive level decay. Preserve the observed save values, but withdraw those causal interpretations pending controlled before/after Cleanse exports. Resistance upgrade level retention across such cycles is consistent with observations but not isolated.


### Confirmed Cleanse lifecycle (2026-12-10)
Player explicitly confirms that adaptation progress does not accumulate while continuously spliced. All observed adaptation progress in the 225546 export arose from brief Cleanse/resplice cycles to redistribute rank points. Cleanse resets current Aspect levels to zero; lower levels in the later export reflect subsequent resplicing and recovery, not passive decay. This supersedes earlier tentative interpretations of those checkpoints. Model adaptation progress as a discrete Cleanse-triggered gain, not continuous production while spliced. Preserve current versus historical highest Aspect levels separately (retention through ordinary Cleanse supported by paired saves). Exact adaptation award formula, timing within the transition, and other reset/retention fields still require controlled verification. No application or database changes.


### First Tier 2 adaptation recovery (2026-12-10)
Decoded 231029 -> 231209, 106.687 seconds apart, S152 unlocked unchanged. Researcher AMasteryGain2 amount_have 0->5, progress 5.413617695902161e24->4.536630802677602e25; Engineer level 0, progress 3.367686077410699e24->9.810966772292064e24; Technician and Phenomenologist levels/progress unchanged. Researcher and Engineer current Aspect levels drop while all historical highest levels remain unchanged, consistent with player-confirmed Cleanse/resplice lifecycle. Exact award and level threshold formulas remain unknown. Researcher and Technician automation_mode 2->3. SpliceCorruptionCap 19->20; SpliceDisciplineMasteryTitan remains 108. No SQL/TS changes.


### Adaptation excess progress persistence (2026-12-11 UTC)
Player explicitly confirms excess Adaptation progress remains between Cleanse/Splice cycles, including progress beyond a level threshold. Model Adaptation progression cumulatively; do not discard surplus when crossing a level threshold or on ordinary Cleanse/Splice. Existing Tier 1 retention and Tier 2 Reintegration reset rules remain unchanged. Exact award and threshold formulas, and whether the saved progress field represents lifetime cumulative or residual progress, remain to be established. No SQL or application changes.


### Individual Adaptation Speed tooltip (2026-12-11 UTC)
Researcher screenshot 052235 shows `1.1925^(261-1) x6.53e9 = 4.94e29x`. Individual adaptation speed is exponential in the resistance input, multiplied by global Adaptation Speed. Existing game help identifies total member Resistance as input; exact aggregation of saved resistance_level versus resistance_upgrade_level and origin of effective base 1.1925 remain to reconcile against simultaneous save and tooltip. Do not assume universal base across progression or derive Cleanse award from speed alone. Displayed factors are rounded. No SQL/TS changes.


### Existing spreadsheet Adaptation model reconciliation (2026-12-11 UTC)
Reopened USI - Titan Calulator native workbook (Crew!E12,X12,E32,X32, ReferenceData!W4:X4). All four individual formulas ROUND(global speed * scale^(sum of member Resistance column - 1)); ReferenceData!X4 literal 1.1925. W4 calculates global speed from reinforcement, Warp, Fixture, active Splicing Lab nodes, conditional Corruption/Versatile shards, Adaptation Engine, Research and Fleet factors. This is an existing player-validated historical model, not a new unknown; current Titan-era global source completeness still requires reconciliation. Crew timing rows use cost / individual speed / 86400 for days, and cost formula IF(L=0,base,base*scale^(L+1)) with inconsistent ROUND/FLOOR/no rounding across rows. ReferenceData U34:AA43 holds adaptation reference data; verify tier applicability before porting. Screenshot 052349 explicitly shows all four Crew Active - Adaptations not running, supporting time-based progression during cleansed state, not instantaneous reward at Cleanse. Prior references to an award on Cleanse should be interpreted as opening the progression window, not evidence of a lump-sum award. Current speeds R4.94e29/E5.01e28/T2.11e27/P6.15e26. No spreadsheet, SQL or application changes.


### Controlled Cleanse checkpoint (2026-12-11 UTC)
Decoded 052648 -> 052755 (67s between exports). All four member active flags true->false, all current Aspect levels zero, highest levels and resistance_level retained. Resistance totals R262/E248/T230/P223. AMasteryGain2 active remains true; levels R7->82,E15->64,T11->42,P0->33; saved progress respectively 1.0236845931746213e26->1.0305344999684722e30,3.6613847017799034e26->2.2432094714687866e29,1.3336653436258415e25->2.5440454710550924e26,1.1820965507741072e24->8.193394094191136e26. All other adaptation records unchanged. Retained resistance is the speed input during cleansed progression. Exact time each member spent cleansed and current global speed not isolated. Progress values are below candidate next-level cost from sheet; consistent with residual progress, not proof of exact threshold curve. Fixture creation continues, all seven L10 unchanged. No SQL/TS changes.


### Continuous cleansed Adaptation validation (2026-12-11 UTC)
Decoded 052755 -> 052919 exports, 84 seconds by filenames. All four active=false, current aspects zero, resistance_level sums unchanged R262/E248/T230/P223. AMasteryGain2 levels 82->100,64->82,42->60,33->51 (+18 each); ending residual progress respectively 2.821834061279361e31,4.057032065929853e30,4.069034509837819e28,2.2470171931559717e28. Using existing sheet C(L)=4.35e25*1.15^(L+1) for L>0, sum completed costs + ending progress - starting progress, divided by 84, yields individual effective rates 4.609230327328211e30,3.919231809801393e29,1.6480444055629797e28,4.8056804755070056e27. Dividing by 1.1925^(R-1) independently yields global 5.104923259e10,5.104805346e10,5.105027939e10,5.104965596e10; relative spread ~0.0044%. Strong current-game corroboration of existing T2 Mastery Gain cost curve, individual speed scaling, and residual progress semantics. Exact game elapsed time and matching global tooltip remain unverified; level-zero cost and other adaptation curves not tested here. No purchased top-level upgrades changed. Fixture progress 2.477661045794237e41 -> 2.47766356549695e41 (same target and cost), near stall while crew cleansed; causal contributions not isolated. No SQL/TS changes.


### Independent Adaptation Speed tooltip validation (2026-12-11 UTC)
Screenshot image(20261211-053156).webp shows Researcher `1.1925^(262-1) x5.09e10 = 4.60e30x`; Engineer 3.91e29, Technician 1.64e28, Phenomenologist 4.79e27. These agree with the preceding 052755->052919 save-derived effective rates within 0.5%; reconstructed global ~5.105e10 differs from displayed 5.09e10 by ~0.29%. This independently corroborates the existing spreadsheet individual speed and T2 Mastery Gain timing model. Rounded displays, non-simultaneous screenshot and filename-based elapsed time prevent exact equality claims. Screenshot Mastery Gain levels 107/89/67/58, +288 total since 052648 baseline. All four cleansed (Splice buttons). Global source completeness and other adaptation cost curves remain pending. No SQL/application changes.


### Resplice retention validation (2026-12-11 UTC)
Decoded 053600 (all cleansed), 053631 (all active), and subsequent Pasted text (2)(4).txt (all active). AMasteryGain2 levels R112/E94/T72/P63 -> R112/E95/T72/P63, then unchanged. Residual progress in both active saves exactly R2.7569340526342295e32/E6.913748825077371e30/T6.568392205172315e29/P2.4880306625687696e29. Resistance totals unchanged 262/248/230/223. Confirms level and surplus retention and no adaptation accumulation during observed active interval. Allocated upgrade level sums 0 each in first active save -> 72/69/60/60 in second. Current aspects D/first/second/third R148/363/309/45 ->214/387/330/66; E123/359/306/10 ->186/384/326/31; T110/350/297/0 ->155/374/318/0; P83/331/282/0 ->128/356/302/0. Second export lacks timestamp in filename; no recovery rate inferred. No SQL/application changes.


### Research-focus Adaptation timer investigation (2026-12-11 UTC)
Player reports suspicious remaining times. Screenshots 063416 and 063534 show paused adaptations at levels 112/95/72/63; current speeds 1.07e29/2.20e28/7.76e26/2.70e26 and displayed remaining seconds 358/1011/664/313. Existing T2 mastery cost and retained residual model predicts approximately 361/1013/666/314 seconds using rounded speeds. Timers respond inversely to speed. Researcher tooltip 1.1925^(269-1)*3.47e8 agrees with speed. Current global stat breakdown base 1, Alien Integration 11, Fixture4 13.79, Versatile Shard XIV 1.02585, Research 3, Phonoi 5, Rumina 4.5, three Corruption supports 125, seven achievements 1.07214, three Fleet 247.5; product 348402531.9076219, displayed 3.48e8. Earlier Adaptation-focused global 5.09e10 is ~147 times greater. Splicing Lab and Adaptation Engine not listed in current breakdown; loadout change is a candidate explanation, not verified. Actual current cleansed progression not tested; no formula change.


### Auto Cheapest selection timing (2026-12-11 UTC)
Player explicitly confirms that entering Cleanse with Auto Cheapest enabled does not immediately select the cheapest Adaptation. The currently selected Adaptation is completed first, including any retained progress toward its next level. Upon level completion, Auto Cheapest selects the next cheapest eligible Adaptation. Model initial selection independently from the auto_cheapest_adaptation flag and re-evaluate automatic selection at completion events, not upon entering Cleanse. The exact comparison criterion (full next-level cost versus remaining cost after residual progress), tie-breaking, and routing of excess progress when switching remain unverified. No SQL/application changes.


### Splicing Lab level and milestone tooltips (2026-12-12 local)
Player screenshots 003236–003514 show level 0→1 cost 200 (resource identity not confirmed), Mastery Gain x1.02 (+0.02 per level), and milestone previews: L20 Resistance Rate x2; L40 Discipline Mastery Gain x3; L60 Adaptation Speed x5; L80 Mastery Gain x2.5; L100 Mastery Gain x2.5; L120 Adaptation Speed x5; L140 Discipline Mastery Gain x3; L160 Resistance Rate x2. Candidate recurring multiplier 1+0.02L. Assuming multiplicative milestone stacking, at L160 general Mastery x26.25, discipline-specific x9, Adaptation x25, Resistance x4; combined Discipline x236.25 only if general applies multiplicatively to Discipline. These are projections, not live measurements. L160 is highest visible milestone, not proven maximum level. Cost scaling, resource identity, save mapping and persistence require confirmation. No SQL/application changes.


### Splicing Lab registry reconciliation (2026-12-12 local)
Supabase core_upgrade_cost_reference ID7 already defines base200 Penum Fragments (resource4), scale1.5, unlock155, milestones20–160, component TitanSpliceLab, prefix CoreTitanSpliceLab. Exact save key CoreTitanSpliceLab6 previously observed in sector155. Original workbook ReferenceData!AC22:AG30 read directly and all eight milestone effects match screenshots; Milestone Met column is player state and was not imported. Inserted one source core.titan_splicing_lab and nine effects into existing bonus registry and read back all nine. Recurring mastery is multiplicative 1+0.02*amount_purchased using existing one_plus_base_growth_times_level formula; eight milestones use fixed_multiplier_on_milestone. Installed utility and reached threshold conditions follow existing Synth Enhancer convention. Verified status refers to definitions, not runtime evaluator or live stacking of later milestones. No duplicate aggregate effect, cost changes, schema changes, or React/TS changes. Remaining: runtime resolver coverage and live later milestone stacking, actual level cap, activation/persistence tests. AppsScript not reopened for this targeted registry update.


### Infusion effect scaling (2026-12-12 local)
Player confirms all 12 Infusions use the same exponential Resistance Rate multiplier 1.025^L, scoped to the corresponding Crew member and specimen. Screenshot 005608 Researcher Verdanix level111 displays x15.5006, consistent with formula. Current balance5.51e56, next cost2.60e57 rounded; no cost scaling inferred from this single observation. Do not apply these as global Resistance Rate or combine different specimen rates. Existing spreadsheet ReferenceData!AC9:AG19 contains historical infusion reference examples. Static effect mapping and cost/save crosswalk should be reconciled with existing Supabase definitions before inserting anything. No SQL/application changes.


### Additional Base Production and Alignment tooltip evidence (2026-12-12 local)
Screenshots 005936–010027 reconfirm existing IDs29–32: S3XBaseSeven coefficient0.000025 per Xyloquant Total, observed per-point0.04585; S3XBaseSeven2 coefficient0.00005 per owning Corruption, observed0.04734 at C524; S4VAlignmentGain coefficient0.000025 per Verdanix Total, observed0.04522; S4VAlignmentGain2 coefficient0.00005 per owning Corruption, observed0.04625 at C512. All allocation0/50, current effect x1. Player explicitly confirms displayed per-point values include Alien Potency. Implied effective potency Technician1.806870229, Phenomenologist1.806640625 assuming existing formula and screenshot current corruption. Do not apply potency twice or overwrite static coefficient with observed per-point values. Prior definitions already documented; no SQL changes, current database rows not independently reread this pass. No app changes.


### Third-aspect Infusion initial costs (2026-12-12 local)
Screenshots 030023 and 030053 confirm Technician Xyloquant and Phenomenologist Verdanix Infusions at level0 each cost1e50 of their respective specimen, with current effect x1 and exponential resistance multiplier 1.025^L. Available balances5.39e45 and1.13e46 respectively. Cost scaling remains unknown from these screenshots alone; obtain consecutive costs or reconcile higher-level save evidence. Correct third-aspect identity for Technician is Xyloquant, not Zephyrion. No SQL/application changes.


### U169 to U170 adaptation run (2026-12-14 UTC)
Paired saves 011853 (embedded timestamp 1797211126.066) and 015917 (1797213550.412), 2424.346 seconds apart, v0.90.2.4 compat41. Player reports an adaptation run to break into 170. VeilController current_layer=3 unchanged; highest_sector [173,171,171,169] -> [173,171,171,170]; highest_sector_this_reinforce [169,169,169,169] -> [170,170,170,170]; all four cleared lists add onehundred_sixtynine; umbra_sector_number remains171. BattleArea distance139870.553862502 ->140131.088278906, sector170, bounds140000–142000. No evidence of sector170 clear. Slot6 CoreTitanSynthEnhancer6 L38 replaced by CoreTitanSpliceLab6 L72 with nodes TitanSpliceLab11/21/31; PartsRefiner inactive, AdaptationEngine T2L10 active; MasteryImbuer T1L10 and SynthSpeeder T2L10 remain active. Tier2 adaptation levels in splice_first/second/third/fourth order:

| Record | First | Second | Third | Fourth |
|---|---|---|---|---|
| AAcclimationRate2 | 72→85 | 67→81 | 60→75 | 55→69 |
| AAlienpotency2 | 9→10 | 8→10 | 7→9 | 7→8 |
| ACombatSupport2 | 38→45 | 35→43 | 32→39 | 29→36 |
| ACorruptionCap2 | 61→72 | 57→69 | 51→63 | 47→58 |
| AMasteryGain2 | 305→361 | 285→343 | 258→317 | 236→292 |
| Specialist (S1AAFResearch2/S2ASynth2/S3AOverdrive2/S4AWarpChargeSpeed2) | 28→34 | 27→32 | 24→30 | 22→27 |

Total +388 levels across these records, including +29 Combat Support and +229 Mastery Gain. Multiple simultaneous changes; not an isolated adaptation-rate or combat multiplier test. Synth goal SuperMaterialT19 remains in all four slots, actual selections all GravityPlateT19; Super Material XP remains6/100, Gravity Plate L45 XP613→L46 XP278, Veil Refractor L46 XP1058→1124. Mixed-focus interval not suitable for timing a dedicated Synth run. No SQL or application changes.


### Mixed progression checkpoint 015917 → 025400 (2026-12-14 UTC)
Paired saves v0.90.2.4 compat41 timestamps1797213550.412→1797216823.285 (3272.873s). Player reports adaptations, AF research and fixtures run completed. U170 distance140131.0883→141338.8806, no U170 clear; recorded colossal mastery/sec1.046695266e25→2.669072928e25, alignment each side5.390650577e25→8.467979507e25. All adaptation_upgrades amount_have unchanged across all four crew in this interval; do not count earlier +388 again. Discipline highest levels first/second/third/fourth312→356,310→357,293→349,297→341; SpliceDisciplineMasteryTitan136→142. Slot6 Splicing Lab L72 replaced; end save slot5 Splicing Lab L60 and slot6 Synth Enhancer L40. Multiple changes, no isolated rate inference.


### Corruption cap target planning (2026-12-14)
Player supplied a community spreadsheet screenshot targeting 2880 collective corruption for final permanent upgrade; authorship not specified. Its displayed global multiplier3.27 is consistent with earlier recorded raw stat (1+1.45)*1.025*1.05101*1.1*1.025*1.1=3.2734524267156253. With base5, Tiberinus+10 and retained T1 Corruption Tolerance105, interpreting listed adaptation levels as T2 gives C=floor((120+L2)*M). All 24 cell values and six totals reproduce exactly: L2 vectors [102,98,93,88] + common increment0–5 produce sums2816,2829,2843,2856,2868,2882. This verifies spreadsheet arithmetic, not independent confirmation of actual game's cap rounding. At fixed old factors, increasing global resource-funded cap level29→30 (candidate +.05 flat/level) instead gives total2874 at initial vector; two additional T2 levels can bridge remaining6 (e.g. one each Researcher and Engineer: +3,+3). Level31 alone projects2931. Compare resource opportunity cost versus adaptation time; no claim which is faster without rates/costs. Wiki Crew confirms point per20 collective actual corruption. Paired 145245 export (3258 records, v0.90.2.4 compat41, timestamp1797259954.871): highest_corruption_cutoff2744, CorruptionPoint1, Corruption13Resistance unpurchased, other three C13 purchased. Remaining upgrade costs8, so seven extra points and target20*(floor(2744/20)+7)=2880, assuming cutoff is highest awarded total and points rule applies. Current save T1 cap105 each, T2 R/E/T/P72/69/63/58, global SpliceCorruptionCap L26 (not spreadsheet assumed29). Current net corruption calculated from aspect level minus resistance_level (clamped at zero for each aspect) less discipline: 589/579/561/546, total2275. Old non-cap factors predict M3.073036972, hypothetical cap590/580/562/547 total2279; actual net values each one lower, which may reflect incomplete cap filling or changed factors, not proof of cap offset. Do not treat spreadsheet as actual current player levels. Current sector171 distance143321.5468, S9 three iterations completed, seven T20 recipes unlocked. Add goal planner supporting separate cap and actual corruption, historical cutoff, point balance, per-member tolerance, global cap purchase scenarios and costs/time; no SQL or app changes.

## Integrated Crew presentation (2026-12-14)
The Crew spreadsheet tab (USI - Titan Calulator, gid 2032637227, rows 7–43) and player-supplied game UI establish the four-member arrangement, inline automation focus/priority, Aspect targets, paired rank allocations and per-member Adaptation levels. The web presentation retains these relationships in responsive dark-slate cards, with the five specimen colours plus neutral Discipline. Rank bars represent progress between triangular rank thresholds, not fractional mastery XP. Upgrade names, caps and corruption classification are read from public crew_alien_aspect_upgrade_reference (32 rows); saved keys remain visible if reference loading fails. Member-level details now optionally retain automation_mode, automation_aspect_priority, auto_reapply_upgrades, auto_purchase_infusion, auto_cheapest_adaptation, highest_corruption, aspects_order and both adaptation tiers (amount_have, active, exact progress). The selected Adaptation is not necessarily running while Spliced. Existing JSON persistence requires no schema change. Older snapshots remain valid; matching legacy archives may enrich them, otherwise explicitly restore the relevant archive to capture expanded fields. Display remains read-only; actual available rank points (including starting bonuses), current corruption/cap, potential corruption, mastery/resistance ETA, adaptation speed, bonus calculations and simulation controls remain follow-up work. Highest corruption is historical, not the cap. No spreadsheet formula errors were imported as values or game rules. No changes to Humanity/Corruption purchase panels.

## Compact Crew rows and Tier 2 Adaptation projections (2026-12-14)
Discipline shows level only; alien aspects use compact Level/Rank/Res./Inf. metrics and rank progress left, stacked paired upgrades right (stack on small screens). Tier 1 remains stored but hidden from the Adaptations table. New columns show short bonus name, Tier 2 effect contribution and time to next level. Public read-only crew_adaptation_reference contains nine Tier 2 rows from ReferenceData!V35:Y43, with independently tracked bonus/cost verification and source notes. T2 base corruption cap +L and potency 1+.01L have supporting evidence; other bonus amounts use provisional workbook linear coefficients, explicitly marked ~. The wiki lists different cost scales for tolerance and potency without distinguishing tiers, so do not substitute those for the Tier 2 workbook costs. Timers are conditional estimates using C(0)=base; C(L>0)=base*scale^(L+1); remaining=max(0,C-progress); speed=entered global Adaptation Speed*entered coefficient^max(0,sum alien resistance levels-1). Mastery cost above zero and positive-resistance member speed corroborated by prior live measurements; other curves and zero-resistance boundary provisional. The resistance coefficient defaults to the previously observed 1.1925 and is editable; global speed starts blank and is not persisted. Timers represent training duration if selected and cleansed, not a live countdown. No automatic global stat resolver yet. No player data changes; four unit tests added. Reference SQL recorded in docs/Code Design/crew-adaptation-reference.sql. Existing RLS read access verified, authenticated UPDATE denied.


### Collapsible Adaptation summary
Each member's Tier 2 Adaptations section defaults collapsed, with the stored Auto cheapest flag, projected individual training speed, and paused/cleansed state visible in the header. Both speed and next-level ETA use the same Decimal projection helper and current shared global-speed and resistance-coefficient inputs; missing/invalid inputs remain unknown. This is potential training speed, not live progress while Spliced. Bonus-name column removed; underlying reference labels retained in effect tooltips. Follow-up: a compact Crew loadout strip sourced from shared workspace equipment state, covering relevant equipped shards (Mastery, Corruption, Versatile, and other verified Crew-affecting shards), Synth modules (Adaptation Engine, Mastery Imbuer and other verified Crew-affecting modules), and the Splicing Lab utility. Distinguish equipped from owned, effect-active from equipped, and unknown from unequipped. Use bonus registry and actual equipment/slot state rather than independent toggles; update indicators when simulated equipment changes. Automatic speed resolution remains dependent on full loadout and bonus-source import coverage.
