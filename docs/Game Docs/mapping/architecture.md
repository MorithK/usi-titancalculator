# Shared Stats and Bonus Source Model

**State:** Initial canonical Supabase reference schema created and seeded (2026-12-06); subsequent sources/formulas and evaluator remain in progress. **Reviewed:** 2026-12-06.

## Fundamental distinctions

An in-game **stat** is a calculated output (for example Synth Speed). A **source** is a progression, upgrade or active configuration that produces a bonus (for example a Crew upgrade). An **effect** connects a source to one stat with a particular operation, formula and activation condition. Sources and outputs have a **many-to-many** relationship.

The game snapshot is **evidence**, not a static bonus definition. Do not store its displayed x590.67 or 1.13e162 as reusable reference coefficients.

| Independent classification | Example values |
| --- | --- |
| Era | pre-Titan, Titan-era, unknown; backed by version evidence |
| Source state ownership | game definition, player import, simulated change, derived effective stat |
| Simulator behavior | fixed in a simulation, imported/recomputed, mutable by current calculator, conditional |
| Operation | flat_add, additive_multiplier, multiply, special verified rule |
| Verification | unmapped, identified, candidate, verified, conflicted |
| System responsibility | producer domain, target stat owner, one or more calculator consumers |

**Correction: mandatory Titan Task List completion makes specified pre-Titan progression static at Titan entry.** Treat its completed levels/unlocks as fixed reference baseline, not sources that need growth tracking in Titan calculators. The gate alone does **not** prove that every pre-existing system or every subsequently added upgrade is capped, nor that owned Shards are currently equipped. Post-Titan extensions and active configuration remain separate player state.

### Mandatory Titan entry completion (player-confirmed, 2026-12-06)

| Source system | Required gate completion |
|---|---|
| Synth | Infinite all regular Synth materials through Tier 17 (T17), all Tier 1 (T1) Alien Synth materials, and complete Fixtures Rows 1–3 |
| Reactor | Reach Baseline Loop 12 |
| Research | Max all Research to 1.00e99 and all Specimen Research |
| Warp | Purchase all Warp upgrades through Rumina |
| V Device / Shards | Unlock all Key Shards |
| Fleet | Clear all galaxies and purchase all artifact upgrades through Galaxy 10 |
| Combat | Beat Sector 149 |

These requirements define the **fixed Titan-entry completion baseline** for the specified content, not every unlock/level introduced later in a system. Do not model growth past those pre-Titan caps unless a Titan-era extension specifically exists. A permanent unlocked Shard and its currently equipped/active state are different dimensions.

## Proposed Supabase lookup tables

| Reference table | Responsibilities / fields |
| --- | --- |
| `game_system_reference` | `id, code, name, era_class, verification_status`; producer and owning systems |
| `game_stat_reference` | `id, code, display_name, owner_system_id, base_value, base_formula_key, aggregation_profile_id, status`; one stat per raw file |
| `game_bonus_source_reference` | `id, code, producer_system_id, label, kind, game_save_key, era_class, activation_rule_key, verification_status`; unique source definitions |
| `game_bonus_effect_reference` | `id, source_id, stat_id, operation, stage_order, formula_key, formula_parameters_jsonb, conditional_rule_key, validation_status`; source–stat join |
| `game_bonus_source_alias_reference` | `source_id, exact_game_label, game_version, group_count` for original labels, aliases and grouped Nx prefixes |
| `game_stat_aggregation_reference` | `id, profile_code, stage_definition_jsonb, verification_status`; per-stat operation sequence |
| `game_bonus_evidence_reference` | `effect_id, source_doc_path, save_snapshot_ref, game_version, observed_value_text, notes, confidence`; provenance |
| `game_stat_test_snapshot_reference` | `stat_id, game_version, save_reference, captured_at, observed_total_text, source_breakdown_jsonb`; regression examples |

Use suitable `numeric` precision/scale or exact-decimal text where necessary. Large exponent displays and number rounding need tests. A missing base is `NULL/unknown`, never 0. Version applicability can be added to effects and formulas as rules change.

**Existing Supabase:** `crew_alien_aspect_upgrade_reference`, `warp_nodes`, `crew_upgrade_cost_reference`, `core_upgrade_cost_reference`, `titan_slot_reference`, `player_crew_upgrades`, `player_warp_nodes`, etc. Link new effects to their owning definitions and player records without copying levels and costs into another mutable structure.

## Shards / Void Device ownership and cross-calculator display

**Void Device (Shards) is an independent calculator domain, not part of Warp.** Canonical Shard reference definitions and player-specific unlock, configuration, linked/equipped and active state belong to the shared Shard domain/PlayerWorkspace. Shard-to-stat effects link through `game_bonus_effect_reference` with explicit activation conditions. Synth must display shard data/effects relevant to Synth, Crew those relevant to Crew, and similarly for any other consumer. These are shared projections, not separate persisted shard records or duplicate business logic.

