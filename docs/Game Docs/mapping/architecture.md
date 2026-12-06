# Shared Stats and Bonus Source Model

**State:** Proposed architecture; no Supabase schema or data changes performed. **Reviewed:** 2026-12-06.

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

**Pre-Titan is not synonymous with immutable.** A Fleet/Base/Warp bonus may be from old gameplay and read-only in the current Titan Calculator, but still change when the user imports new progression. Prefer importing a source's levels and calculating the effect from a verified formula. Snapshot fallback values require a real available imported value and must be marked partial otherwise.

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
Core / Synth / Warp / Crew / Research / Compute / Reactor consumers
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
3. For each source, verify era, progression table/save path, player-specific activation and calculator mutability.
4. Populate static Supabase references, preserving evidence and version ranges. Do not create duplicate sources per output stat.
5. Verify the Synth Speed vertical slice, then Warp charge/discharge, Battle/Core, Reactor, Crew and other systems.
6. Add exact decimal regression tests against matched saves with source-level and final-stat evidence.

**No SQL executed in this task.**
