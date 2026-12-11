# Synth Speed: source-to-save/reference crosswalk

**Reviewed:** 2026-12-06. **Primary evidence:** current [65-entry Synth Speed bonus extract](../../bonuses/Synth/synth-speed.md) (1 flat + 64 multiplier labels), [older formula mapping](./synth-speed.md), and player's complete **game save v0.90.2.3** dated December 7 (3,258 JSON records). Compared against live Supabase `core_upgrade_cost_reference`, `warp_nodes`, `crew_alien_aspect_upgrade_reference`, and existing player reference design. The private game save is **not committed**.

**Critical provenance caveat:** The bonus breakdown `Synth Speed: 1.13e162` is an **earlier historical snapshot**. The December 7 export is later. Its levels and active state **must not** be used to validate exact snapshot factors or reconstructed totals from the earlier file. The values below are display observations, **not formula constants**.

## Status meanings

- **direct**: the saved record/property is present, and its semantic identity strongly matches the UI source; the *effect equation is not verified*.
- **grouped**: multiple known records or effects plausibly correspond to one `Nx` tooltip aggregate; exact member coefficients and full membership may still require verification.
- **candidate**: likely matching key(s), but their source identity or mapping to the particular tooltip is not proved.
- **unresolved**: no defensible specific save key yet; do not create one by guessing.

These are **source-state reconciliation statuses**, distinct from calculation-formula verification. Current reconciliation distribution: **direct: 29, grouped: 12, unresolved: 13, candidate: 11**.

## Complete raw-source crosswalk (65 entries)

**Titan runtime classification (2026-12-07):** `Static` = shared pre-Titan/inherited baseline under player rule; `Static candidate` = unchanged in the true equipped/current comparison, but origin or universal invariance not yet independently confirmed; `Variable` = observed change or replacement during Titan; `Titan unlock / variable candidate` = absent at entry, present later; exact unlock, configuration or scaling behavior still needs confirmation. These labels describe effective-value behavior, not mapping/formula status. `Static (assumed)` records a player-approved fixed baseline with uncertain reward provenance; `Titan era / variable` identifies Titan-era progression sources (exact scaling may remain open); `Mixed` indicates a grouped tooltip with both baseline and later contributions. Player confirmations on 2026-12-07 supersede earlier candidate labels. Historical observed modifiers remain rounded snapshot evidence, not automatically exact database constants. Mixed groups (Research, Residuum, Powercell, Splicing, Achievements, Fleet) may include fixed pre-Titan members and variable Titan members; separate them before seeding or computing.

