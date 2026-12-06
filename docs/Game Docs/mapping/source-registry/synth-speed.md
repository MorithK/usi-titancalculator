# Synth Speed: Canonical Bonus Source Registry (First Pass)

**Reviewed:** 2026-12-06. **Target stat:** `synth_speed`. **Consuming calculator:** Synth.  
**Evidence:** [Latest in-game bonus breakdown](../../bonuses/Synth/synth-speed.md); [Detailed stat mapping](../synth/synth-speed.md).

## Scope and precision

This register starts with **65 observed contributions**, not 65 independently verified game upgrades. IDs `SS-###` are **local audit row identifiers only**, not Supabase keys. Reuse one canonical source wherever it contributes to other stats. Printed `2x`, `9x`, `31x` prefixes might denote aggregates and must not be stripped into one upgrade identity without investigation.

**Snapshot:** Base 1; flat +1.76; subtotal 2.76; product of displayed multipliers ×4.09e161; effective Synth Speed 1.13e162. Printed values are rounded evidence, **not source formulas**.

## Complete observed source inventory

| Audit row | Exact in-game modifier label | Stage | Observed contribution | Likely producing domain, not yet validated | Gate or activation classification | Verified save key/formula |
|---|---|---|---:|---|---|---|
| SS-001 | Synth Enhancer Core: S. Speed + 0.04 | flat_add | +1.76 | Synth | Unclassified; inspect save and gate | TBD |
| SS-002 | 2x Synth Enhancer Core: Synth Speed | multiply | x4 | Synth | Unclassified; inspect save and gate | TBD |
| SS-003 | Compute Strata: Growth Upgrades | multiply | x20.2 | Compute | Unclassified; inspect save and gate | TBD |
| SS-004 | Alien Synth: Alien Integration | multiply | x8 | Synth | Unclassified; inspect save and gate | TBD |
| SS-005 | Alien Synth: Antum Concentrate | multiply | x1.94872 | Synth | Unclassified; inspect save and gate | TBD |
| SS-006 | Module: Synth Speeder | multiply | x9 | Synth | Unclassified; inspect save and gate | TBD |
| SS-007 | 9x Synth: Synth Synth Speed | multiply | x30.9 | Synth | Unclassified; inspect save and gate | TBD |
| SS-008 | Fixture: Synth Speed Fixture | multiply | x590.67 | Synth / Fixture | Rows 1–3 gate-completed; effect scaling TBD | TBD |
| SS-009 | Fixture 2: Synth Speed Fixture | multiply | x3657.26 | Synth / Fixture | Rows 1–3 gate-completed; effect scaling TBD | TBD |
| SS-010 | Fixture 3: Synth Speed Fixture | multiply | x95.4 | Synth / Fixture | Rows 1–3 gate-completed; effect scaling TBD | TBD |
| SS-011 | Fixture 4: Synth Speed Fixture | multiply | x410.19 | Synth / Fixture | Titan-era Row 4; mutable candidate | TBD |
| SS-012 | Shard: Manifest Shard X | multiply | x6.65 | Shards | Shard calculator; equipped/link status required | TBD |
| SS-013 | Shard: Flex Shard XI | multiply | x160 | Shards | Shard calculator; equipped/link status required | TBD |
| SS-014 | 2x Shard: Synth Shard XIV | multiply | x2.400e4 | Shards | Shard calculator; equipped/link status required | TBD |
| SS-015 | Reinforce: Task List Upgrade | multiply | x4 | Reinforce | Unclassified; inspect save and gate | TBD |
| SS-016 | Ship: Titan Utilities | multiply | x5.40e7 | Core / Titan | Unclassified; inspect save and gate | TBD |
| SS-017 | 2x Powercell: Synth Speed | multiply | x430.78 | Reactor / Powercell | Unclassified; inspect save and gate | TBD |
| SS-018 | Overdrive: Synth Active | multiply | x2 | Reactor | Unclassified; inspect save and gate | TBD |
| SS-019 | Overdrive: Synth Passive | multiply | x2.22e19 | Reactor | Unclassified; inspect save and gate | TBD |
| SS-020 | Overdrive: Synth Tier Bonus | multiply | x1.05e6 | Reactor | Unclassified; inspect save and gate | TBD |
| SS-021 | Reactor: Massive Reactor | multiply | x7.25e8 | Reactor | Unclassified; inspect save and gate | TBD |
| SS-022 | 6x Research: Improved Synthing | multiply | x7.12 | Research | Unclassified; inspect save and gate | TBD |
| SS-023 | 31x Research: Synth Speed | multiply | x1009.74 | Research | Unclassified; inspect save and gate | TBD |
| SS-024 | Research: Normal Research Mastered | multiply | x3.95e9 | Research | Unclassified; inspect save and gate | TBD |
| SS-025 | 2x Warp: Materials Improvement | multiply | x10.13 | Warp | Titan gate candidate; verify exact node | TBD |
| SS-026 | Warp: Synth Improvement MK 1 | multiply | x2.59 | Warp | Titan gate candidate; verify exact node | TBD |
| SS-027 | Warp: Synth Improvement MK 2 | multiply | x3.39 | Warp | Titan gate candidate; verify exact node | TBD |
| SS-028 | Warp: Synth Improvement MK 3 | multiply | x11.47 | Warp | Titan gate candidate; verify exact node | TBD |
| SS-029 | Warp: Synth Improvement MK 4 | multiply | x6.19 | Warp | Titan gate candidate; verify exact node | TBD |
| SS-030 | Warp: Synth Improvement MK 5 | multiply | x131.5 | Warp | Titan gate candidate; verify exact node | TBD |
| SS-031 | Warp: Synth Improvement MK 6 | multiply | x95.4 | Warp | Titan gate candidate; verify exact node | TBD |
| SS-032 | Warp: Synth Improvement MK 7 | multiply | x97.66 | Warp | Titan gate candidate; verify exact node | TBD |
| SS-033 | Warp: Synth Systems | multiply | x1.05 | Warp | Titan gate candidate; verify exact node | TBD |
| SS-034 | 5x Warp: Synth Improvement | multiply | x1.404e4 | Warp | Titan gate candidate; verify exact node | TBD |
| SS-035 | 3x Residuum: Synth Speed | multiply | x151.69 | Warp | Unclassified; inspect save and gate | TBD |
| SS-036 | 2x Oizys: Synth Speed | multiply | x36 | Warp / capital upgrade | Unclassified; inspect save and gate | TBD |
| SS-037 | 2x Quirinus: Synth Speed | multiply | x36 | Warp / capital upgrade | Unclassified; inspect save and gate | TBD |
| SS-038 | 2x Rumina: Synth Speed | multiply | x81 | Warp / capital upgrade | Titan gate candidate; verify exact node | TBD |
| SS-039 | 2x Senectus: Synth Speed | multiply | x6.25 | Warp / capital upgrade | Unclassified; inspect save and gate | TBD |
| SS-040 | 2x Ullr: Synth Speed | multiply | x9 | Warp / capital upgrade | Unclassified; inspect save and gate | TBD |
| SS-041 | Cyber Specialist: Mathematical Materials | multiply | x2229.43 | Crew | Unclassified; inspect save and gate | TBD |
| SS-042 | Cyber Specialist: Synth Enjoyer | multiply | x1.34e4 | Crew | Unclassified; inspect save and gate | TBD |
| SS-043 | Materials Engineer: Steady Hand | multiply | x3343.64 | Crew | Unclassified; inspect save and gate | TBD |
| SS-044 | Materials Engineer: Coordinated Synthing | multiply | x3343.64 | Crew | Unclassified; inspect save and gate | TBD |
| SS-045 | Materials Engineer: Masterful Synthing | multiply | x4457.86 | Crew | Unclassified; inspect save and gate | TBD |
| SS-046 | Crew Mastery: Synth Mastery | multiply | x5 | Crew | Unclassified; inspect save and gate | TBD |
| SS-047 | Crew Mastery 2: Synth Mastery | multiply | x5 | Crew | Unclassified; inspect save and gate | TBD |
| SS-048 | 15x Ingenuity: Ingenuity Synth Speed | multiply | x15.41 | Crew | Unclassified; inspect save and gate | TBD |
| SS-049 | 4x Ingenuity: Ingenuity Savant | multiply | x2.86 | Crew | Unclassified; inspect save and gate | TBD |
| SS-050 | Spliced Materials Engineer: Enhanced Synthing | multiply | x49.37 | Crew / Splicing | Titan-era progression candidate | TBD |
| SS-051 | Spliced Materials Engineer: Corrupt Synthing | multiply | x62.18 | Crew / Splicing | Titan-era progression candidate | TBD |
| SS-052 | 2x Splicing: Synth Adaptation | multiply | x3.6 | Crew / Splicing | Titan-era progression candidate | TBD |
| SS-053 | 3x Splicing Humanity: Synth Support | multiply | x15.63 | Crew / Splicing | Titan-era progression candidate | TBD |
| SS-054 | 19x Achievement: Synth Infinite Achievement | multiply | x6.12 | Achievement | Unclassified; inspect save and gate | TBD |
| SS-055 | AI: AI Synth | multiply | x1.1 | AI | Unclassified; inspect save and gate | TBD |
| SS-056 | AI Fleet: AI Synth | multiply | x1.1 | Fleet | Unclassified; inspect save and gate | TBD |
| SS-057 | 3x Reinforce: Reinforce Bonus | multiply | x2500 | Reinforce | Unclassified; inspect save and gate | TBD |
| SS-058 | 4x Reinforce: Synth Speed | multiply | x2.000e4 | Reinforce | Unclassified; inspect save and gate | TBD |
| SS-059 | Reinforce: Titan Building | multiply | x4 | Reinforce | Unclassified; inspect save and gate | TBD |
| SS-060 | Reintegration: Reintegration | multiply | x2 | Titan / Reintegration | Titan-era progression candidate | TBD |
| SS-061 | Fleet: Battle Clear Bonus | multiply | x10.83 | Fleet | Unclassified; inspect save and gate | TBD |
| SS-062 | Fleet Unstable: Unstable Synth Speed | multiply | x2006.67 | Fleet | Unclassified; inspect save and gate | TBD |
| SS-063 | 9x Fleet: Synth Speed | multiply | x8139.55 | Fleet | Unclassified; inspect save and gate | TBD |
| SS-064 | Fleet: Void Energy Replacement | multiply | x2 | Fleet | Unclassified; inspect save and gate | TBD |
| SS-065 | Fleet: Synth Plans | multiply | x10 | Fleet | Unclassified; inspect save and gate | TBD |