Analogous precedent: Crew Infusions are managed/displayed in Core in relation to Specimens and consumed by Crew. The site of progression/configuration and the calculators that show its effects are separate decisions. Support an explicit `game_calculator_stat_reference` or equivalent consumption mapping if a target stat is needed on multiple pages; do not infer UI ownership only from bonus folder names.

## Runtime calculation

```text
Game save / lossless import
        ↓
PlayerWorkspace imported baseline
        ↓
Selectors: levels, research, shards, crew, equipment, region, status
        ↓
Source-specific effect functions with verified static parameters
        ↓
Activation and conditional checks
        ↓
Stat aggregation stages (different profiles per stat)
        ↓
Effective stat + contributed sources + unresolved-source diagnostics
        ↓
Core / Synth / Warp / Shards / Crew / Research / Compute / Reactor consumers
```

Guest/authenticated behavior is identical except cloud storage; simulation actions update the workspace scenario, never the baseline. Never merge different systems' advancement logic into one target-stat calculator.

## Aggregation examples and exceptions

- Synth Speed is observed as `(base + flat sum) × product(active multipliers)`.
- Warp Core Charge Speed also has an **additive multiplier** stage. Its exact math is *not yet independently verified*; preserve stages and avoid assuming simple multiplication.
- Active Module Slots includes negative flat contributions. Some multipliers may be below 1.
- `2x` and `9x` source labels can be aggregate game display categories, not unique upgrade records.
- Conditioned shard bonuses depend on **equipped** state, not ownership alone.
- An incomplete formula/source set must result in a **partial** stat, not a falsely exact total.

## Proposed rollout

1. Review all generated stat mapping pages against raw files for parsing exceptions and ambiguous names.
2. Establish canonical stat IDs and deduplicated source IDs across all bonus category files, then stable source-to-stat effect records.
3. For each source, identify Task-List-completed pre-Titan baseline vs Titan-era extensions, progression table/save path and player-specific conditional activation.
4. Populate static Supabase references, preserving evidence and version ranges. Do not create duplicate sources per output stat.
5. Verify the Synth Speed vertical slice, then Warp charge/discharge, Battle/Core, Reactor, Crew and other systems.
6. Add exact decimal regression tests against matched saves with source-level and final-stat evidence.

**No SQL executed in this task.**


## Titan-entry Synth completion terminology (2026-12-06)

**Player-confirmed Titan Task List prerequisite:** Complete regular Synth materials **through Tier 17 (T17)** to Infinite, **all Tier 1 (T1) Alien Synth materials**, and **Fixtures Rows 1–3**. Regular Synth materials are organized in **tiers**; Fixtures are organized in **rows**. Do not say “Fixtures through T17”, and do not imply Tier 2 Alien Synth is a prerequisite.

