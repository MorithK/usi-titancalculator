# fixture creation speed

**Raw:** [Game bonus extract](../../bonuses/Synth/fixture-creation-speed.md). **Target domain:** Synth. **Verified formulas:** prior Core milestone and shard activation rules reused; Warp wiki formulas reconciled; other candidates explicitly marked.

Base: 1; captured stat total: 1.36e44; visible entries: 30. Missing: Missing: None.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| Recipes: Recipe Fixture Speed | flat_add | +9.96e5 | Recipes (classification unresolved) | Recipes.recipes_load (candidate aggregation) | Flat +9.96e5 historical; per-recipe coefficient and eligibility unresolved |
| Synth Enhancer Core: Fixture Speed | multiply | x1.5 | Core (variable) | CoreTitanSynthEnhancer5.amount_purchased; selected_nodes | L40 choice x1.5, mutually exclusive with Synth Speed x2; player-confirmed prior research |
| Titan Synth: Titan Modules | multiply | x8 | Titan Synth (static candidate) | TitanModules.amount_purchased | Single purchased record; x8 observed; mandatory unlock classification pending |
| Module: Fixture Fixer | multiply | x3.5 | Module (variable) | Modules.modules_load.FixtureFixer | Dec8 active T3 L10; historical x3.5 not aligned; tier/level formula pending |
| 4x Synth: Synth Fixture Speed | multiply | x16 | Synth (static candidate) | SynthFixtureSpeed9/10/11/14.amount_purchased | All L50 in Dec8; historical x16, individual formula pending |
| Shard: Versatile Shard XIV | multiply | x3 | V-Device (variable) | VoidDeviceArea.harmony_data.ShardSlot*; link_data_load | Red Fixture effect; spreadsheet ReferenceData row10 XIV max x3; shared resonance/link model |
| Shard: Synth Shard XIV | multiply | x144 | V-Device (variable) | VoidDeviceArea.harmony_data.ShardSlot*; link_data_load | Pink Fixture effect; historical x144; current Blue placement Pink_Blue=false excludes it |
| Ship: Titan Utilities | multiply | x2.62e4 | Ship (static candidate) | Innate legacy utility source | x2.62e4 historical; same source identity as other stats; stat-specific baseline pending confirmation |
| 2x Powercell: Fixture Speed | multiply | x21.66 | Reactor (mixed candidate) | ReactorController.max_loops_achieved; powercells_save_order | Historical x21.66; era-specific cell identities/factors and partial-loop behavior pending |
| 18x Research: Fixture Speed | multiply | x114.74 | Research (mixed candidate) | ARFixtureSpeed6–9,18–27,1–5; ARFixtureSpeedTitan6 | 14 pre-Titan completed records, 4 Titan completed records (1–4), 2 Titan locked/unpurchased (5, Titan6); count matches 18 but historical alignment and per-effect factors pending |
| 2x Research: Fixture Tech | multiply | x1.572e6 | Research (mixed/variable candidate) | VSFixtureTech.amount_have; VSTFixtureTech.amount_have | Dec8 levels60/21; formula and static status of original tech pending |
| 2x Warp: Fixture Speed | multiply | x2.7 | Warp (static candidate) | WarpFixtureSpeed1/2.amount_purchased | L1/L25; wiki first x1.2; second candidate 1+0.05*25=2.25; product x2.7 matches display |
| 3x Residuum: Fixture Speed | multiply | x23.16 | Residuum (mixed candidate) | WRFixtureSpeed2/5/7.amount_purchased | All L5; spreadsheet two x1.25 per level candidates; wiki row2 x1.25^5; remaining coefficient and era split pending |
| 2x Oizys: Fixture Speed | multiply | x2.25 | Warp (static candidate) | OizysFixtureSpeed/2.amount_purchased | Wiki 1+0.05L each max10; product x2.25 |
| 2x Quirinus: Fixture Speed | multiply | x3.06 | Warp (static candidate) | QuirinusFixtureSpeed1/2.amount_purchased | Wiki 1+0.075L each max10; product x3.0625 |
| Rumina: Fixture Speed | multiply | x3 | Warp (static candidate) | RuminaFixtureSpeed.amount_purchased | Wiki 1+0.2L max10; x3 |
| 2x Senectus: Fixture Speed | multiply | x3.06 | Warp (variable) | SenectusFixtureSpeed/2.amount_purchased | Wiki 1+0.075L each max10; x3.0625; existing warp_nodes IDs61/68 |
| Ullr: Fixture Speed | multiply | x1.5 | Warp (variable) | UllrFixtureSpeed.amount_purchased | Player confirms 1+0.05L, max10, x1.5; player updated warp_nodes bonus_per_level and skein_cost. |
| Crew Mastery 2: Fixture Mastery | multiply | x4 | Crew Mastery (static candidate) | MasteryFixture.amount_purchased | Single purchased record; x4 observed; classification pending |
| Spliced Materials Engineer: Fixture Discipline | multiply | x56.14 | Crew (variable) | splice_second.aspects.Discipline.upgrade_levels.S2DiscFixtureSpeed (candidate pairing) | Reference ID9 cap50; base coefficient/formula and exact pairing pending |
| Spliced Materials Engineer: Fixture Enlightenment | multiply | x45.72 | Crew (variable) | splice_second.aspects.Discipline.upgrade_levels.S2DiscFixtureSpeed2 (candidate pairing) | Reference ID10 cap50; base coefficient/formula and exact pairing pending |
| Spliced Technician: Enhanced Fixtures | multiply | x62.92 | Crew (variable) | splice_third.aspects.Verdanix.upgrade_levels.S3VFixtureSpeed (candidate pairing) | Reference ID21 cap50; base coefficient/formula and exact pairing pending |
| Spliced Technician: Corrupt Fixtures | multiply | x84.49 | Crew (variable) | splice_third.aspects.Verdanix.upgrade_levels.S3VFixtureSpeed2 (candidate pairing) | Reference ID22 cap50; base coefficient/formula and exact pairing pending |
| 3x Splicing Corruption: Fixture Support | multiply | x3.38 | Crew (purchase-conditional candidate) | Corruption3Fixtures/6Fixtures/10Fixtures.amount_purchased | All purchased; 1.5^3=3.375 matches x3.38; coefficients and mandatory status pending |
| 3x Reinforce: Fixture Speed | multiply | x67.5 | Reinforce (static candidate) | R113FixtureSpeed; R143FixtureSpeed; third unresolved | x67.5 historical; exact individual factors pending |
| Reintegration: Reintegration | multiply | x1.5 | Reintegration (variable) | R156Reintegration (candidate unlock record) | x1.5 historical; exact scaling/state trigger pending |
| Fleet: Battle Clear Bonus | multiply | x2.93 | Fleet (static candidate) | Galaxy completion/battle bonus (unresolved) | x2.93 historical; exact source and factor pending |
| 2x Fleet: Fixtures Upgrade | multiply | x400 | Fleet (static candidate) | galaxyN_u* (positions unresolved) | x400 historical; per-node values and identity pending |
| 3x Fleet: Fixture Speed | multiply | x9.38 | Fleet (mixed candidate) | galaxyN_u* (positions unresolved) | x9.38 historical; era split and individual formulas pending |
| Veil Penumbra: Fixture Speed | multiply | x3.8 | Veil (variable) | VSPCFixtureSpeed.amount_purchased | Dec8 L16; 1+0.175*16=3.8 candidate only; not aligned with historical tooltip |