## Preliminary identity rules

1. An actual upgrade, Shard, Crew skill or Fixture gets a persistent canonical source ID **only after matching its save and reference definition**. `SS-001` is just the first entry in this snapshot.
2. Preserve exact printed names as source-label evidence. Use a distinct effect record for **source → Synth Speed**. If the same Shard affects another stat, it still has only one source record.
3. Source ownership is not the page where its bonus is displayed. **Shards/V-Device** is its own calculator; Synth displays only Shards linked to Synth Speed or other Synth stats.
4. **Titan entry gate (confirmed):** regular materials through **T17** Infinite, all **T1 Alien** materials, and **Fixture Rows 1–3** completed. Also Reactor baseline loop 12, Research to 1e99 and specimen max, Warp upgrades through Rumina, Key Shards unlocked, Fleet through Galaxy 10 completed, Sector 149 defeated. Gate completion does not prove every source in this table remains permanently fixed; Titan-era extensions, particular upgrade levels and equipment activation require separate checks.
5. Fixture **Row 4** and newer Alien Synth or post-Rumina paths must not be absorbed into the pre-Titan static baseline.
6. **Candidate save keys from previous investigation, not confirmed mappings:** `SynthSpeeder` (module), `FixtureSynthSpeed1` (Fixture 1), `SGSynthSpeed` (Compute Strata). Do not infer formulas from these keys or their displayed snapshot values.
7. `Shard: Manifest Shard X`, `Shard: Flex Shard XI`, `2x Shard: Synth Shard XIV` must be checked against current link/equip/active state. Key Shard unlock and currently applied modifier are different properties.
8. **Classification review required:** research, upgrades and Fleet subcategories may include content introduced after Titan entry. Avoid automatic static assignment based only on the subsystem's name. Distinguish completion gates from later enhancements.
9. Export a canonical source registry **across all stats** before inserting source IDs to Supabase. Source normalization, formula verification and game-version applicability remain future passes.