| # | Exact displayed source | Titan runtime classification | Observed modifier | Saved record path / candidate | Owning domain / existing reference | Status | Notes |
|---:|---|---|---:|---|---|---|---|
| 1 | Synth Enhancer Core: S. Speed + 0.04 | Variable | +1.76 | CoreTitanSynthEnhancer5.amount_purchased; selected_nodes | core_upgrade_cost_reference #8 | **direct** | Flat effect from Titan Synth Enhancer; coefficient unverified. |
| 2 | 2x Synth Enhancer Core: Synth Speed | Variable | x4 | CoreTitanSynthEnhancer5.selected_nodes | core_upgrade_cost_reference #8 | **grouped** | Two displayed multiplier contributions; do not collapse into flat bonus. |
| 3 | Compute Strata: Growth Upgrades | Titan era / variable | x20.2 | TitanComputeController.strata_growths.SGSynthSpeed | Compute Strata Growth | **direct** | Level 15360 in latest save, separate from other Growth targets. Wiki confirms Compute Strata at Titan entry; growth is player-dependent. |
| 4 | Alien Synth: Alien Integration | Static | x8 | AlienIntegrationT1.amount_purchased | Alien Synth | **direct** | Tier-1 integration record exists; exact multiplier not derived. Player confirms static Alien Integration. |
| 5 | Alien Synth: Antum Concentrate | Titan era / Variable | x1.94872 | Recipes.recipes_load.AntumConcentrateT2.level | Alien Synth | **direct** | Tooltip confirms x1.1 at levels 1,5,10,15,20,30,40,50; level25 unlocks Antum Oil only. Both Dec7/8 saves level44, seven milestones, x1.9487171 matches x1.94872. Max x2.14358881 at level50. |
| 6 | Module: Synth Speeder | Titan era / variable | x9 | Modules.modules_load.SynthSpeeder | Synth Modules | **direct** | Latest: active=true, tier=2, level=10; activation gating required. Player confirms Titan-era module; activation and level remain player-dependent. |
| 7 | 9x Synth: Synth Synth Speed | Static | x30.9 | SynthSynthSpeed, SynthSynthSpeed2–8, SynthSynthSpeed12 | Synth regular upgrades | **grouped** | Exactly nine save records; suffix jumps to 12. Pre-Titan Titan-entry completion. |
| 8 | Fixture: Synth Speed Fixture | Static | x590.67 | FixtureSynthSpeed1 | Fixtures Row 1 | **direct** | Latest purchased level 35; pre-Titan prerequisite. |
| 9 | Fixture 2: Synth Speed Fixture | Static | x3657.26 | FixtureSynthSpeed2 | Fixtures Row 2 | **direct** | Latest purchased level 45; pre-Titan prerequisite. |
| 10 | Fixture 3: Synth Speed Fixture | Static | x95.4 | FixtureSynthSpeed3 | Fixtures Row 3 | **direct** | Latest purchased level 25; pre-Titan prerequisite. |
| 11 | Fixture 4: Synth Speed Fixture | Titan era / variable | x410.19 | FixtureTitanSynthSpeed1 | Fixtures Row 4 | **direct** | Titan Row 4 Synth Speed fixture; formula 1.2^amount_purchased, level 0–50 player-confirmed. Level33 x410.186270246 matches x410.19. See [Titan Fixture catalog](../../systems/Synth/fixtures.md). |
| 12 | Shard: Manifest Shard X | Static | x6.65 | VoidDeviceArea.harmony_data.Permamanifest_shard | V-Device permanent slot | **direct** | manifest_shard_10, resonance 800000; Key-slot unlock pre-Titan. Player confirms permanent Manifest X contribution static. |
| 13 | Shard: Flex Shard XI | Static | x160 | VoidDeviceArea.harmony_data.Permaflex_shard | V-Device permanent slot | **direct** | flex_shard_11, resonance 10000000; Key-slot unlock pre-Titan. Player confirms permanent Flex XI contribution static. |
| 14 | 2x Shard: Synth Shard XIV | Variable (live shard) | x2.400e4 | VoidDeviceArea.harmony_data.ShardSlot* (name, resonance, antumbra_dissonance); link_data_load | V-Device live board | **grouped** | Variable across Synth Shard XII–XV; see [V-Device reference](../../systems/void-device.md). Red effect separately native/link/White gated. Antumbra Dissonance applies only when shard equipped and relevant progress >0, independent of links (otherwise x1). XIV observed x24000; candidate intermediate interpolation pending. |
| 15 | Reinforce: Task List Upgrade | Static | x4 | Candidate: Reinforce5; R145Synth | Reinforce / Task List | **candidate** | Task List completion is pre-Titan; neither key proven to be this specific displayed effect. |
| 16 | Ship: Titan Utilities | Static | x5.40e7 | No player equipment input; innate vessel inheritance | Ship innate Titan Utilities (legacy Veil Piercer / Utility Cores) | **unresolved** | Player screenshot confirms fixed x5.40e7 at equip and later; never derive from equipped utilities. Canonical static source still to be seeded. |
| 17 | 2x Powercell: Synth Speed | Mixed (1 static + 1 Titan) | x430.78 | ReactorController.max_loops_achieved.2 / .3; powercells_save_order; generic Overdrive Charge Speed (partial loop) | Reactor Powercells | **grouped** | Capital cell1 static 1.3^12; titan_cell1 Synth Speed 1.2 per active level. Latest save class 3 baseline loops 17; historical x430.78 and x516.94 near 16/17-level predictions. Player confirms active level 18 while saved baseline remains 17 in Dec 8 UTC export. Partial-loop activation depends on speed and cell order; exact thresholds pending. Maximum 19 provisional, not established. |
| 18 | Overdrive: Synth Active | Static | x2 | od_synth.active; ODSynthSpeed.amount_purchased | Overdrive Synth | **direct** | Pre-Titan Tier 20 permanent active effect; do not gate runtime baseline by od_synth.active. |
| 19 | Overdrive: Synth Passive | Static | x2.22e19 | ODSynthPassive.amount_purchased | Overdrive Synth | **direct** | Level found; passive factor equation unresolved. |
| 20 | Overdrive: Synth Tier Bonus | Static | x1.05e6 | ODSynthTier.amount_purchased; od_synth.highest_tier | Overdrive Synth | **direct** | Tier state found; formula unverified. |
| 21 | Reactor: Massive Reactor | Static | x7.25e8 | MassiveReactor.amount_purchased | Reactor | **direct** | Purchased flag present; multiplier source semantic direct. |
| 22 | 6x Research: Improved Synthing | Static | x7.12 | Candidate: SynthResearchSpeed1,3–10 | Research/Synth upgrades | **grouped** | 9 related saved upgrades vs UI count 6; member contributions NOT yet identified. Player confirms entire Improved Synthing group static; historical individual mapping not required for runtime. |
| 23 | 31x Research: Synth Speed | Mixed (26 static + 7 Titan maximum) | x1009.74 | Capital: FRSynthSpeed1–16,18–27 (candidate); Titan: FRTitanSynthSpeed1–7 (player-confirmed) | Fundamental Research | **grouped** | Player confirms 26 Capital and 7 Titan Fundamental Research upgrades, each x1.25. Entry x330.87 = 1.25^26; historical 31x x1009.74 = 1.25^31 (5 Titan contributions). Static baseline 1.25^26; variable factor 1.25^n, n=0–7. All seven Titan save keys player-confirmed; Capital individual keys and completion-field semantics remain pending. |
| 24 | Research: Normal Research Mastered | Static | x3.95e9 | Pre-Titan Research completion; no unique key | Research baseline | **candidate** | Required to be maxed at Titan entry; identify specific aggregator record before coding. |
| 25 | 2x Warp: Materials Improvement | Static | x10.13 | WarpMaterials1; WarpMaterials2 | Warp pre-Titan | **grouped** | Both individual max effects player-verified: x2 and x5.0625; exact combined x10.125. |
| 26 | Warp: Synth Improvement MK 1 | Static | x2.59 | WarpSynthSpeed1 | Warp pre-Titan | **direct** | Synth Improvement MK1 candidate linked by numbered key. |
| 27 | Warp: Synth Improvement MK 2 | Static | x3.39 | WarpSynthSpeed2 | Warp pre-Titan | **direct** | MK2 source candidate. |
| 28 | Warp: Synth Improvement MK 3 | Static | x11.47 | WarpSynthSpeed3 | Warp pre-Titan | **direct** | MK3 source candidate. |
| 29 | Warp: Synth Improvement MK 4 | Static | x6.19 | WarpSynthSpeed4 | Warp pre-Titan | **direct** | MK4 source candidate. |
| 30 | Warp: Synth Improvement MK 5 | Static | x131.5 | WarpSynthSpeed5 | Warp pre-Titan | **direct** | MK5 source candidate. |
| 31 | Warp: Synth Improvement MK 6 | Static | x95.4 | WarpSynthSpeed6 | Warp pre-Titan | **direct** | MK6 source candidate. |
| 32 | Warp: Synth Improvement MK 7 | Static | x97.66 | WarpSynthSpeed7 | Warp pre-Titan | **direct** | MK7 source candidate. |
| 33 | Warp: Synth Systems | Static | x1.05 | WarpSynthSystems | Warp pre-Titan | **direct** | Exact semantic save key. |
| 34 | 5x Warp: Synth Improvement | Static | x1.404e4 | WarpSynthSpeedCapital1–5 | Warp pre-Titan | **grouped** | Five distinct records match 5x label; verify contribution membership. |
| 35 | 3x Residuum: Synth Speed | Mixed (2 static + 2 Titan maximum) | x151.69 | WRSynthSpeed1; WRSynthSpeed3; WRTitanSynthSpeed6; WRTitanSynthSpeed8 | Warp Residuum | **grouped** | Player confirms four keys, each max level 5. Static 1.4^5 × 1.5^5 = 40.84101; Titan 1.3^(L6+L8). Historical 3x group consistent with one maxed Titan upgrade. Display rounding/precision discrepancy remains; exact completion fields pending. |
| 36 | 2x Oizys: Synth Speed | Static | x36 | OizysSynthSpeed, OizysSynthSpeed2 | Warp Oizys (pre-Titan) | **grouped** | Two nodes; absent from Titan-only warp_nodes reference. |
| 37 | 2x Quirinus: Synth Speed | Static | x36 | QuirinusSynthSpeed1, QuirinusSynthSpeed2 | Warp Quirinus (pre-Titan) | **grouped** | Two nodes; absent from Titan-only warp_nodes reference. |
| 38 | 2x Rumina: Synth Speed | Static | x81 | RuminaSynthSpeed, RuminaSynthSpeed2 | Warp Rumina (pre-Titan) | **grouped** | Two nodes; absent from Titan-only warp_nodes reference. |
| 39 | 2x Senectus: Synth Speed | Titan era / variable | x6.25 | SenectusSynthSpeed, SenectusSynthSpeed2 | warp_nodes Senectus | **grouped** | Both existing Supabase warp_nodes reference rows (max level 10). Wiki confirms Senectus unlock sector 151. |
| 40 | 2x Ullr: Synth Speed | Titan era / variable | x9 | UllrSynthSpeed; UllrSynth2 | warp_nodes Ullr | **candidate** | Both existing Supabase warp_nodes rows; verify UllrSynth2's exact target before treating as second Synth Speed factor. Wiki confirms Ullr unlock sector 164. |
| 41 | Cyber Specialist: Mathematical Materials | Static | x2229.43 | Crew.crew_load.second.upgrades.mathematical_materials.level | Crew (Cyber Specialist) | **direct** | Current level 50; do not confuse Crew member index with splice_second. Player confirms static; Spliced Crew unlocks through Galaxy 5 Crew Supremacy Mastery, independently of Titan equipment. |
| 42 | Cyber Specialist: Synth Enjoyer | Static | x1.34e4 | Crew.crew_load.second.upgrades.synth_enjoyer.level | Crew (Cyber Specialist) | **direct** | Current level 50. Player confirms static; Spliced Crew unlocks through Galaxy 5 Crew Supremacy Mastery, independently of Titan equipment. |
| 43 | Materials Engineer: Steady Hand | Static | x3343.64 | Crew.crew_load.fourth.upgrades.steady_hand.level | Crew (Materials Engineer) | **direct** | Current level 50. Player confirms static; Spliced Crew unlocks through Galaxy 5 Crew Supremacy Mastery, independently of Titan equipment. |
| 44 | Materials Engineer: Coordinated Synthing | Static | x3343.64 | Crew.crew_load.fourth.upgrades.coordinated_synthing.level | Crew (Materials Engineer) | **direct** | Current level 50. Player confirms static; Spliced Crew unlocks through Galaxy 5 Crew Supremacy Mastery, independently of Titan equipment. |
| 45 | Materials Engineer: Masterful Synthing | Static | x4457.86 | Crew.crew_load.fourth.upgrades.masterful_synthing.level | Crew (Materials Engineer) | **direct** | Current level 50. Player confirms static; Spliced Crew unlocks through Galaxy 5 Crew Supremacy Mastery, independently of Titan equipment. |
| 46 | Crew Mastery: Synth Mastery | Static | x5 | MasterySynth | Crew Mastery | **direct** | First distinct Synth Mastery upgrade, purchased 1. Player confirms static; Spliced Crew unlocks through Galaxy 5 Crew Supremacy Mastery, independently of Titan equipment. |
| 47 | Crew Mastery 2: Synth Mastery | Static | x5 | MasterySynth2 | Crew Mastery | **direct** | Second distinct Synth Mastery upgrade, purchased 1. Player confirms static; Spliced Crew unlocks through Galaxy 5 Crew Supremacy Mastery, independently of Titan equipment. |
| 48 | 15x Ingenuity: Ingenuity Synth Speed | Static | x15.41 | Crew.crew_load.*.stats.Ingenuity; FRIngenuity* | Crew/Research | **unresolved** | 15x group may be derived from multiple Ingenuity stats/bonuses, not a single saved level. Player confirms static; Spliced Crew unlocks through Galaxy 5 Crew Supremacy Mastery, independently of Titan equipment. |
| 49 | 4x Ingenuity: Ingenuity Savant | Static | x2.86 | Crew stats/upgrades; potential Ingenuity Savant source | Crew | **unresolved** | Four contributing effects not independently identified. Player confirms static; Spliced Crew unlocks through Galaxy 5 Crew Supremacy Mastery, independently of Titan equipment. |
| 50 | Spliced Materials Engineer: Enhanced Synthing | Variable (active Splicing upgrade) | x49.37 | Splice.crew_save.splice_second.aspects.Yttaldar.upgrade_levels.S2YSynth | Spliced Materials Engineer | **formula reconciled** | Supabase reference confirms key association and coefficient 0.0005, Yttaldar Total. Shared additive rank model 1+0.0005*YttaldarTotal*EngineerAlienPotency*R. Dec9 pre-switch screenshot total1008, potency1.9081293, R50 predicts x49.08485836 matching x49.08 extract. |
| 51 | Spliced Materials Engineer: Corrupt Synthing | Variable (active Splicing upgrade) | x62.18 | Splice.crew_save.splice_second.aspects.Yttaldar.upgrade_levels.S2YSynth2 | Spliced Materials Engineer | **formula reconciled** | Supabase reference confirms key association and coefficient 0.001, individual Corruption. Shared additive rank model 1+0.001*Corruption*EngineerAlienPotency*R. Dec9 pre-switch screenshot C683, potency1.9081293, R50 predicts x66.162615595 matching x66.16 extract. |
| 52 | 2x Splicing: Synth Adaptation | Mixed (1 static + 1 Titan) | x3.6 | Splice.crew_save.splice_second.adaptation_upgrades.S2ASynth.amount_have; S2ASynth2.amount_have (same parent) | Splicing | **grouped** | Archived Crew JSON confirms both keys. Player confirms original static x1.825 and +0.025 per level. Combined 1.825 × (1+0.025×Titan level); x3.65 implies Titan level 40 at that observation. Max Titan level and exact activation semantics pending. |
| 53 | 3x Splicing Humanity: Synth Support | Variable (2 pre-Titan optional + 1 Titan) | x15.63 | Humanity2Synth; Humanity5Synth; Humanity9Synth (player-confirmed keys; exact record path/purchase field pending) | Splicing Humanity | **grouped** | Player confirms each x2.5; first two are expected but not guaranteed at Titan entry. Keep all three conditional on purchase state; 2.5^n, n=0–3, matches x6.25 and x15.63 observations. |
| 54 | 19x Achievement: Synth Infinite Achievement | Mixed (17 static + Titan achievements) | x6.12 | Achievement milestones; no exact group mapping | Achievements | **unresolved** | Player confirms T17 Synth materials required for Titan Task List, guaranteeing first 17 contributions. Static 1.1^17; later factor 1.1^n, consistent with entry 17x x5.05 and later 19x x6.12. Exact save keys, achievement criteria and current maximum remain pending. |
| 55 | AI: AI Synth | Static (assumed) | x1.1 | AIAccSynth2 (candidate) | AI | **candidate** | Related AI Synth unlock exists; verify this exact x1.1 source. Static by player design decision; likely 20,000 AI accumulation reward, exact reward identity unconfirmed. |
| 56 | AI Fleet: AI Synth | Static (assumed) | x1.1 | AIAccSynth2 / FleetAIAccumulationUpgrades (candidate) | AI Fleet | **candidate** | Distinguish from ordinary AI Synth effect. Static by player design decision; likely Galaxy Fleet reward, exact identity unconfirmed. |
| 57 | 3x Reinforce: Reinforce Bonus | Static | x2500 | Reinforce records; provenance TBD | Reinforce | **unresolved** | Three group contributors pre-Titan/possibly cross-era; no verified three-key match. Player confirms all three Reinforce contributions static. |
| 58 | 4x Reinforce: Synth Speed | Static | x2.000e4 | R102SynthSpeed, R122SynthSpeed, R145Synth (candidate) | Reinforce | **unresolved** | Player confirms all four static. Sector 138 and 145 Reinforce rewards each x20 regular Synth Speed and x1.5 Alien Synth Speed Multiplier (separate target effects); known pair x400, remaining pair product x50 inferred from observed group x20000. Exact remaining factors and historical key identities pending; do not double count grouped subtotal. |
| 59 | Reinforce: Titan Building | Static | x4 | Reinforce5 / Titan entry state | Reinforce | **candidate** | Titan Building effect exists in tooltip, exact save key not established. Player confirms last Reinforce is required for Titan task list; static. |
| 60 | Reintegration: Reintegration | Titan era / variable | x2 | `R156Reintegration.amount_have` | Reintegration | **formula and key confirmed** | Sector155 milestone grants fixed x2 when amount_have=1, player-confirmed key and binary ownership field. No repeated multiplier per reset. |
| 61 | Fleet: Battle Clear Bonus | Static | x10.83 | FleetGalaxy*; other Fleet progression data | Fleet | **unresolved** | Galaxy4 Battle Clear bonus screenshot confirms x1.1 per distinct qualifying battle, 25 max; 1.1^25=10.83470594 matches observed x10.83. Static per prior player classification; exact saved battle selector pending. |
| 62 | Fleet Unstable: Unstable Synth Speed | Variable | x2006.67 | PlayerInfo.misc_stats.fleet_unstable_artifacts_gained (candidate) | Fleet Unstable | **unresolved** | Player-confirmed formula 0.1 × sqrt(Unstable Artifacts). Both Dec 7/8 exports have cumulative misc_stats value 1474024705.28007; resources_load.UnstableArtifact and resource_totals_gained_load.UnstableArtifact both zero. Predicted x3839.302938; same-save tooltip required to confirm candidate. Zero/minimum behavior pending. |
| 63 | 9x Fleet: Synth Speed | Mixed (7 static + 2 Titan) | x8139.55 | galaxy11_u21.amount_have; galaxy12_u11.amount_have; galaxy11AllArtifacts.amount_have; galaxy12AllArtifacts.amount_have | Fleet | **direct / grouped** | Player confirms seven static effects (rounded x1205.86), G11 Synth at row 2 column 1 (galaxy11_u21, +0.25/level max 5), G12 Synth at row 1 first occupied column (galaxy12_u11, +0.4/level max 5). Screenshot layout and single-level nodes validate row-first, occupied-column numbering. Both saved levels 5. Combined approx 1205.86×(1+0.25L11)×(1+0.4L12). Full flags guarantee max levels; baseline precision remains rounded. |
| 64 | Fleet: Void Energy Replacement | Static | x2 | FleetGalaxy* / galaxy bonuses | Fleet | **unresolved** | Void Energy Replacement source not mapped to exact node key. Player confirms static. |
| 65 | Fleet: Synth Plans | Static | x10 | FleetGalaxy* / galaxy bonuses | Fleet | **unresolved** | Synth Plans source not mapped to exact node key. Player confirms static. |