## Source classification

**Era and simulation:** see individual classifications; static candidates require confirmation of mandatory progression, not merely pre-Titan origin. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.


### Reconciliation pass (2026-12-08)

Historical Nov27 extract has 1 flat +29 multiplicative groups. Dec8 private v0.90.2.3 save decoded (3258 records) is later, not aligned. Wiki Warp Drive confirms Oizys, Quirinus, Rumina and Senectus coefficients and caps. Spreadsheet Synth tab provides timing snapshot, ReferenceData rows 7/24 show Fixture Speed 1/2 cap5 factor1.25, rows10/36 provide Versatile/Synth Shard Fixture color reference. Spreadsheet is not a live-save match. Existing Supabase warp_nodes IDs2,61,68,79 have max10 and NULL bonus_per_level; VerminusFixtureSpeed is level0, later potential source not in historical list. Crew reference IDs9,10,21,22 exist with NULL save keys/base coefficients and cap50; pair candidate identities present in decoded save but exact pairing not verified. No SQL changes. AppsScript title searches did not locate the project script, so its formulas have not been reconciled. The earlier V-Device source definitions and conditional rules are reused, not new duplicates.

All seven Titan Fixture output keys are independently present: FixtureTitanDamage1, FixtureTitanDefense1, FixtureTitanSynthSpeed1, FixtureTitanOverdrive1, FixtureStrataExpertise, FixtureSpecimenGain, FixtureAdaptationSpeed; all L33 in Dec8. Fixture output effects are separate from Fixture Creation Speed inputs. Historical system fixture document's missing-source note is stale: Nov27 raw extract includes both Fixture Fixer and Fixture Discipline and states Missing: None.


### Follow-up reconciliation (2026-12-08)

Player confirms Ullr Fixture Speed 1+0.05×L, maximum level10. Player reports updating Supabase warp_nodes bonus_per_level and skein_cost, and crew_alien_aspect_upgrade_reference game_save_key. These database edits were made by the player, not by this documentation pass. Wiki [Synth Points Upgrades](https://spaceidle.game-vault.net/wiki/Synth#Synth_Points_Upgrades) confirms Synth Fixture Speed is a sector75+ Synth Point upgrade type with repeatable upgrades capped at 50. Existing four SynthFixtureSpeed9/10/11/14 records at L50 and observed x16 suggest four x2 factors (candidate 1+0.02L each), but individual coefficients and mandatory purchase status remain unconfirmed. TitanModules is a separate candidate permanent progression record, not the active Fixture Fixer module. Wiki confirms pre-sector150 modules removed when using Titan but does not identify the x8 Titan Modules effect or its exact trigger; inherited legacy module bonus is a hypothesis, not verified. No SQL/application changes by assistant.