## Proposed canonical effect record

```text
stat_code: synth_speed
source_code: stable source identifier after cross-stat deduplication
producer_system: authoritative owner of level/configuration
operation: flat_add | multiply
evidence_label: verbatim source label
observed_value_text: snapshot data only
era: pre_titan | titan | unknown
titan_entry_required: true | false | unknown
simulation_policy: fixed_at_entry | imported_read_only | simulated | conditional | unknown
activation: unlocked | purchased | equipped | active | conditional (verified)
save_state_path: nullable until confirmed
formula_key / parameters: nullable until tested
verification: observed | identified | candidate | verified
```

## Immediate verification queue

- Confirm `Synth Enhancer Core` flat versus multiplicative upgrades and current game cap.
- Match **Synth Speeder**, **Compute Strata** and **Fixture** levels to the three existing candidate save keys.
- Verify which fixed pre-Titan contributors remain capped at Titan entry and which can receive Titan upgrades.
- Map Shard identities and equip/link state against the independent Shards calculator, then match any Shard used in other stat breakdowns.
- Reconcile this register with other 115 stat extracts to identify shared bonus-source identities and create one-to-many target-effect records.

**No Supabase inserts or React changes have been made.**


## Cross-stat candidate audit (2026-12-06)

[Cross-stat analysis](./cross-stat-analysis.md) found **11/65** Synth Speed entries matching exact modifier labels in other stat files and **two more** with only count-prefix normalization matches. Exact reuse is *not* verified identity. The [machine-readable candidate registry](./exact-label-candidates.json) links all 743 parsed observations to 116 stat files. Confirm game save entity and formula before assigning canonical source ID. High-value reused candidates include `Ship: Titan Utilities`, `Reintegration: Reintegration`, `Alien Synth: Alien Integration`, `Reinforce: Titan Building`, and `Fleet: Battle Clear Bonus`.


## Compute Strata Growth Upgrades: verified target structure (2026-12-06)

The prior cross-stat match count was based on outdated Crew bonus snapshots. Updated `bonuses/Crew/Global/mastery-gain-multiplier.md` now has a `Compute Strata: Growth Upgrades ×20.2` row, restoring the **fourth** target: **Synth Speed, Warp Discharge Speed, Mastery Gain, Overdrive Charge Speed**. The source is a **group label for four distinct Compute Strata Growth tracks**, not a single effect multiplier that should be applied identically to every stat. Current screenshot with 8 Stratas completed shows effects ×20.2, ×1.96, ×20.2, and ×5.8 respectively. See [cross-target mapping](../Compute/strata-growth-targets.md). Historical `exact-label-candidates.json` and observations must be refreshed to capture this addition and other recent Crew changes; do not use its earlier counts as a current census.