### Additional lines outside the historical 65-row inventory

The corrected equipped/current comparison also contains these Base contributions missing from the historical table; preserve the original 65-row numbering and track them here until the raw inventory is reconciled.

| Exact source | Equipped | Current | Titan runtime classification | Save mapping |
|---|---:|---:|---|---|
| Base: Base 3 Finalized | x1e9 | x1e9 | Static (player-confirmed) | Pending |
| Base: Synth Knowledge | x5 | x5 | Static (player-confirmed; Base 3 upgrade) | Pending |
| Base 7 Upgrade | absent | x4.01 | Titan era / variable (latest update) | Pending |
| Synth Shard XII | x4000 | replaced by XIV | Variable (board replacement, not additional permanent factor) | Pending |

## Verified state structures and database reuse

1. **Core Enhancer**: `CoreTitanSynthEnhancer5` exists with `amount_purchased=44` and `selected_nodes` milestones 20/40. Existing **`core_upgrade_cost_reference.core_upgrade_id=8`** owns its reference via `game_component_id=TitanSynthEnhancer`, `game_upgrade_prefix=CoreTitanSynthEnhancer`. Reuse its core reference instead of duplicating core levels/costs. The flat +0.04 and grouped multiplicative effects have separate effect records, not one formula.
2. **Compute**: `TitanComputeController.strata_growths.SGSynthSpeed` level **15360**, unlocked and visible in this newer save. The canonical source `compute.strata_growth.synth_speed` and Synth Speed effect already exist in `game_bonus_source_reference` and `game_bonus_effect_reference`; **update its missing game_save_key to `SGSynthSpeed`**.
3. **Synth modules**: `Modules.modules_load.SynthSpeeder` has `active:true,level:10,tier:2,removed:false,locked:false`. Activation and level/tier must both be resolved; the `SynthModuleArea.module_order` array is not the active-module state.
4. **Synth upgrades**: exactly nine existing `SynthSynthSpeed` records: no suffix and suffixes **2,3,4,5,6,7,8,12**. The grouped `9x Synth` name is **not** a source ID. The pre-Titan gate makes applicable normal Synth upgrades through T17 a completed Titan-entry baseline.
5. **Fixtures**: normal `FixtureSynthSpeed1/2/3` have `amount_purchased=35/45/25`, while **Titan Fixture Row 4** is **`FixtureTitanSynthSpeed1`** with level 33. Rows 1–3 form pre-Titan gate; Row 4 is Titan-era and mutable.
6. **Shards**: permanent slots `VoidDeviceArea.harmony_data.Permamanifest_shard` holds `manifest_shard_10`; `Permaflex_shard` holds `flex_shard_11`. Their permanent Key-slot unlock is pre-Titan, although actual resonance/effects are read from the equipped Shard state. Ordinary **Synth Shard XIV** in `ShardSlotBlue` requires the active **Red_Blue** edge for Red Synth Speed, plus independently earned Antumbra Dissonance. The tooltip's **×2.400e4 = ×1.60e4 × ×1.5** corresponds to two contributions from one Shard, not two Shard objects.
7. **Overdrive**: `od_synth` carries `active` and `highest_tier`; `ODSynthSpeed`, `ODSynthPassive`, `ODSynthTier` carry numeric progression. `effect_multiplier:1` is a game save field and **not** a verified bonus output.
8. **Crew**: current `Crew.crew_load.second.upgrades` holds Cyber Specialist `mathematical_materials` and `synth_enjoyer`; `Crew.crew_load.fourth.upgrades` holds Materials Engineer `steady_hand`, `coordinated_synthing`, and `masterful_synthing`. All five have level 50 in the newer save. Two `MasterySynth` records are separate.
9. **Splicing**: `Splice.crew_save.splice_second.aspects.Yttaldar.upgrade_levels` has both `S2YSynth:50` and `S2YSynth2:50`. Existing `crew_alien_aspect_upgrade_reference` has Enhanced Synthing and Corrupt Synthing rows for crew_id 2, but **both `game_save_key` values are null**. Do not guess which saved key maps to which reference row.
10. **Warp**: pre-Titan Warp `WarpSynthSpeed1…7`, `WarpSynthSpeedCapital1…5`, Oizys/Quirinus/Rumina are separate save records and **not present in the Titan-only `warp_nodes` reference**, by design. Post-Titan **SenectusSynthSpeed/SenectusSynthSpeed2** and **UllrSynthSpeed/UllrSynth2** already exist in `warp_nodes`; their player levels are held in `player_warp_nodes`. `UllrSynth2` target identity needs an additional tooltip test. Verminus Synth upgrades exist but were level zero and **are absent from the earlier 65-entry snapshot**, so do not inject them into that breakdown.
11. **Research**: new grouping evidence says `31x Research: Synth Speed` counts individual Research contributions. Latest save contains **26** `FRSynthSpeed*` records and **7** `FRTitanSynthSpeed*` records. These are **candidate families**, not yet the proven exact 31 items. Do not force a 26+5 membership to fit the label.
12. **Fleet/Reinforce**: these gameplay families include multiple records/galaxy nodes and mutable progression. The Titan entry gate fixes Fleet galaxies/artifacts through Galaxy 10 and specified pre-Titan Task List upgrades, but **does not make later Fleet/Unstable or Reintegration effects static by default**.

## Work remaining before formula seeding

- Link stable individual sources to the canonical Supabase table **only for directly identified save identities**; never mass-import one source per display label or one `Nx` aggregate as a source.
- Resolve **group membership** for Research 6x/31x, Residuum 3x, Ingenuity 15x/4x, Reinforce 3x/4x and Fleet 9x from discrete upgrade definitions.
- Identify **Powercells, Titan Utilities, base/reinforcement, AI and Fleet Unstable** state/effect keys.
- Add controlled before/after or exact aligned save + bonus breakdown tests for the **65** displayed observations, beginning with a flat Enhancer source, Compute Growth, Synth module, Titan Fixture, Warp Senectus and conditional Synth Shard effects.
- Produce explicit **known-source contribution with incomplete status** until all required factors, activation conditions and formulas are verified. Never substitute unknown contribution ×1 silently.

**No React/TypeScript code changes were made.**


## Supabase reconciliation seed: completed 2026-12-06

Following the crosswalk audit, added **24 individually identifiable source definitions** to `game_bonus_source_reference`, *not* 24 raw tooltip strings. Added source-to-Synth effects without claimed formulas, and updated the existing Compute Strata Synth Speed source from missing save key to the verified nested path:

```text
TitanComputeController.strata_growths.SGSynthSpeed
```

**Database verification:** overall shared references now hold **28 canonical sources** (including four previously seeded Compute Growth tracks) and **30 effects**. **27 effects target Synth Speed**, including **two independent Synth Shard XIV effects** (Red color-link and Antumbra Dissonance) and **two independent Titan Synth Enhancer effects** (flat and multiplied). **All 30 formula keys remain NULL**. **Four fixture identities** and **three reused `warp_nodes` references** confirmed. Neither player saves nor existing Warp, Crew or Core reference rows were modified.

**This is NOT a claim to have verified 27 numerical formulas.** Status `identified` means the state source path/identity is sufficiently grounded to hold a future effect; source-to-stat coefficients, conditional flags and regression alignment remain to be verified. More complex grouped labels remain crosswalk-only. The four Compute source labels all share `Compute Strata: Growth Upgrades` in the existing alias registry. Other observed UI aliases should be added only when their source identities have been fully resolved.

**Special care:** The table currently stores only the explicit source identifier for `overdrive.synth_active` (`od_synth`). Its calculation will also need `ODSynthSpeed` and `od_synth.active`, so one simple `game_save_key` field should not be mistaken for the entire dependency graph. Likewise, a shard source has multiple effects whose activation uses both `harmony_data` and `link_data_load`. Model those through domain resolvers, not custom one-off columns.

**Deferred identities:** Pre-Titan Synth's nine `SynthSynthSpeed*` records, many Research contributions and other grouped labels are now identified in the crosswalk but have **not** been bulk-inserted as canonical sources. Confirm each member's source definition and effect before inserting it to avoid redundant aliases and accidental double-counting.


## Player confirmation: activation, cap and Synth Enhancer rule (2026-12-07)

The exact rule and data-status updates for Core Synth Enhancer, Synth Speeder and Compute Growth are in [formula evidence](./synth-speed-formula-evidence.md). `SGSynthSpeed.active=false` means **not selected to gain new Growth levels**, not a disabled bonus. At eight completed Strata levels, the **cap** is ×20.2 (separate from the earned current bonus). Synth Speeder is toggleable (Tier2 Level10 ×9; Tier3 Level1 ×10.8). Titan Core Synth Enhancer gives +0.04 per level, five milestone levels 20/40/60/80/100, and a **mutually exclusive player toggle at 40** between Synth ×2 and Fixture Creation ×1.5. All other earned bonus families are permanent background contributions **except** Shards, Crew upgrades, Synth Modules, Reactor current-loop bonuses and installed Titan Core utilities. Supabase now stores the confirmed equations/conditions for Core milestones; the original aggregate x4 row is display-only. Avoid double-counting it.


### Exact level-40 milestone choice tokens (2026-12-07)

Player-confirmed fixture-choice save: `CoreTitanSynthEnhancer5.amount_purchased=44`, `selected_nodes["20.0"]="TitanSynthEnhancerMile11"`, **`selected_nodes["40.0"]="TitanSynthEnhancerMile22"` means Fixture Creation Speed ×1.5**. An earlier Synth-choice state used **`TitanSynthEnhancerMile21` for regular Synth Speed ×2**. This is an exclusive selection, not two simultaneous effects. At level 44, the +1.76 flat contribution and level-20 Synth ×2 are unchanged; the level-40 Synth ×2 is disabled in the Fixture configuration. Verify installed utility independently of upgrade selection. [Full comparison](./synth-speed-formula-evidence.md).


### Ullr/Verminus Synth Speed crosswalk resolved (2026-12-07)

User refreshed `warp_nodes` reference rows. `UllrSynthSpeed` (ID 10, skein 32) and `UllrSynth2` (ID 74, skein 512) both explicitly have `node_name = Synth Speed 1/2`, `max_level = 10`, `bonus_per_level = 0.2`. Hence earlier candidate row **2x Ullr: Synth Speed ×9** is now **two directly identified save identities** with reference-derived formula `1 + 0.2 × purchased_level`, giving ×3 each at L10 and ×9 grouped. Verminus counterparts `VerminusSynthSpeed` (ID 77, skein 32) and `VerminusSynthSpeed2` (ID 84, skein 512) share the same max and coefficient; they were missing from the historical screenshot and are modeled from current player purchase state, not added to the old observation. Supabase normalized each separate node as a source/effect. [Detailed audit](./synth-speed-formula-evidence.md).


### Critical Warp-era boundary: original Warp vs Tethered Warp (player clarification, 2026-12-07)

**Player-confirmed:** **Synth Improvement MK1–MK7 are ALL pre-Titan upgrades from the original, shared Warp upgrade tree.** They map to seven standalone save names `WarpSynthSpeed1` through `WarpSynthSpeed7`. **Do not add these seven original-tree upgrades to the Titan-oriented `warp_nodes` table** or treat them as located on a particular tether.