**Wiki cross-check:** [Synth](https://spaceidle.game-vault.net/wiki/Synth) separates regular recipes from Alien Synth recipes and identifies Fixture Rows 1–3 separately from Row 4. The wiki says Fixture Row 4 unlocks at sector 150 upon completing the second task list, consistent with Rows 1–3 being the relevant pre-Titan set. The exact Task List requirements above were supplied by the player, not independently transcribed from a Task List page.

## Dissonance as a Shard-owned conditional progression (2026-12-06)

User screenshots and confirmation establish that **Dissonance belongs to the Shards/V-Device domain** and progresses when the Shard is equipped during **Colossal kills** in its required Veil region, at or above the Shard's drop sector (corrected by in-game Help). Corruption Shard XIV has Antumbra Dissonance (complete 1000/1000), adding **Resistance Rate ×1.5** on top of the Shard's Red Resistance Rate ×31.5. Thus the tooltip groups **two same-Shard effects** as `2x Shard: Corruption Shard XIV ×47.25`. Mastery Shard XV has Penumbra Dissonance (811.29/2000), applying Global Mastery Gain ×3.2169 (rounded to ×3.22), with distinct linked ×60 bonuses for five specimen-specific Mastery Gain stats. One Shard identity must own separate color/link and Dissonance effect records; progress conditions are **not** the same as effect activation conditions. See [V-Device documented evidence](../systems/void-device.md).

## Shard board network topology and White-slot bypass (2026-12-06)

The player confirms the board has **five ordinary colored nodes (Red, Orange, Pink, Blue, Green)** and a **sixth special White slot**. Up to **six of ten possible undirected color-to-color edges** may be active. A Shard's color-linked bonuses are conditional on the actual occupied node and active links; for example Synth Shard XIV in Blue lacks its Pink Link Fixture Creation Speed ×144 when `Pink_BlueLink:false`, while its Red Synth Speed ×1.60e4 is available with `Red_BlueLink:true`. The **White slot grants all the equipped Shard's bonuses**, independent of the normal link selection, explaining five ×60 specimen Mastery Gain bonuses from Mastery Shard XV placed there. Shard Antumbra/Penumbra Dissonance is another, separately tracked progression effect, not a link edge.

A community helper export can be decoded as gzip+length-prefixed JSON and contains placements (`ShardSlot*`), link booleans (`Red_BlueLink`, etc.), and `Perma*` assignments. Treat **layout export records as importable evidence**, not as the player's authoritative game-save format. Source state should be normalized into a **one-to-one slot occupancy** model and a **board-edge active selection** model (≤6 active); Shard identity/effects and Dissonance remain independent. See [V-Device layout mapping](../systems/void-device.md).


### Game save confirms live V-Device storage (2026-12-06)

Actual v0.90.2.3 game save record `VoidDeviceArea` contains `harmony_data` (live equipped Shards and their resonance/Dissonance), `link_data_load` (edge booleans without `Link` suffix), `inventory_data`, `locked_data_load`, `completed_dissonance` and `completed_dissonance_all_time`. Separate `btnLoadout1`–`btnLoadout12` records contain optional saved `loadout_void` templates with `*Link` suffixes. **Even the selected template `is_equipped:true` can differ in Shard tiers from live installed Shards.** The helper screenshot shows Mastery XV in White but live save has Mastery XV in Orange and Versatile XIV in White; edge topology agrees. Only live `VoidDeviceArea` should drive current bonus calculations. White-slot bonus access is a special rule. `ShardSlotPurple` exists but is currently null, locked and visibility-locked, so treat the layout as extensible rather than hardcoding exactly six possible slots. See [actual save mapping](../systems/void-device.md).


## White-slot progression tradeoff and loadout scope (2026-12-06)

White is both an **all-color-effect bypass** and a **Dissonance gain booster for the occupying Shard** (user-confirmed; later Mastery XV tooltip explicitly says **×2.0 Dissonance gain**). When a player moves a Shard from White to a colored node, its Dissonance gain rate can change even if its stat effects remain obtainable through the same active links. Mastery XV ↔ Versatile XIV movement between Orange and White is an intentional layout/progression choice, not evidence of save corruption.

**Implementation scope decision:** Initial Shards calculator models the **current live board**, links, derived effects, resonance and Dissonance, with White's extra Dissonance gain effect as a separate mechanic. Saved loadouts (`btnLoadout*`) are **out of scope for initial UI and simulation**; preserve the architectural option without implementing template switching/updating. Game templates normally change on **manual Save**; optional **Auto Update** can change them automatically if enabled, but this player leaves it disabled. Treat `is_equipped` as template selection only, never as proof of matching live contents.


## Void Device Help mechanics and global activation gate (2026-12-06)

Direct in-game Help screenshot confirms that **ordinary Void Shards**, **Key Shards**, **permanent Key slots**, and the **universal White slot** are different concepts. Ordinary Shards obtain slot-native bonuses, linked-slot bonuses and some link-specific bonuses, scaled by Resonance. White accepts any ordinary Shard, has no ordinary connections, activates **all** its effects including link-only effects, and accelerates Dissonance gain (**×2.0 shown by the live Mastery XV tooltip**). Permanent **Key slots** instead each accept one specific Shard and activate its full effect set, after consuming a Resonance-maxed Key Shard, waiting for Key charging, and completing a Prestige Reset.

**Historical pre-Titan exception, not a Titan-calculator requirement:** The Help page states that Key Shard charging temporarily disables all Shard effects and drops. The player confirms **Key Shards are pre-Titan-era progression**, fully outside the calculator's intended progression scope. **Do not build a dynamic Key-charging disable gate for the Titan calculator.** Assume that stage is complete by Titan entry; account for permanently earned Key-slot effects as baseline where they contribute to modeled stats.

**Dissonance is an event-dependent progression:** Shard equipped + enemy **Colossal destroyed** + correct Antumbra/Penumbra Veil region + current sector >= Shard drop sector. Gain increases at higher sectors. White adds a gain-rate modifier. Distinguish *progression eligibility and gain rate* from *already-earned effect activation*. Exact smooth-distance sector formula remains unknown; **White multiplier ×2.0** is now directly shown in a Mastery XV tooltip. Do not infer passive Dissonance growth from Shard leveling.

**Scope boundary:** Titan calculator models ordinary Shard layout/link/effect activation and relevant Dissonance progression. Key Shard consumption, charging, global suppression, Prestige Reset and permanent Key-slot unlocking are pre-Titan history **not to be simulated**. Distinguish already-unlocked permanent Key-slot effects from the ordinary White slot in static baseline references. Keep saved-loadout switching deferred as agreed.


### Quantified Dissonance progress evidence (2026-12-07)

At sector **170 Penumbra**, Mastery XV in White shows Dissonance 813.17/2000, **0.03635 per second** (UI ETA 9:04:09), White bonus **×2.0**, higher-sector factor **×1.4 per sector above 170**, and explicit **smooth interpolation based on distance**. Dissonance stat effect is **Global Mastery Gain ×3.2198** at this progression value. The displayed ETA is consistent with (2000 − 813.17)/0.03635 ≈9:04:10 (rounding). The actual source-rate equation and continuous distance scaling are not yet established; the UI rate must not be conflated with the Help page's Colossal-kill eligibility rule without testing. See [V-Device evidence](../systems/void-device.md).


### Dissonance cross-snapshot formula candidates (2026-12-07)

Two Mastery XV / White slot / Penumbra sector 170 observations at distances **140612.79** and **140905.27** show displayed rate **0.03635 → 0.03816/sec**, current Dissonance **813.17 → 831.29**, and Mastery factor **×3.2198 → ×3.2469**. Current game save confirms **`BattleArea.distance:140905.267634824`**, sector start **140000**, sector end **142000** (2000-unit span), and later persisted `VoidDeviceArea.harmony_data.ShardSlotWhite.penumbra_dissonance:833.582233550078`. Do not mistake the later save value for the simultaneous screenshot value.

**Candidate rate interpolation:** `rate2 = rate1 * pow(1.4, (distance2 - distance1) / 2000)` predicts **0.03818336/sec** versus displayed **0.03816/sec** (~0.06% difference). Strong candidate, **not yet verified formula**.

**Candidate Mastery Shard XV earned bonus:** `effect = 2 + 0.0015 * penumbra_dissonance` matches both tooltip values to displayed precision and the older 811.29 → ×3.2169 observation. Predicts ×5 at 2000 but maximum not directly measured. This bonus is distinct from the five ×60 specimen link effects; do not automatically apply the inferred equation to specimen stats. These are formula *hypotheses/evidence* and must remain marked unverified in canonical lookup definitions until independently validated. Full analysis in [V-Device docs](../systems/void-device.md).


**Correction to rate interpolation confidence (2026-12-06):** Player confirms **no other Dissonance-related bonuses** between the two sector-170 Penumbra observations. Therefore the 0.03635→0.03816/sec change is attributable to sector-distance progression for modeling purposes. The exponential candidate `1.4^(292.48/2000)` yields 0.03818336/sec, differing by about 0.00002336/sec from the new display; this exceeds plausible five-decimal display rounding alone. Mark the exact smooth distance gain formula **unverified**; do not postulate unseen bonus changes to explain the residual. The Mastery earned-effect candidate `2 + 0.0015*D` remains a separate, strong fit.


### Third V-Device regression sample (2026-12-07)

New full save confirms `BattleArea.distance=141061.321972325` within sector 170 (140000–142000) and `VoidDeviceArea.harmony_data.ShardSlotWhite` contains Mastery XV with Penumbra Dissonance `1219.17502944606`. Tooltip shows **0.03920/s**, **×3.8288 Mastery Gain**, ETA 5:32:00. This extends prior distance/rate data (140612.79/0.03635; 140905.27/0.03816). Exponential per-sector model `0.03635*1.4^((distance-140612.79)/2000)` predicts third **0.03919908/s**, matching screen display; still misses middle by ~0.00002336/s, so formula remains a strong **candidate, not fully verified**. Earned Mastery formula `2 + 0.0015 * D` predicts **×3.82876254**, matching newest displayed ×3.8288. The game snapshot provides an exact save-state regression case for Dissonance progression; do not treat tooltip-rounded values as precise stored values. Detailed evidence in [V-Device docs](../systems/void-device.md).


## Implemented shared Supabase reference schema (2026-12-06)

**Database:** USITitanCalculator `ryfxsjqoqcpoecjpyejb`; migration `create_shared_game_stat_bonus_reference` successfully applied. Seven new tables were created and checked:

| Table | Implemented key / design |
|---|---|
| `game_system_reference` | `system_code` natural key; name, era classification |
| `game_stat_aggregation_reference` | `profile_code`, JSON array of stages, verification status |
| `game_stat_reference` | `stat_code` from source category/path; owning system, raw source path, base text/formula, status |
| `game_bonus_source_reference` | `source_code` canonical ID, producer, kind, optional save key or reference table/key, era/state/activation/status |
| `game_bonus_effect_reference` | `effect_code`, source FK, stat FK, operation, optional formula/parameters/condition, status |
| `game_bonus_source_alias_reference` | UI display label, optional game version/group count, source FK |
| `game_bonus_evidence_reference` | optional source/stat/effect FK, provenance, observed value, game version and confidence |

**Verified row counts at initialization:** **13** systems, **116** stat IDs, **2** aggregation profiles, **4** canonical Compute Growth sources, **4** related stat effects, **4** alias rows, and **0** evidence rows (to be filled after alignment). All seven tables have **RLS enabled**. `anon` and `authenticated` have **SELECT only**, with no INSERT permissions; shared static definitions are server-managed. Existing `warp_nodes`, Crew, Core, player state and other tables were untouched.

**Four seeded source identities:** `compute.strata_growth.synth_speed`, `compute.strata_growth.warp_discharge_speed`, `compute.strata_growth.mastery_gain`, `compute.strata_growth.overdrive_charge_speed`. The last is mapped to known save key `SGOverdrive`. The other three deliberately have unknown save keys. All four target-specific effects have `operation='multiply'`, but `formula_key=NULL` pending verification. All four have the same original alias `Compute Strata: Growth Upgrades`, **not** the same source identity.

**Initial Synth Speed aggregation profile:** `flat_then_product`, with candidate stage order `base → flat_add → multiply`, base `1`. The alternative `flat_additive_then_product` profile is defined as a candidate but is not applied to all stats by default. Do not silently treat unresolved effects as ×1 or zero or claim the current total is reproducible.

**Latest registry refresh:** Compared current Git blob SHAs and reparsed **20** updated Crew/Research source files, preserving **96** unchanged file observations. New audit is **116** stat files, **805** modifier observations, **531** exact UI labels (**125** recurring across multiple stats). Only `Battle/titan-armor-damage.md` and `Battle/titan-shield-damage.md` have no parsed modifiers, as the player confirmed. See [latest registry audit](./source-registry/latest-refresh.md) and [machine-readable observations](./source-registry/exact-label-candidates.json). **Do not bulk-create 531 game bonus sources**: labels and their historical values are not canonical identities or formulas.

**Remaining:** Align stable save keys and domain references, populate source-to-stat effects with verified formulas and activation conditions, create evidence/regression examples, implement evaluator manually in TypeScript, then integrate into shared guest/auth PlayerWorkspace. No application TypeScript/React files were modified as part of this schema work.


### Synth Speed source-key reconciliation and staged seeding (2026-12-06)

[Full 65-source crosswalk](./synth/synth-speed-save-crosswalk.md) reconciles current Synth Speed UI breakdown labels with later v0.90.2.3 save fields and live reference tables. Of **65 displayed contributors**, **29** have direct semantic save-field identities, **12** represent grouped multi-record/effect aliases, **11** are candidate mappings and **13** unresolved. Added **24 individually grounded source identities** to Supabase; updated the prior Compute Synth Growth source to `TitanComputeController.strata_growths.SGSynthSpeed`. Database verification: **28 sources**, **30 effects**, **27 effects targeting Synth Speed**, **all formulas NULL**. The Shard XIV and Core Synth Enhancer each have distinct effects with a common owning source, preventing accidental double-counting or impossible one-label-per-source mapping. Existing domain reference rows and player state were not modified. The latest game export and raw stat screenshot are from different times; do not compare their displayed bonus values directly.


## Confirmed active-versus-permanent bonus boundary (2026-12-07)

Player confirms **all already-earned Compute Strata Growth bonuses are always on**, even when a Growth's `active:false` flag indicates a *different track* is currently selected to gain more Growth. Growth has a **separate capped earned effect**: at eight completed Strata levels, **Synth Speed Growth cap ×20.2**. Do not interpret `SGSynthSpeed.active` as the contribution's enabled/disabled state.

**Only five named categories have current-state on/off or configuration gates:** **Shard bonuses**, **Crew skill/upgrade bonuses**, **Synth Modules**, **Reactor bonuses from the current incomplete loop**, and **Titan Core utilities**. Other already-earned bonuses are permanent background contributions. Distinguish these from progression requirements and unlocks; not every arbitrary save `active` flag is a stat activation gate.

**Core Synth Enhancer details** now confirmed: +0.04 regular Synth Speed per purchased level; milestones L20 Synth ×2, L40 choice **Synth ×2 OR Fixture Creation ×1.5**, L60 Synth ×2, L80 Alien Synth Speed ×1.25, L100 Synth ×2. The owning `core_upgrade_cost_reference` row remains ID 8; six individually targeted milestone-effect definitions were added to Supabase. The previous grouped Core multiplier row is retained only as **display aggregation/provenance** and must be excluded from calculation to prevent double-counting.

**Synth Speeder** is an on/off Synth Module: T2 L10/10 (T19 materials) ×9, T3 L1/10 (T20 materials) ×10.8; those are observed/confirmed states, **not** a fully identified level-by-tier formula. Supabase condition keys are metadata awaiting a user-authored TypeScript evaluator. [Full evidence](./synth/synth-speed-formula-evidence.md).


### Core milestone choice: actual saved node identity (2026-12-07)

A controlled player-labelled save identifies `CoreTitanSynthEnhancer5.selected_nodes["40.0"] = "TitanSynthEnhancerMile22"` as the **Fixture Creation Speed ×1.5** option; earlier `TitanSynthEnhancerMile21` selects **regular Synth Speed ×2**. The two exclusive `game_bonus_effect_reference` rows now carry these exact `selected_node_id` metadata values. Resolve selected nodes **only once per Core utility** from imported/simulated core component state, then gate each effect on both *currently installed* and *selected token*. Do not treat a stored upgrade or saved loadout by itself as current installation. Keep any grouped tooltip ×4 as display-only to avoid double count.


### Synth Speed Warp node normalization (2026-12-07)

Ullr and Verminus each have **two distinct Synth Speed Warp nodes** with `warp_nodes.bonus_per_level=0.2` and `max_level=10`: `UllrSynthSpeed`, `UllrSynth2`, `VerminusSynthSpeed`, `VerminusSynthSpeed2`. Each contributes `multiply(1+0.2*purchased_level)`, sourced from the user-maintained Warp node reference and current simulated/imported player node levels. At both Ullr L10, total is ×9; this exactly matches the grouped historical Synth Speed tooltip. Do not create a fifth '2x Ullr ×9' effect or apply Verminus to a historical save without its purchase levels. Exact source identities and formulas now represented in `game_bonus_source_reference`/`game_bonus_effect_reference`; no React/TS code was modified.


## Resource-funded system upgrades versus Crew point purchases (2026-12-09)

Player requests repurposing `crew_upgrade_cost_reference` for Humanity and Corruption point upgrades. Live audit finds six existing resource-funded repeatable purchases: Crew Discipline Mastery/Corruption Cap, Compute Throughput/Strata Expertise/Growth Multiplier, Reactor Overdrive Speed. Only `StrataGrowthMultiplier` matches a registered bonus source by exact save key; registry effect parameters describe stat effects, not purchase costs. Preserve all existing cost rows and player levels. Proposed destination names `system_upgrade_cost_reference` and `player_system_upgrades`; retain existing IDs during migration. After coordinated migration, use `crew_upgrade_cost_reference` and `player_crew_upgrades` for Humanity/Corruption point purchases, separate from `crew_alien_aspect_upgrade_reference` rank allocations. Point purchase definitions should have explicit track, row, game save key, point cost, max purchases and prerequisite/unlock metadata; do not assume missing costs or prerequisites. Link bonus sources to owning definitions and keep effect formulas in game_bonus_effect_reference. No matching Humanity/Corruption source keys or codes found in current source registry search. Existing player_crew_upgrades FK references old cost table; GitHub consumers include importDefinitions.ts, CrewUpgradesPanel.tsx, workspacePurchasePreview.ts, loadCloudPlayerSnapshot.ts. Audit database RPCs and policies as well as code before cutover; preserve guest/auth parity, imported levels and purchase behavior. Proposed names and coordinated migration approach are architectural recommendations, not executed changes. User applies React/TypeScript changes manually. Do not replace existing live table contents before migration.


### Implemented database cutover (2026-12-09)

Supabase transaction renamed original cost/player tables to `system_upgrade_cost_reference` / `player_system_upgrades`, columns `crew_upgrade_id` -> `system_upgrade_id`, `crew_upgrade_name` -> `system_upgrade_name` (reference only). Renamed existing constraints, policies and timestamp trigger. Before/after normalized row checksums both match; six reference and six player rows preserved. Recreated empty `crew_upgrade_cost_reference` / `player_crew_upgrades` for Humanity/Corruption point purchases, with RLS and read grants; client writes intentionally disabled pending point purchase/import validation. Unknown point costs and max purchases may be NULL; never interpret NULL as free/unlimited. Updated existing four SQL function bodies to target system tables and IDs: apply_upgrade_purchases, import_player_snapshot five-argument overload, save_player_crew_upgrade_with_revision, stamp_player_upgrade_last_update. All remain invoker. Legacy RPC names, `p_crew_upgrades`, `p_crew_upgrade_id`, JSON `crewUpgradeId`, response `crew_upgrades_imported`, and purchase type `crew` are intentionally unchanged in this transition. Point purchases must not use those legacy RPCs. No React/TypeScript files modified; frontend requires manual changes before use.

#### Frontend migration checklist

Within existing resource-funded upgrade code, replace table strings `crew_upgrade_cost_reference` -> `system_upgrade_cost_reference`, `player_crew_upgrades` -> `player_system_upgrades`; replace exact snake_case record fields `crew_upgrade_id` -> `system_upgrade_id`, `crew_upgrade_name` -> `system_upgrade_name`. Do NOT rename legacy RPC parameters or camelCase DTO fields yet. Search results identify src/lib/saveImport/importDefinitions.ts, extractors/crewUpgrades.ts, buildImportChanges.ts; src/lib/workspace/loadCloudPlayerSnapshot.ts, core/cloudCrewAdapter.ts, core/crewAffordability.ts, core/workspacePurchasePreview.ts; src/components/core/CrewUpgradesPanel.tsx, WorkspaceCrewPanel.tsx; test fixtures cloudCrewAdapter.test.ts, workspaceCrewPurchase.test.ts, cloudSnapshotAdapter.test.ts, crewAffordability.test.ts, workspacePurchaseLedger.test.ts. Preserve existing resource costs, exact decimal handling, guest/auth logic and purchase ID mapping. Add comments distinguishing resource-funded system upgrades from permanent point purchases and documenting temporary RPC compatibility. Run npx tsc --noEmit, npx vitest run, authenticated/guest import/purchase/save/reload regression. Do not seed unverified point costs. DB structural checks passed; full app/RPC end-to-end tests remain pending.


#### Frontend cutover completed (2026-12-09)

With player permission for this cross-system refactor, migrated all 14 identified React/TypeScript/test files to the renamed system tables and snake_case fields. Added comments explaining resource-funded upgrades versus point purchases and rank allocations. Preserved legacy RPC contracts including p_crew_upgrade_id, p_crew_upgrades, crewUpgradeId and purchase type crew. Reopened all 14 files and verified zero exact obsolete table/column tokens. Code commit range 4a573d11–02f7433b. GitHub Actions Pages workflow 48341745629 was in progress at initial inspection. No local TypeScript/Vitest execution or authenticated/guest live regression performed. New point purchase tables remain empty. This supersedes earlier manual migration instructions.


## Game mechanics evidence standard (2026-12-10)

Player and assistant agreed to distinguish provenance from verification in game documentation:

- **Community-derived:** player-reported mechanics or formulas (e.g. Discord); retain source attribution and link/date when available.
- **Developer-confirmed:** explicit game developer statements; retain original context and applicable game version when known.
- **Independently verified:** reproduced using save exports, controlled gameplay tests or in-game tooltips; document inputs, expected and observed results, precision and limitations. A match at one input does not establish the entire formula domain.
- **Hypothesis:** inferred or proposed mechanics awaiting adequate validation (additional category proposed by assistant). Do not treat as established rules.

Categories can coexist: community-derived provenance is retained after independent verification. Record conflicts and unresolved edge cases, and distinguish player-reported observations from directly inspected exports. Do not invent source links or silently upgrade evidence status. Existing database registry mapping statuses remain unchanged; these documentation categories supplement rather than replace them. Apply prospectively and when revisiting existing mappings; no blanket retrospective reclassification performed.


## Offline save analysis utility (2026-12-11)

Standalone Python 3.10+ utility under `tools/save_analysis/` separates structural save decoding and recursive differences from system-specific report paths. It is read-only, preserves JSON decimal precision, distinguishes missing fields from null, and reports optional schema gaps and per-record errors rather than silently dropping comparisons. Full diff retains unknown fields; grouped sections may overlap. No game formula changes, React integration or Supabase writes. Local validation: 55 historical exports decoded, 54 chronological adjacent comparisons with zero warnings/exceptions, 10 synthetic unit tests passed. Raw player exports remain local. See the utility README for commands, format boundaries and limitations. MewBoard DOC-2 tracks this work.


### Concurrent Specimen Gain and Research (2026-12-11)
Player confirms that during specimen research they retain Materials Engineer specimen gain and the equipped Specimen Shard. Specimen Gain and Specimen Research are not mutually exclusive simulation modes: independently resolve both rates from the active configuration and evolve specimen balances and research investment concurrently. Observed increasing balances during research do not establish whether research consumes specimens; exact balance-to-research formula and consumption semantics require separate validation. Do not assume fixed stockpiles or zero specimen production during research.


#### Specimen consumption clarification (2026-12-11)
Player confirms Specimen Research does not consume specimens. Supersedes the consumption uncertainty above. Resolve specimen research production from accumulated specimen balances and applicable research multipliers, independently of ongoing specimen gain. Research investment and completion do not debit specimen balances. Infusions consume specimens; player recalls these are the only Titan-era specimen sink, but exclusivity is not yet verified. Exact balance-to-research rate formula and infusion costs remain separate mapping work.


## Live bonus registry coverage audit (2026-12-14)
Read-only Supabase census: 138 stats, 140 sources, 200 effects, 4 aliases, 20 evidence records and 2 aggregation profiles. Effect statuses: 171 verified, 11 candidate, 18 identified; 184 non-null formula keys, 16 null. Source statuses: 27 verified, 111 identified, 2 candidate. Stat statuses: 24 identified, 114 unmapped. 59/138 stats have at least one effect, formula key and verified effect; 79 have no linked effects. Neither effect verification percentage nor stat presence represents complete stat reconstruction or runtime evaluation. Formula families registered: power_from_level126, fixed_multiplier_on_milestone18, flat_per_purchased_level13, one_plus_rate_times_level13, one_plus_base_growth_times_level6, fixed_multiplier_on_milestone_choice6, fixed_multiplier2. Source state modes: imported120, conditional8, simulated6, static6; era: pre_titan75, titan45, unknown20. These are registry classifications, not proof all imported sources have working player-state bindings.

| Target domain | Stats | Stats with formula | Effects | Formula keys | Verified effects |
|---|---:|---:|---:|---:|---:|
| Base |5|5|6|6|6|
| Battle |7|4|24|24|24|
| Compute |6|6|22|22|14|
| Cores |4|0|0|0|0|
| Crew |61|13|32|32|31|
| Fleet |5|5|22|22|22|
| Reactor |9|9|13|13|13|
| Research |14|4|14|14|14|
| Resource |5|4|4|4|4|
| Synth |8|4|51|35|32|
| Titan Array |1|1|4|4|4|
| Veil Shift |3|1|1|1|1|
| Void Device |5|0|0|0|0|
| Warp |5|3|7|7|6|

Synth Speed 44 registered effects/28 keys/25 verified; Fixture Creation Speed 4/4/4; Titan Damage and Max Shields each 5/5/5; Overdrive Speed 5/5/5; Compute Throughput 9/9/7; Strata Expertise Gain 3/3/1; global Specimen Gain 3/3/3; Specimen Research 5/5/5; Alignment Gain Multiplier 1/1/1. Domain is target owner, not source producer: zero Void Device or Core-owned effects does not mean no shard or core effects into other domains. Most recent indexed raw-label census is still 2026-12-06: 116 raw stat docs, 805 observations, 531 exact labels, 125 shared labels, 26 files explicitly noting missing modifiers. Not rerun across current files; no denominator for total canonical game effects. Two Battle stats were player-confirmed modifier-empty in that census. GitHub main search for registry table names and power_from_level found docs, not a shared runtime evaluator; experimental Lab has independent formula functions, not authoritative registry integration. Recommend next: refresh observational census; reconcile newly validated Compute nodes, Veil, Powercells, fixtures, modules, shards and Crew formulas with registry, stable save keys and conditions; prioritize full rate paths for Synth, Overdrive, Compute, Mastery/Adaptation and research; implement shared Decimal resolver with missing-source diagnostics and scenario deltas against a known baseline. Do not silently substitute x1 for missing effects or double-count grouped contributions. Record evidence and distinguish formula verified from state binding/runtime tested. ARCH-20 and DOC-1 descriptions still reflect early architecture/inventory stages; audit comment updates status context without closing tasks. No SQL or application changes; spreadsheet/AppsScript and wiki mechanics not re-audited for this database census.


## Bonus registry consolidation and resolver phase 1 (2026-12-14)
Two additive reference-data transactions are recorded in [consolidation SQL](source-registry/2026-12-14-consolidation.sql) and [second consolidation SQL](source-registry/2026-12-14-consolidation-2.sql). Read-back census: 140 stats, 273 sources, 361 effects, 358 non-null formula keys, 283 verified effects, 182 evidence records, 32 Crew rank reference links, 70 static sources. Existing IDs preserved; no player data writes. Counts are inventory, not proof of full game coverage. Batch 1 incorporates ten Strata layouts with per-target coefficients and current-run iteration semantics, Veil depth records, Titan fixtures, module tiers, Powercells, XV Dissonance and a candidate global Corruption Cap formula. Batch 2 incorporates completed-entry baseline values/levels, original Warp research, Synth research and Residuum, milestone recipe bonuses, fleet artifacts, Synth adaptations, rank links, full-resonance XV slot/link effects, and the final Powercell position. Rounded fixed constants and extrapolations retain candidate status where applicable. Static source mode is explicit and independent of era; not every pre-Titan unlock is necessarily immutable. Crew rank coefficients remain owned by crew_alien_aspect_upgrade_reference, linked rather than duplicated. Powercell nodes consume effective levels, not simply completed loop counts. Veil depth records consume effective saved levels; do not subtract offsets twice.

Implementation on experiment/calculator-lab only: src/lib/bonusResolver/engine.ts (Decimal.clone precision 80, condition/operation/formula dispatch, complete vs known subtotal diagnostics, conditional measured-baseline projections), registry.ts (read-only public registry and rank references), and BonusResolverPanel.tsx (live registry, local save direct-field import, source baseline/scenario editor, per-effect diagnostics). Static sources ignore player overrides. Unknown effects are unresolved, not silently neutral; exclude display-only aggregate labels. Measured-baseline delta projections require explicit unchanged excluded-effects assumption; altered unresolved effects block projection, flat changes require observed flat subtotal. Direct import is intentionally conservative; derived Powercell, Strata and shard fields and activation conditions still need dedicated adapters. Existing calculators are not yet rewired to this resolver; automatic cross-system dependency propagation, complete raw-label census refresh, and end-to-end exact stat reconstruction remain open. CI run 49319807313: 20 suites, 136 tests (21 resolver tests), TypeScript and Vite build passed, after correcting Decimal bound handling and precision comparison. CI uses dummy Supabase credentials; no live browser test or production deployment. Targeted workbook references reviewed; AppsScript file search returned no results; Wiki mechanics not independently re-audited during this consolidation. MewBoard ARCH-20, DOC-1, ARCH-24 remain open for coverage and integration.