Warp Tethering starts around **sector/difficulty 126**, shifting subsequent Warp upgrades to **particular Warp locations** rather than the original global tree. The [wiki Warp Drive page](https://spaceidle.game-vault.net/wiki/Warp_Drive) lists MK1–MK7 in **Warp Upgrades** (original tree), and lists **Oizys** under Tether Warp Locations with **starting difficulty 126**. The wiki's unlock requirement is completing the Massive Warp upgrade tree and Galaxy 6 BB3. Distinguish **Oizys start difficulty 126** from a universal *sector 126 automatically unlocks Warp Tethering* condition; the player describes 126 as the start of the tethering era, not an unconditional exact unlock trigger.

For Synth Speed evaluation: aggregate original-Warp baseline MK1–MK7 separately from location-tethered Oizys/Quirinus/Rumina/Senectus/Ullr/Verminus sources. The original tree is a pre-Titan progression baseline for a Titan-focused calculator, whereas location-tethered node levels are stored and simulated per Warp location. Preserve the historical seven individual bonus rows, do not group them under Titan `warp_nodes` or merge their purchase levels with later node families.


### MK1–MK7 individually verified against wiki and actual save levels (2026-12-07)

The original [Warp Drive wiki — Warp Upgrades](https://spaceidle.game-vault.net/wiki/Warp_Drive) lists per-level **multiplicative powers**, not linear gains: MK1 ×1.1/level (max10), MK2 ×1.05/level (max25), MK3 ×1.05/level (max50), MK4 ×1.2/level (max10), MK5 ×1.05/level (max100), MK6 ×1.2/level (max25), MK7 ×2.5/level (max5). The player's full v0.90.2.3 save `WarpSynthSpeed1` … `WarpSynthSpeed7` has exact purchased levels `[10,25,50,10,100,25,5]`; all capped. Calculated individual powers match all seven rounded historical tooltip contributions **×2.59, ×3.39, ×11.47, ×6.19, ×131.5, ×95.4, ×97.66**, respectively. Together contribute **≈×7.640078904205432e8** at full precision. These *original pre-Titan Warp-tree* upgrades are NOT `warp_nodes` location-tethered upgrades. [Detailed calculations](./synth-speed-formula-evidence.md).


### Massive Warp Upgrades: Synth Improvement Capital 1–5 (player-confirmed 2026-12-07)

**Important category distinction:** The `5x Warp: Synth Improvement ×1.404e4` historical Synth Speed tooltip group maps to five saved `WarpSynthSpeedCapital1`–`WarpSynthSpeedCapital5` upgrades, which the player explicitly confirms belong to **pre-Titan Massive Warp Upgrades**, not later tethered Warp nodes. Original ordinary Warp `WarpSynthSpeed1`–`WarpSynthSpeed7` and **Massive Warp** `WarpSynthSpeedCapital1`–`WarpSynthSpeedCapital5` are two separate **pre-Titan non-location** source families. Oizys onward are location-tethered source families. For the calculator, neither ordinary nor Massive Warp should be inserted into the Titan `warp_nodes` reference or given Skein-node formulas by analogy. The combined ×1.404e4 is an **observed historic aggregate**, not a per-node formula or a fifth separate effect. Individual Massive Warp upgrade coefficients remain **unverified** pending definition review.


## Massive Warp Synth Improvement: wiki/source discrepancy (2026-12-07)

Player directed us to [wiki Massive Warp Upgrades](https://spaceidle.game-vault.net/wiki/Warp_Drive). Five rows named Synth Improvement appear there. In ascending dependency order:

| Capital save (positional crosswalk) | Saved/max level | Wiki wording | Wiki max multiplier |
|---|---:|---|---:|
| WarpSynthSpeedCapital1 | 50/50 | Synth Speed x1.1 (+1.1 Per Level) | x55 |
| WarpSynthSpeedCapital2 | 100/100 | Synth Speed x1.05 (+1.05 Per Level) | x105 |
| WarpSynthSpeedCapital3 | 100/100 | Synth Speed x1.05 (+1.05 Per Level) | x105 |
| WarpSynthSpeedCapital4 | 100/100 | Synth Speed x1.05 (+1.05 Per Level) | x105 |
| WarpSynthSpeedCapital5 | 25/25 | Synth Speed x1.1 (x1.1 Per Level) | x10.83 |

All five save records are at these level caps in the accessible Dec 6/7 private v0.90.2.3 exports. Note that the first FOUR wiki upgrades use ADDITIVE (+... Per Level) notation, while the fifth uses MULTIPLICATIVE (x... Per Level). Multiplying all five stated maximum factors gives **55 x 105^3 x 1.1^25 = x689,838,955.7243245**, whereas the older Synth Speed tooltip grouped **5x Warp: Synth Improvement x1.404e4**. The difference is approximately 49,134-fold, far too large for rounding. The matching numbered Capital save keys to repeated wiki names is currently a *positional inference*, not an independently demonstrated exact ID mapping.

**Outcome:** The wiki DOES have all five definitions, correcting prior documentation that claimed they were unavailable; however the grouped UI value cannot yet be independently reconciled with the wiki maxima. Do not promote the combined formula or silently seed incorrect static effects. Investigate in-game additive-vs-multiplicative aggregation and membership of the 5x grouped contributions. Pre-Titan Massive Warp remains distinct from both original MK1–MK7 and location tethered warp_nodes.


## CORRECTION: Massive Warp five-upgrade grouped multiplier SOLVED (2026-12-07, old-save in-game tooltips)

**This section supersedes the preceding unresolved discrepancy.** The player loaded an old save and examined the *current effect* on each of the five actual in-game Massive Warp Synth Improvement upgrades: **first four each show Synth Speed ×6; final one shows ×10.8347**. Consequently:

```text
(6 * 6 * 6 * 6) * (1.1 ^ 25)
= 1296 * 10.8347059434
= 14041.7789026314
= 1.40417789026314e4 -> UI ×1.404e4
```

**The earlier factor x689,838,955 calculation was WRONG for in-game effective modifiers.** Wiki entries `x55`/`x105` came from multiplying the wiki's displayed x1.1/x1.05 by purchased levels, but **actual in-game first-four effects are ×6**. At the saved maximum levels from the adjacent analysis, the natural candidate for their per-level scaling is:

| Saved Capital key (positional name assignment) | Saved level | User-observed current effect | Formula candidate |
|---|---:|---:|---|
| `WarpSynthSpeedCapital1` | 50 | ×6 | `1 + 50 * (1.1 - 1) = 6` |
| `WarpSynthSpeedCapital2` | 100 | ×6 | `1 + 100 * (1.05 - 1) = 6` |
| `WarpSynthSpeedCapital3` | 100 | ×6 | `1 + 100 * (1.05 - 1) = 6` |
| `WarpSynthSpeedCapital4` | 100 | ×6 | `1 + 100 * (1.05 - 1) = 6` |
| `WarpSynthSpeedCapital5` | 25 | ×10.8347 | `1.1 ^ 25 = 10.8347059434` |

**Verification strength:** all five **maximum-level current-effect values** player-confirmed, their **combined group** exactly reproduces older breakdown to displayed precision. The first four `1+(factor-1)*level` linear-from-1 formula forms are still **inferred** from endpoint values and wiki increments; a second nonmax level would confirm progression and base handling. The final geometric scaling `1.1^level` is supported by wiki and displayed 25-level endpoint. Never treat the wiki's `x55`/`x105` as actual bonuses or introduce an extra grouped ×1.404e4 bonus in addition to the five individual sources. This is a **pre-Titan Massive Warp** family, not tethered `warp_nodes`.


## AUTHORITATIVE CORRECTION: Massive Warp Synth Improvement formulas (player, 2026-12-07)

**Supersedes the earlier wiki discrepancy and 'formula candidate' caveats above.** The player has explicitly supplied the actual game formula for each of five Massive Warp Synth Improvement upgrades. The **wiki's first-four scaling notation is incorrect**; in-game current-effect readings on an old save independently confirm each first-four factor is **×6** and fifth **×10.8347**, with historic grouped Synth Speed tooltip **×1.404e4**. These are distinct pre-Titan **Massive Warp** upgrades, not location-tethered `warp_nodes`.

| Save name | Formula at purchased level L | Current max-level calculation | Verified max bonus |
|---|---|---|---|
| `WarpSynthSpeedCapital1` | `1 + 0.1 * L` | `1 + 0.1 * 50` | ×6 |
| `WarpSynthSpeedCapital2` | `1 + 0.05 * L` | `1 + 0.05 * 100` | ×6 |
| `WarpSynthSpeedCapital3` | `1 + 0.05 * L` | `1 + 0.05 * 100` | ×6 |
| `WarpSynthSpeedCapital4` | `1 + 0.05 * L` | `1 + 0.05 * 100` | ×6 |
| `WarpSynthSpeedCapital5` | `1.1 ^ L` | `1.1 ^ 25` | ×10.8347059434 |

**Group at max:** `6^4 * 1.1^25 = 14041.7789026`, shown in-game as `5x Warp: Synth Improvement ×1.404e4`. The first four use the linear **increase above a base of ×1**, while fifth uses compounding. Do not substitute wiki's ×55 or ×105 interpretations; do not double-count the group's displayed ×1.404e4 as a sixth effect. The individual equation rules are **explicitly player-confirmed** and the max endpoint and group product match the in-game display. An intermediate-level independent regression test remains worthwhile, but isn't a reason to ignore confirmed formula definitions.

**Supabase:** Created five separate `game_bonus_source_reference` original Massive Warp sources and five `game_bonus_effect_reference` Synth Speed effects. Effects 1–4 use `one_plus_rate_times_level` with per-level rates 0.1/0.05, effect 5 uses `power_from_level` with `factor_per_level=1.1`, with their individual max levels and `amount_purchased` as saved level field. Each effect is marked verified to player-confirmed/game-observed endpoint; none inserted in `warp_nodes` and no player saves or TS/React application code changed.


## Fixture Synth Speed rows 1–4: exponential rule verified (2026-12-07)

**Evidence:** four `amount_purchased` values directly decoded from player's full private **v0.90.2.3** save `Pasted text(20261207-143202).txt`, compared with individually displayed contributions in the older 65-entry [Synth Speed breakdown](../../bonuses/Synth/synth-speed.md). All four independently match `1.2 ^ amount_purchased` to UI display precision. The two snapshots were not simultaneous; the source levels are observed and the historical factor values agree, but this alone does not prove that all levels were unchanged at the earlier instant.

| Fixture row | Save name | Saved level | Calculated `1.2^level` | Historical displayed multiplier |
|---|---|---:|---:|---:|
| 1 | `FixtureSynthSpeed1` | 35 | 590.6682291542425 | ×590.67 |
| 2 | `FixtureSynthSpeed2` | 45 | 3657.261988008831 | ×3657.26 |
| 3 | `FixtureSynthSpeed3` | 25 | 95.39621664406893 | ×95.4 |
| 4 | **`FixtureTitanSynthSpeed1`** | 33 | 410.1862702460017 | ×410.19 |

**Combined product** `1.2^(35+45+25+33)=1.2^138 = 84530211298.08649` (**×8.453e10**). The four source effects must be multiplied separately (or equivalently exponentiated by the sum of their levels), with **no extra grouped effect**. Row 4 belongs to the **Titan-era** fixture family; the first three have older `FixtureSynthSpeed*` keys. Do **not** invent `FixtureSynthSpeed4`.

**Supabase verified:** Existing source identities remain unchanged; set the four `game_bonus_effect_reference` rows to `formula_key=power_from_level`, `formula_parameters={"factor_per_level":"1.2","level_field":"amount_purchased"}`, `verification_status=verified`. This reconciles four source factors, not the full overall Synth Speed ×1.13e162. No player saves or React/TypeScript code changed.


### Synth Overdrive passive and tier effects: formula reconciliation (2026-12-07)

[Wiki Reactor / Overdrives](https://spaceidle.game-vault.net/wiki/Overdrive) specifies Synth Passive +0.02× per earned tier-0 passive and Synth Tier Bonus ×2/tier. Fully decoded private v0.90.2.3 export yields `ODSynthPassive.amount_purchased = 1.1111111111111111e21`, `ODSynthTier.amount_purchased = 20`, `od_synth.highest_tier=20`, `od_synth.active=true`. Compute direct passive factor `1+0.02×1.1111111111111111e21 ≈ 2.222222222222222e19` (UI ×2.22e19); tier factor `2^20=1048576` (UI ×1.05e6). No extra tier multiplier should be imposed on the enormous already-accumulated passive save value. This corrects earlier unresolved formula statuses for crosswalk entries #19–20. Wiki also says at Tier 20 charging ends and active effect becomes **permanent**, so `charging=false` is not an off-switch. Supabase effect formula metadata verified and updated. [Details](./synth-speed-formula-evidence.md).


## Original Warp Materials Improvement (two purchases): ×10.13 group matched (2026-12-07)

The **original pre-Titan global Warp Upgrade tree** contains **two** differently scaled Materials Improvement purchases, save keys `WarpMaterials1` and `WarpMaterials2`. Both are `amount_purchased=4` in the player's private v0.90.2.3 save from **2026-12-07 17:42**. The historical Synth Speed breakdown groups these as `2x Warp: Materials Improvement ×10.13`.

| Save key | Current level | Inferred formula | Calculated factor |
|---|---:|---|---:|
| `WarpMaterials1` | 4/4 | `1 + 0.25 * L` | ×2 |
| `WarpMaterials2` | 4/4 | `1.5 ^ L` | ×5.0625 |

**Combined:** `(1+0.25*4) * 1.5^4 = 2 * 5.0625 = 10.125`, which rounds to the historic **×10.13**. The [wiki Warp Drive original upgrades table](https://spaceidle.game-vault.net/wiki/Warp_Drive) labels the two rows Materials Improvement and describes ×1.25 or ×1.5 per level, but its notation/total-effect column may conflate additive and compounding interpretations; do not assume displayed ×5 / ×5.06 are correct effect contributions to the observed Synth Speed grouping. This source family must **not** be inserted in location-tethered `warp_nodes`.

**Verification scope:** Paired candidate formulas reproduce the game's combined tooltip factor to UI precision and fit both save levels. **Individual current-effect tooltips at another level were not captured**, so the curves and attribution have **identified/candidate** status rather than fully verified. The older Synth Speed tooltip is not timestamp-aligned with the later save. **Supabase:** created two canonical `game_bonus_source_reference` entries and two separate `game_bonus_effect_reference` entries with `one_plus_rate_times_level` (rate .25) and `power_from_level` (factor 1.5); both remain status `identified`. No player saves or React/TypeScript were modified.


## Original Warp Materials Improvements: PLAYER VERIFIED individual effects (2026-12-07)

**This supersedes the previous 'candidate/identified' status for both Synth Speed formula rows.** The player loaded an **old save** and inspected the **actual Current Effect** on **both** distinct original Warp Materials Improvement upgrades at max level 4/4 (not the wiki's theoretical total-effect text):

| Upgrade | Saved key | General scaling | Salvage Amount Multiplier at L4 | Compute Speed at L4 | Synth Speed at L4 |
|---|---|---|---:|---:|---:|
| Materials Improvement 1 | `WarpMaterials1` | `1 + 0.25 * L` | ×2 | ×2 | ×2 |
| Materials Improvement 2 | `WarpMaterials2` | `1.5 ^ L` | ×5.0625 | ×5.0625 | ×5.0625 |

**Both bonuses apply to all THREE independent stat targets.** Each individual stat receives the multiplied combined effect `(1+0.25*4)*1.5^4 = 10.125`, which the historic Synth Speed tooltip displays as `2x Warp: Materials Improvement ×10.13`. The wiki incorrectly gives **×5** for Materials Improvement 1's at-cap effect. Player-confirmed actual in-game Current Effect **×2** supersedes the wiki; the wiki's second maximum **×5.06** is rounded correctly.

**Data-model guidance:** two *upgrade sources* and three target effects for each (total six source-to-stat effects), not six upgrades. They belong to the **original pre-Titan Warp tree**, NOT tethered `warp_nodes`. Precise canonical Salvage Amount and Compute Speed stat codes are NOT yet established in Supabase; do not silently equate Compute Speed with Compute Throughput, nor create a made-up Salvage stat. Preserve these two additionally verified stat targets as documented future effect-reference work.

**Supabase:** Updated two `game_bonus_source_reference` entries and the two already existing Synth Speed `game_bonus_effect_reference` rows to `verification_status='verified'`, recording user old-save measurements and game-vs-wiki discrepancy. No new Salvage/Compute effect rows until their stat identities are grounded. No player saves or React/TypeScript files changed.


## Reactor Synth Speed: legacy `PowerSynthBoost.on` interpretation corrected (2026-12-07)

**Player's hypothesis:** `PowerSynthBoost.on=false` likely belongs to the earlier manually toggled, purchased-Max boost system, rather than proving that its late-game Synth Speed benefit is disabled. **This supersedes the prior inference that false = no Synth bonus.**

**Direct wiki references:** [Reactor: Uncapped Power Boosts](https://spaceidle.game-vault.net/wiki/Reactor) says Base 4 upgrade fixes all non-Engine boost maximum levels to **999** and unlocks milestone scaling, with Synth Speed at **×7.25e8** for max 999 with 1e90+ Max Void Power. [Capital Gameplay: Massive Reactor](https://spaceidle.game-vault.net/wiki/Capital_Gameplay) says the Massive Reactor does not require Void Power to maintain all seven boosts: they **sustain at max level**. Thus after Massive Reactor, ordinary manual toggles should **not** be assumed authoritative for whether the bonus applies.

**Raw decoded private v0.90.2.3 export**, `Pasted text(20261207-174252).txt`, confirms:

| Save key | Saved fields / meaning |
|---|---|
| `Base4ReactorUncap` | `amount_purchased=1`; Base 4 Uncapped Power Boosts bought |
| `MassiveReactor` | `amount_purchased=1`; later Massive Reactor bought |
| `PowerSynthBoost` | `on=false`, `amount_have=1.0`, `max_level=999.0` |
| `PowerComputeBoost`, `PowerSalvageBoost`, `PowerResearchBoost`, `PowerDamageBoost`, `PowerMaxShieldBoost` | **also** `on=false`, `amount_have=1.0`, `max_level=999.0` |
| `PowerEngineBoost` | `on=false`, `amount_have=30`, `max_level=30`; Engine excluded from uncap |
| `ReactorArea` | `auto_buying=true`, `auto_power_manage=false`; these do not independently prove boost activation |

**Interpretation:** All seven false flags in a purchased Massive Reactor save are consistent with **legacy on/off state having been superseded**, not with all seven game stat bonuses being inactive. The save's `amount_have=1` is also **not** evidence that the *effective* sustained level is 1 in the later Massive Reactor phase. It is unsafe to rely on `on` or `amount_have` alone, or to take `max_level=999` as proof of the **1e90 Max Void Power milestone**. The historical Synth tooltip did display `Reactor: Massive Reactor ×7.25e8`; this matches the wiki's max-level/milestone Synth example but the actual effective game scaling and Max Void Power state are not yet proven from this newest snapshot.

**Design decision:** Build the Reactor bonus resolver using **progression state** (purchased `Base4ReactorUncap` and `MassiveReactor`), relevant boost level semantics and **Max Void Power milestones**, with separate legacy/pre-Massive logic for manual on/off and selectable active levels. Do not use `PowerSynthBoost.on=false` to disable Synth Speed after Massive Reactor. Do not mark an exact current multiplier verified until checking the in-game Reactor effect or the effective tier and Max Void Power. The current Supabase `reactor.massive_reactor` Synth effect remains `identified` with no formula encoded. No player saves or React/TypeScript changed.


### Reactor `amount_have` semantic correction (player observation, 2026-12-07)

Player observes that `amount_have` in many game-save records behaves like a **present/acquired/active availability indicator**, not an upgrade's purchased level. For `PowerSynthBoost`, the late-game snapshot `amount_have=1`, `max_level=999`, `on=false` alongside both `Base4ReactorUncap.amount_purchased=1` and `MassiveReactor.amount_purchased=1` supports that interpretation. **Do not treat `PowerSynthBoost.amount_have=1` as effective boost level 1** or use `on=false` as a late-game disabled status. The wiki's Massive Reactor progression sustains all boosts at max without ongoing Void Power maintenance. Formula evaluator should resolve effective boost state from progression/milestones rather than these fields in isolation.

**Scope warning:** `amount_have` is **not globally Boolean**: the same save has `PowerEngineBoost.amount_have=30`, `max_level=30`. Field meaning is record-specific; avoid a universal import normalizer that converts all `amount_have` to Boolean or level. For Synth specifically, *acquired/active marker* remains a strong **working interpretation**, not a proven source-code mapping. Keep exact Reactor Synth formula/×7.25e8 current-effect validation open until the relevant milestone/effective-level source is checked.


### Era classification correction: Reactor and Overdrives are PRE-TITAN (player, 2026-12-07)

The **Massive Reactor**, Reactor **Overdrives** (including Synth Active, Synth Passive and Synth Tier Bonus), and the underlying Reactor boost system are **pre-Titan progression systems**. Their bonuses can still be visible in Titan-era Synth Speed breakdowns, but **being active during Titan progression does not make their unlock era Titan**. This supersedes any prior language implying Massive Reactor or Overdrives are Titan systems. The `era_class` of canonical source records `reactor.massive_reactor`, `overdrive.synth_active`, `overdrive.synth_passive`, `overdrive.synth_tier` was set to `pre_titan` in Supabase (SQL verified). Maintain distinction between source *unlock era* and *continued application of its effect*. No effect formulas or player saves were modified.


## ARCHITECTURAL OVERRIDE: pre-Titan bonuses are static baseline (player decision, 2026-12-07)

**Authoritative calculator requirement:** For players using the **Titan Calculator**, **EVERY bonus originating from the pre-Titan era has the same fixed effective value across all such players**. Treat these effects as **shared static constants** and store them in **Supabase as source of record**. Their individual player-side unlock levels, boost toggles, `amount_have`, Resonance-like runtime state, and per-level formulas **are NOT calculator inputs for pre-Titan-origin contributions**. This applies to original Warp and Massive Warp, pre-Titan Reactor/Massive Reactor/Overdrives, and all other confirmed pre-Titan source families. Era is the source unlock origin, not the current save's sector or when the bonus happens to show in the tooltip.

**Synth Speed computation:** multiply **one shared pre-Titan Synth Speed aggregate** (derived from individually stored static effects, or a curated static aggregate once reconciled) with the *actually variable* Titan/player factors. Preserve the global stat's flat-then-product aggregation semantics: do not blindly multiply the whole final stat if some additive pre-Titan effects modify base before multiplicative contributions. Store stat effect scope and aggregation in reference metadata. **Never add both individual sources and their grouped tooltip aggregate**. Source provenance/formula measurements in earlier sections remain useful as **historical evidence / static value validation**, NOT a requirement to implement runtime pre-Titan level calculators.

**Scope:** This is the Titan Calculator baseline assumption: all eligible Titan-stage players have completed pre-Titan progression relevant to the static baseline. If the product later supports an early/pre-Titan simulator, it would need a separate explicitly selected mode, rather than weakening the fixed Titan baseline. We do NOT need to establish the current `PowerSynthBoost.on`, `amount_have`, 999 cap, individual player Massive Reactor milestone or per-user Overdrive levels to use their **fixed pre-Titan Synth Speed bonuses** in the Titan Calculator. Stop spending Synth Speed investigation effort reconstructing formulas for these pre-Titan sources; instead capture **shared validated effective values** and focus reverse engineering on Titan-era variable sources.

**Implementation boundary:** Supabase owns the static values. No React/TypeScript files should be modified by the assistant; user will implement fetching/applying static factors manually. No changes to player saves or user-state records. Prior candidate/verified source formulas and wiki notes are retained solely for documentation, but the calculator architecture no longer depends upon them.


## Clarification: complete bonus inventory vs Titan-era variability (2026-12-07)

**Player clarification / authoritative model:** The game's final-stat bonus breakdown lists **all bonuses from the very beginning of progression**. An entry appearing in a Titan-era screenshot or save does **not** identify it as a Titan-era source or prove that it can change during Titan progression. **Only a select subset of bonuses actually changes during the Titan era**.

There are **two distinct axes**, and they must not be conflated:

1. **Source origin/unlock era**: pre-Titan versus Titan, etc. This is historical/game-system metadata.
2. **Effective-value behavior during the Titan Calculator's supported progression**: **fixed** (same value for every eligible Titan player) versus **variable** (depends on player state and Titan progression).

**Runtime selection rule:** include every contributing bonus in the final stat, but **evaluate dynamically only the small subset verified to vary during the Titan era**. Everything else uses the Supabase-backed shared fixed value, independent of where the source first appeared in the bonus list. In particular, *all pre-Titan-origin bonuses are static for eligible Titan players*, but **a source introduced during Titan is not automatically dynamic**. Prefer an explicit per-effect `varies_during_titan` classification (or equivalent) with evidence; do not derive it solely from `era_class`, source name, UI tooltip presence, or whether a save contains a value.

**Aggregation caution:** static and dynamic contributions still follow the stat's established flat-then-product rules; avoid double-counting a tooltip's grouped subtotal and its individual effects. Preserve complete source visibility/explainability even where the calculator uses a constant. Keep uncertain classifications pending evidence rather than guessing player-dependent behavior.

This supersedes earlier shorthand that partitioned bonuses simply into “pre-Titan static” vs “Titan dynamic.” That shorthand was incomplete.


## AUTHORITATIVE CORRECTION: true Titan-equipped baseline (2026-12-07)

**Supersedes the preceding section**, which misidentified a screenshot taken after **UNLOCKING** (not equipping) Titan as a freshly equipped baseline.

**Correct immediately EQUIPPED Titan breakdown:** Synth Speed **1.13e144**, base 1, **NO flat additions**, multiplicative subtotal **1.13e144**. At this exact moment, **Ship: Titan Utilities ×5.40e7 is already present** and **Ship: Capital Utilities ×37 is absent**. There are also NO Systems Enhancer Core ×3, Synth Booster Core ×8, flat +3.03, or Veil Piercer Siphoning ×1.52e4 effects in the truly equipped export. Those belong to the prior, unlocked-but-not-equipped vessel snapshot. The coincidentally nearly identical total does not mean unchanged contributing factors.

**Against current ×1.37e162:** changed observed groups Research Synth Speed 26×330.87→31×1009.74; Residuum 2×40.85→3×151.69; Splicing Adaptation 1×1.825→2×3.65; Splicing Humanity 2×6.25→3×15.63; Achievements 17×5.05→19×6.12; Fleet Unstable ×225.53→×2006.67; Fleet Synth Speed 7×1205.86→9×8139.55; Powercell 1×23.3→2×516.94; Shard XII ×4000→Shard XIV (2x) ×24000; initially NO Core flat/multipliers→later Synth Enhancer Core flat +1.76 and 2x Core ×4. **Titan Utilities ×5.40e7 is UNCHANGED**, so do NOT include as a newly appearing factor.

**Current-only entries** Compute Strata ×20.2, Antum Concentrate ×1.94872, Synth Speeder module ×9, Fixture Row4 ×410.19, Base7 ×4.01, Senectus ×6.25, Ullr ×9, Spliced Materials Engineer Enhanced ×48.61 / Corrupt ×63.03, Reintegration ×2. Do not equate 'newly appears' with 'continuous per-player formula'; verify unlock or configuration.

**Unchanged both endpoints** original 9x Synth ×30.9, Alien Integration ×8, original Fixture1–3, all earlier Warp/Reactor/Overdrive fixed contributions, named Crew five ×2229.43/×13400/×3343.64/×3343.64/×4457.86, both Mastery ×5, Ingenuity ×15.41/×2.86, and other established baseline factors. See [formula evidence](./synth-speed-formula-evidence.md) for exhaustive corrected comparison.

No Supabase bonus values, player saves, or React/TS code modified.


## Player-confirmed screenshot: innate Ship "Titan Utilities" vs equipable Titan utility components (2026-12-07)

**Critical homonym disambiguation:** The tooltip family **`Ship: Titan Utilities` is NOT the three distinct equipment utility component types available after sector 150.** User provided TWO screenshots from a freshly equipped Titan showing separate hover tooltips.

**Screenshot 1**, vessel tooltip heading `Titan Utilities`, states **"Veil Piercer and all Utility Cores are now innate."** Its bonuses include **Synth Speed ×5.40e7**, Fixture Creation Speed ×2.62e4, Research ×4, Focused Research ×9457, Shard Drop ×3, Applied Research ×1429, Fundamental Research ×1429, multiple materials gains, Overdrive Charge Speed ×5.31e4, etc. The Titan vessel has an **empty Utility 1 slot in the same screenshot**. This proves the ×5.40e7 Synth Speed line is from **innate carried-forward pre-Titan ship progression**, not from any equipped Titan utility component. The true immediately equipped Titan Synth tooltip already includes `Ship: Titan Utilities ×5.40e7`, and the player's current later tooltip shows the **same** ×5.40e7.

**Screenshot 2**, separately headed `Titan Systems`, shows Retrofic Lost Recuperation +0.75, Capital Resource Gain +2.85e19, Applied Research ×2e16, Fundamental Research ×2e16; **no Synth Speed contribution in this tooltip**. Do not merge `Titan Systems` and `Titan Utilities`.

**Calculator rules:** 
- Model **innate inherited Ship: Titan Utilities Synth Speed ×5.40e7** as a **shared fixed stat effect**, attached to the Titan vessel's built-in inherited prior-ship utilities. This stat is explicitly in the baseline at Titan equipment.
- Model unlockable **equippable Titan utility component types** separately as component/equipment data whose presence, choice, and upgrades can vary by player and sector. The 3 utility *types* are not 3 guaranteed equipped slots: Titan may have empty utility slots, as screenshot demonstrates.
- Never gate, remove, or scale the **innate** ×5.40e7 with `player_titan_components`, utility slots, equipped utility IDs, purchased levels, or sector 150+ utility type unlocks. Do not count it twice as innate and equipment contribution.
- Do not misclassify `Ship: Titan Utilities` as variable merely because of its name or the existence of Titan Utility 1/2 component slots.
- **Metadata nuance:** this source is *displayed as a Titan innate vessel bonus* but its value is inherited from **pre-Titan Veil Piercer / Utility Core progression**; keep UI/source label separate from effect-value origin / Titan-period variability.

**Evidence:** player-supplied screenshots uploaded 2026-12-07, and immediately equipped/current complete Synth Speed tooltip exports. This overrides any past shorthand treating `Ship: Titan Utilities` as a selectable component or upgrade-level calculation. No React/TypeScript or player saves changed.


## Player classification review and sector unlock evidence (2026-12-07)

Player confirms static Alien Integration, Manifest X/Flex XI, Improved Synthing, all original Crew/Mastery/Ingenuity rows 41–49, Reinforce bonuses and Titan Building, Fleet Battle Clear (Galaxy 4), Void Energy Replacement, Synth Plans, Base 3 Finalized and Base 3 Synth Knowledge. Spliced Crew is enabled by the Galaxy 5 Crew Supremacy Mastery upgrade, not by equipping Titan. Static classification of rows 41–49 is retained on player confirmation. AI Synth and AI Fleet Synth are approved static assumptions; likely 20,000 AI points and Galaxy reward respectively, not verified reward identities. Fleet Synth Speed is mixed: seven fixed Galaxy 1–10 effects at entry x1205.86, two later effects in the nine-source group; preserve separation. Tier XIII begins Titan shard drops, but entry players still use Tier XII; live board is mutable. Antum Concentrate, Synth Speeder, Fixture 4 and Base 7 are confirmed Titan-era sources by player. Base 7 is a recent update addition.

[Sector Unlocks wiki](https://spaceidle.game-vault.net/wiki/Unlocks#Sector_150+_Unlocks) supports the era boundary: Titan/Compute Strata and additional fixture, powercell, research, Residuum, Splicing and achievement content at 150; Senectus 151; Antum Concentrate recipe 154; Reintegration 156 (shifted-region requirements); Galaxy 11 at 151 after R156+; Ullr 164. Wiki lists Crew Splicing earlier (117/G5 artifact), so Titan-era variable Splicing contributions are not proof the whole system originated in Titan. Do not infer unlisted later unlocks from the incomplete wiki table. No exact constants, DB schema, player saves or app code changed.


### Fundamental Research group separation (2026-12-07)

Player confirms 26 Capital Fundamental Research and 7 Titan Fundamental Research Synth Speed upgrades, each multiplicative x1.25. Static Capital factor = `1.25^26` (330.8722450212111); Titan factor = `1.25^n`, n=0–7 completed Titan contributions; maximum 4.76837158203125. Combined cap `1.25^33` = 1577.7218104420235. Historical 31x group = `1.25^31` = 1009.7419586828951 (5 Titan contributions), matching displayed x1009.74. Do not apply grouped total in addition to individual effects. Titan keys `FRTitanSynthSpeed1` through `FRTitanSynthSpeed7` are player-confirmed. Capital individual keys and completion field semantics remain to be verified. No DB/player/app changes.


### Residuum Synth Speed group separation (2026-12-07)

Player-confirmed source keys and per-level exponential factors (all maximum level 5):

| Save key | Titan runtime classification | Formula | Maximum factor |
|---|---|---|---:|
| `WRSynthSpeed1` | Static | 1.4^L | 5.37824 |
| `WRSynthSpeed3` | Static | 1.5^L | 7.59375 |
| `WRTitanSynthSpeed6` | Titan era / variable | 1.3^L | 3.71293 |
| `WRTitanSynthSpeed8` | Titan era / variable | 1.3^L | 3.71293 |

Static factor = 40.84100999999998; one maxed Titan source gives 151.63981125929996; maximum Titan-only factor = 13.785849184900005; combined maximum = 563.0280044189927. Entry tooltip x40.85 and historical 3x x151.69 are close to these predictions but not exact rounding matches; do not claim exact reconciliation or identify which Titan key contributed from the aggregate alone. Preserve exact player-provided formulas and investigate discrepancy if needed. No database or application changes.


### Powercell Synth Speed separation (2026-12-07)

Player confirms Capital Synth Speed x1.3 per level, 12 fixed baseline loops; Titan x1.2 per level, possible current maximum 19 (unverified). Dec 7 private export `Pasted text(20261207-234332).txt` decoded directly: `ReactorController.current_ship_class=3`, `max_loops_achieved={"2":12,"3":17}`, `powercells_locked=false`, `powercells_save_order={"2":["cell1","cell2","cell3"],"3":["titan_cell1","titan_cell2","titan_cell3","titan_cell4"]}`. [Reactor wiki](https://spaceidle.game-vault.net/wiki/Reactor#Powercells) corroborates first Capital and Titan cells; Titan Cell 1 effects per active level: Veil Fragment Gain x1.1, Synth Speed x1.2, Warp Discharge Speed x1.05, Titan Damage and Max Shields each x1.25. Capital entry task requires loop 12. Static 1.3^12 = 23.29808512248101. Titan factor 1.2^L where L is effective active Synth Speed level, not necessarily saved baseline loops: wiki says one additional level may activate/deactivate based on generic Overdrive Charge Speed and cell order. Baseline loops are retained; partial-loop thresholds must be modeled separately. Predicted combined factors at 16/17 effective levels 430.74492015433725 / 516.8939041852046 versus historical 430.78 / 516.94 (small discrepancies; not exact matches). Do not cap at 19 without evidence. No database or application changes.


### Partial Powercell loop confirmation (2026-12-08 UTC)

Player confirms 17 completed Titan loops and active 18th Synth Speed upgrade within partially completed loop 18. Directly decoded private export `Pasted text(20261208-050805).txt`, version 0.90.2.3, confirms `ReactorController.max_loops_achieved={"2":12,"3":17}`, `current_ship_class=3`, `powercells_locked=false`, and unchanged class 3 order `titan_cell1`, `titan_cell2`, `titan_cell3`, `titan_cell4`. Thus effective Synth Speed level 18 is player-confirmed while stored baseline remains 17; the ReactorController record does not store an independent effective cell level. Predicted Titan multiplier `1.2^18=26.623333280885227`; combined `1.3^12*1.2^18=620.2726850222456` (not a measured tooltip). Exact partial-loop activation thresholds and possible maximum loop 19 remain unverified. No raw save committed, SQL or app changes.


### Splicing runtime classification clarification (2026-12-07)

Player confirms Splicing exists in Capital, but its allocated rank-point upgrades are real-time on/off effects, appearing in bonuses only when the crew member is active and rank points are allocated to the upgrade. These effects are variable even if their system predates Titan. For Spliced Materials Engineer the confirmed key pair is `Splice.crew_save.splice_second.aspects.Yttaldar.upgrade_levels.S2YSynth` and `S2YSynth2`. Rows 50–51 are therefore variable rather than Titan-unlock candidates. The exact individual name-to-key pairing and magnitude formulas remain unverified; do not infer those from ordering alone. This evidence does not identify the separate grouped row 52 `Splicing: Synth Adaptation` contributors or establish their activation rules. No SQL/player/application changes.


### Synth Adaptation and Humanity support reconciliation (2026-12-08)

Archived `savegames/usi_spliced_crew_full.json` establishes `crew_save.splice_second.adaptation_upgrades.S2ASynth` (`amount_have=33`, `active=false`) and `S2ASynth2` (`amount_have=31`, `active=true`) in the Splice record. Player confirms +0.025 per adaptation level and original contribution static. Fixed baseline = 1+0.025×33 = 1.825; later multiplier = 1+0.025×L. Combined x3.65 implies L=40 in that tooltip, not necessarily the archived save's level or a verified cap. `active` likely identifies current training, not effect activation; exact semantics remain pending. Player confirms Humanity2Synth, Humanity5Synth, Humanity9Synth each x2.5; first two pre-Titan purchases expected but not guaranteed. Architectural decision: all three conditional on purchase state, not included in universal fixed baseline. Combined factor 2.5^n, n=0–3; 2 purchases x6.25, 3 x15.625 (display x15.63). Exact Humanity record paths/purchase fields still need inspection. No SQL or application changes.


### Fleet artifact save reconciliation (2026-12-08)

Player confirms `galaxy1AllArtifacts` through `galaxy12AllArtifacts` guarantee completion and all artifact upgrades purchased. Direct inspection of private v0.90.2.3 December 7 and 8 exports confirms all twelve records have `amount_have=1`. Each regular Galaxy resource is stored under `PlayerInfo.resources_load.galaxyNArtifact` (unspent) and `PlayerInfo.resource_totals_gained_load.galaxyNArtifact` (cumulative earned). Both exports have zero unspent for G1–13, and cumulative G1–12 values respectively 148, 812, 3824, 23234, 50034, 258758, 12588, 21253, 32741, 29993, 53323, 58926; G13 zero. G11 has 15 and G12 has 17 standalone upgrade records `galaxy11_u*` / `galaxy12_u*` with `amount_have` and `amount_next_reinforce`; 5-level and 1-level records present. Specific Synth Speed positions cannot be isolated from these fully completed saves alone. G11 +0.25 per level (max 5), G12 +0.4 per level (max 5) confirmed by player. Full flags permit max-level shortcut; otherwise resolve specific upgrade levels, not total artifact expenditure. `PlayerInfo.misc_stats.fleet_unstable_artifacts_gained=1474024705.28007` in both saves is candidate for row 62, predicting x3839.302938. Ordinary `UnstableArtifact` resource balance and total gained both zero. Do not infer tooltip equivalence from older snapshots. December 8 export ends with a NUL after timestamp JSON; strip terminal NUL before parsing. No raw save committed; no database/app changes.


### Fleet Synth upgrade position confirmation (2026-12-08)

Player supplies completed Galaxy 11 and 12 grid screenshots and identifies Synth Speed at G11 row 2 column 1 and G12 row 1 first occupied column. Directly decoded December 8 save confirms `galaxy11_u21.amount_have=5` and `galaxy12_u11.amount_have=5`. Naming convention is row followed by occupied-column ordinal (1-based), validated against G11 single-level nodes u32/u42 and G12 u32/u41, plus row lengths G11 3/3/3/3/3, G12 3/5/3/5/1. This resolves the two previously outstanding Titan Synth Speed positions for partial galaxy progress. Screenshots display upgrade affordability totals 49600/49600 and 54050/54050 respectively, distinct from cumulative artifact gains; do not equate those fields. No SQL or application changes.


### T2 Antum Concentrate milestone formula (2026-12-08)

Player tooltip confirms Synth Speed x1.1 at recipe levels 1, 5, 10, 15, 20, 30, 40, 50; level 25 unlocks T2 Antum Oil, and level 50 also unlocks infinite resource production. Multiplier = 1.1^count(reached milestones), not inventory quantity. Both private Dec7/8 exports contain `Recipes.recipes_load.AntumConcentrateT2` with level=44, locked=false, num_crafted_this_level=770, next_level_at=4934, result_amount=1; cost 25 AntumFragment plus 2e19 Time. Seven milestones produce x1.9487171, matching displayed x1.94872; max x2.14358881. Tooltip explicitly states effective Synth Speed exponent 0.1 for Alien Material, output and XP bonuses do not apply, output and XP per craft 1, and levels and XP persist through Reinforce. Do not confuse crafting speed exponent with the milestone bonus. No SQL or application changes.


### Antum Concentrate maximum-level controlled validation (2026-12-09)

Player provided immediate pre/post T2 Antum Concentrate completion bonus extracts. Level49 tooltip shows seven earned x1.1 milestones (1,5,10,15,20,30,40), next at50, XP8309/8314, four synths running. Before completion Antum multiplier x1.94872, total multiplicative 6.70e161, Synth Speed 2.07e162; after completion Antum x2.14, total multiplicative 7.38e161, Synth Speed 2.27e162. All other displayed contributions unchanged, including 19x Synth Infinite Achievement x6.12. Confirms 1.1^7=1.9487171 and 1.1^8=2.14358881, final isolated factor x1.1 within displayed precision. Level25 unlocks T2 Antum Oil, level50 grants Infinite Resource Production as well as final Synth Speed milestone. No additional Infinite Achievement multiplier observed from this Alien Material completion. Existing recipe key mapping unchanged. No SQL/app changes.


### Crew formula reconciliation (2026-12-09)

Live Supabase crew_alien_aspect_upgrade_reference audit: 32 definitions, 28 aspect_bonus coefficients populated, 12 save keys populated, all max_rank_points50. Six Synth-related entries already have matching coefficients, scopes and keys (IDs9–12,21–22). No need to duplicate aspect_bonus in base_level_bonus (currently null throughout); semantics/consumer audit pending before schema changes. Discipline-key upgrades use global Discipline Potency; other observed Alien/Corruption inputs use owning-member Alien Potency. Dec9 earlier screenshot shows Engineer Yttaldar560, Phenomenologist448, Engineer Corruption683 and both Synthing upgrades allocated50. With Engineer potency1.9081293 the shared formula predicts Enhanced x49.08485836 and Corrupt x66.162615595, matching subsequent pre-switch Synth extract x49.08/x66.16. Screenshots/extract not exact timestamp aligned, but inputs reproduce both displayed values. No SQL or app changes. Remaining four reference rows IDs29–32 lack coefficients and bonus names; 20 keys missing overall. Explicit potency selector may be derived from aspect_key for currently validated cases; audit other upgrade types before adding redundant schema fields.


### Base 7 component scaling candidate (2026-12-10)
Player supplied Discord community formula: Antum Synth Speed = 1.25^(log10(AntumComponents)-2); Penum Specimen Gain = 1.15^(log10(PenumComponents)-2). Decoded pre-Reintegration 214749 and post-Reintegration 233703 exports both contain PlayerInfo.resources_load.AntumComponents=2050972431.95016 and PenumComponents=12072606137.4998. Predicted factors 5.112132734109353 and 3.094196345292245. Antum prediction matches previously recorded Base 7 Synth Speed x5.11 to display precision. Penum current balance differs from lifetime gained (11848598376.7711); use current balance as candidate input, confirm with paired tooltip. Zero/below-100 behavior, rounding/clamping and Penum formula not yet verified. Both balances retained across these saves. Do not confuse with generator levels or fragment resources. No SQL/TS changes.
