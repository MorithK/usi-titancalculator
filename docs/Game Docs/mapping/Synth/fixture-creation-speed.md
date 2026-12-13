# fixture creation speed

**Raw:** [Game bonus extract](../../bonuses/Synth/fixture-creation-speed.md). **Target domain:** Synth. **Verified formulas:** prior Core milestone and shard activation rules reused; Warp wiki formulas reconciled; other candidates explicitly marked.

Base: 1; captured stat total: 1.36e44; visible entries: 30. Missing: Missing: None.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| Recipes: Recipe Fixture Speed | flat_add | +9.96e5 | Recipes (Titan, variable) | `Recipes.recipes_load.<recipe>.level`; tier reference mapping required | Player confirms every recipe in T18/T19/T20 contributes +100/+400/+1600 per level respectively. Sum individual recipe levels weighted by tier, before multiplicative effects. Earlier tier contributions not established. |
| Synth Enhancer Core: Fixture Speed | multiply | x1.5 | Core (variable) | CoreTitanSynthEnhancer5.amount_purchased; selected_nodes | L40 choice x1.5, mutually exclusive with Synth Speed x2; player-confirmed prior research |
| Titan Synth: Titan Modules | multiply | x8 | Titan Synth (static baseline; transition-supported) | `TitanModules.amount_purchased` (candidate identity) | Pre-equip Fixture Intensifier x8 disappears; post-equip Titan Modules x8 appears. Strong direct evidence for inherited effect; no explicit in-game inheritance tooltip found. |
| Module: Fixture Fixer | multiply | x3.5 | Module (variable, active only) | `Modules.modules_load.FixtureFixer` | Revised observations support T1 1+0.1L; T2 2+0.15L; T3 3.5+0.5L; all cap10. Inactive x1. Earlier T2 L9 x3.5 report omitted in revised data; candidate L9 x3.35. See [Titan Modules](../../systems/Synth/titan-modules.md). |
| 4x Synth: Synth Fixture Speed | multiply | x16 | Synth (static baseline candidate; pre-Titan) | `SynthFixtureSpeed9/10/11/14.amount_purchased` | Player confirms four upgrades x2 each at cap; x16 combined, unchanged across Titan equip. Individual intermediate-level scaling not confirmed. |
| Shard: Versatile Shard XIV | multiply | x3 | V-Device (variable) | VoidDeviceArea.harmony_data.ShardSlot*; link_data_load | Red Fixture effect; spreadsheet ReferenceData row10 XIV max x3; shared resonance/link model |
| Shard: Synth Shard XIV | multiply | x144 | V-Device (variable) | VoidDeviceArea.harmony_data.ShardSlot*; link_data_load | Pink Fixture effect; historical x144; current Blue placement Pink_Blue=false excludes it |
| Ship: Titan Utilities | multiply | x2.62e4 | Ship (static, innate legacy utilities) | Innate legacy utility source | Post-equip x2.62e4, unchanged in later snapshot; separate from equipped Titan utility components. |
| 2x Powercell: Fixture Speed | multiply | x21.66 | Reactor (mixed) | ReactorController.max_loops_achieved; powercells_save_order; effective Cell 2 upgrade level resolver pending | Player confirms Capital Cell 2 L9 at baseline loop12, Titan Cell 2 L15 at baseline loop17; each 1.15^L. Static Capital 1.15^9; Titan variable. Historical x21.66 close to 1.15^22 (Titan L13). Baseline effective level = max(0, completed loops − cell unlock loop); Titan Cell 2 unlock loop2 screenshot-confirmed. Partial-loop position/order resolver pending. |
| 18x Research: Fixture Speed | multiply | x114.74 | Research (mixed) | ARFixtureSpeed6–9,18–27,1–5; ARFixtureSpeedTitan6 (candidate mapping) | Capital 4 purchases x1.5 and 10 x1.25; static product 47.14820534. Titan e105/e109 x1.3, e113/e117/e112/e116 x1.2 each. UI identifier to save key pairing pending. |
| 2x Research: Fixture Tech | multiply | x1.572e6 | Research (mixed) | VSFixtureTech.amount_have; VSTFixtureTech.amount_have (previously identified) | Player confirms Capital 1.25^L, L60 baseline; Titan 1.05^L, current L21. Titan cap and Capital mandatory cap status not independently confirmed. Historical total consistent with Titan L18. |
| 2x Warp: Fixture Speed | multiply | x2.7 | Warp (static candidate) | WarpFixtureSpeed1/2.amount_purchased | L1/L25; wiki first x1.2; second candidate 1+0.05*25=2.25; product x2.7 matches display |
| 3x Residuum: Fixture Speed | multiply | x23.16 | Residuum (mixed: Capital static, Titan variable) | `WRFixtureSpeed2/5/7.amount_purchased` | Player confirms WRFixtureSpeed2 Capital; WRFixtureSpeed5 x1.25^L, WRFixtureSpeed7 x1.2^L, cap5 each. Capital baseline 1.25^5 from prior evidence. Exact combined maximum differs slightly from observed rounded snapshot. |
| 2x Oizys: Fixture Speed | multiply | x2.25 | Warp (static candidate) | OizysFixtureSpeed/2.amount_purchased | Wiki 1+0.05L each max10; product x2.25 |
| 2x Quirinus: Fixture Speed | multiply | x3.06 | Warp (static candidate) | QuirinusFixtureSpeed1/2.amount_purchased | Wiki 1+0.075L each max10; product x3.0625 |
| Rumina: Fixture Speed | multiply | x3 | Warp (static candidate) | RuminaFixtureSpeed.amount_purchased | Wiki 1+0.2L max10; x3 |
| 2x Senectus: Fixture Speed | multiply | x3.06 | Warp (variable) | SenectusFixtureSpeed/2.amount_purchased | Wiki 1+0.075L each max10; x3.0625; existing warp_nodes IDs61/68 |
| Ullr: Fixture Speed | multiply | x1.5 | Warp (variable) | UllrFixtureSpeed.amount_purchased | Player confirms 1+0.05L, max10, x1.5; player updated warp_nodes bonus_per_level and skein_cost. |
| Crew Mastery 2: Fixture Mastery | multiply | x4 | Crew Mastery (static candidate) | MasteryFixture.amount_purchased | Single purchased record; x4 observed; classification pending |
| Spliced Materials Engineer: Fixture Discipline | multiply | x56.14 | Crew (variable) | splice_second.aspects.Discipline.upgrade_levels.S2DiscFixtureSpeed (candidate pairing) | Player tooltip confirms 0.002 × individual Discipline; effective +0.35438 at D116. Cap50. Global Discipline Potency multiplier verified; additive rank scaling verified at allocations 0–4; see Crew splicing documentation. |
| Spliced Materials Engineer: Fixture Enlightenment | multiply | x45.72 | Crew (variable) | splice_second.aspects.Discipline.upgrade_levels.S2DiscFixtureSpeed2 (candidate pairing) | Player tooltip confirms 0.0005 × Discipline Total; effective +0.31466. Cap50. Global Discipline Potency multiplier verified; additive rank scaling candidate; see Crew splicing documentation. |
| Spliced Technician: Enhanced Fixtures | multiply | x62.92 | Crew (variable) | splice_third.aspects.Verdanix.upgrade_levels.S3VFixtureSpeed (candidate pairing) | Player tooltip confirms 0.0008 × Verdanix Total; effective +1.72027. Cap50. Owning-member effective Alien Potency multiplier verified; additive rank scaling verified at allocations 0–3; see Crew splicing documentation. |
| Spliced Technician: Corrupt Fixtures | multiply | x84.49 | Crew (variable) | splice_third.aspects.Verdanix.upgrade_levels.S3VFixtureSpeed2 (candidate pairing) | Player tooltip confirms 0.002 × individual Corruption; effective +2.5078 at C663. Cap50. Owning-member effective Alien Potency multiplier verified; additive rank scaling candidate; see Crew splicing documentation. |
| 3x Splicing Corruption: Fixture Support | multiply | x3.38 | Crew (variable, purchase-dependent) | `Corruption3Fixtures/6Fixtures/10Fixtures.amount_purchased` | Player confirms three single purchases, each x1.5; combined 1.5^(P3+P6+P10). Entry two x2.25, later three x3.375 (display x3.38). |
| 3x Reinforce: Fixture Speed | multiply | x67.5 | Reinforce (static candidate) | R113FixtureSpeed; R143FixtureSpeed; third unresolved | x67.5 historical; exact individual factors pending |
| Reintegration: Reintegration | multiply | x1.5 | Reintegration (Titan, milestone-conditional) | `R156Reintegration.amount_have` | Wiki confirms fixed x1.5 Fixture Creation Speed when sector155 Reintegration reward earned; not per Reintegration count. |
| Fleet: Battle Clear Bonus | multiply | x2.93 | Fleet (Galaxy 12, Titan variable) | Galaxy12 distinct qualifying battle clears; exact save selector pending | Player screenshot confirms 22/22 and x1.05 per clear. Formula 1.05^C, cap22, max x2.92526072 matches x2.93. Independent of Artifact upgrades. |
| 2x Fleet: Fixtures Upgrade | multiply | x400 | Fleet (pre-Titan origin, static candidate) | galaxyN_u* (positions unresolved) | Both present at Titan entry x400 and unchanged later. Mandatory status and individual factors pending. |
| 3x Fleet: Fixture Speed | multiply | x9.38 | Fleet (pre-Titan origin; static baseline candidate) | galaxyN_u* (positions unresolved) | Player confirms no Fixture Artifact upgrades in Galaxies 11 and 12. All three present at Titan entry; individual positions and mandatory purchase status remain open. |
| Veil Penumbra: Fixture Speed | multiply | x3.8 | Veil (global Penumbra depth, variable) | `VSPCFixtureSpeed` effective depth level; `R161VeilRegions.amount_have` gate | Wiki confirms sector160 reward enables x1.1 per depth starting at depth5; 1.1^max(0,D-4) when reward earned. D20 x4.595 and D18 x3.8 match. |

## Source classification

**Era and simulation:** see individual classifications; static candidates require confirmation of mandatory progression, not merely pre-Titan origin. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.


### Reconciliation pass (2026-12-08)

Historical Nov27 extract has 1 flat +29 multiplicative groups. Dec8 private v0.90.2.3 save decoded (3258 records) is later, not aligned. Wiki Warp Drive confirms Oizys, Quirinus, Rumina and Senectus coefficients and caps. Spreadsheet Synth tab provides timing snapshot, ReferenceData rows 7/24 show Fixture Speed 1/2 cap5 factor1.25, rows10/36 provide Versatile/Synth Shard Fixture color reference. Spreadsheet is not a live-save match. Existing Supabase warp_nodes IDs2,61,68,79 have max10 and NULL bonus_per_level; VerminusFixtureSpeed is level0, later potential source not in historical list. Crew reference IDs9,10,21,22 exist with NULL save keys/base coefficients and cap50; pair candidate identities present in decoded save but exact pairing not verified. No SQL changes. AppsScript title searches did not locate the project script, so its formulas have not been reconciled. The earlier V-Device source definitions and conditional rules are reused, not new duplicates.

All seven Titan Fixture output keys are independently present: FixtureTitanDamage1, FixtureTitanDefense1, FixtureTitanSynthSpeed1, FixtureTitanOverdrive1, FixtureStrataExpertise, FixtureSpecimenGain, FixtureAdaptationSpeed; all L33 in Dec8. Fixture output effects are separate from Fixture Creation Speed inputs. Historical system fixture document's missing-source note is stale: Nov27 raw extract includes both Fixture Fixer and Fixture Discipline and states Missing: None.


### Follow-up reconciliation (2026-12-08)

Player confirms Ullr Fixture Speed 1+0.05×L, maximum level10. Player reports updating Supabase warp_nodes bonus_per_level and skein_cost, and crew_alien_aspect_upgrade_reference game_save_key. These database edits were made by the player, not by this documentation pass. Wiki [Synth Points Upgrades](https://spaceidle.game-vault.net/wiki/Synth#Synth_Points_Upgrades) confirms Synth Fixture Speed is a sector75+ Synth Point upgrade type with repeatable upgrades capped at 50. Existing four SynthFixtureSpeed9/10/11/14 records at L50 and observed x16 suggest four x2 factors (candidate 1+0.02L each), but individual coefficients and mandatory purchase status remain unconfirmed. TitanModules is a separate candidate permanent progression record, not the active Fixture Fixer module. Wiki confirms pre-sector150 modules removed when using Titan but does not identify the x8 Titan Modules effect or its exact trigger; inherited legacy module bonus is a hypothesis, not verified. No SQL/application changes by assistant.


### Controlled Titan equip comparison (player supplied 2026-12-08)

Preserve the pre/post equip observations separately from the later Nov27 extract. Pre-equip total 1.18e30 (multiplicative 9.91e24), post-equip 1.21e30 (multiplicative 1.01e25); base 1 and Recipe Fixture Speed flat +1.19e5 unchanged. Pre-equip 2x Synth Booster Core Fixture Speed x1.69 and Veil Piercer Siphoning x1.52e4 disappear; Ship Titan Utilities x2.62e4 appears. Module Fixture Intensifier x8 disappears and Titan Synth Titan Modules x8 appears. Strong evidence for permanent legacy-module replacement effect; player could not find explicit inheritance tooltip, so mechanism beyond observed transition is not proven. Do not count both legacy and replacement effects. Player also confirms four individual Synth Fixture Speed upgrades at x2 each in game, grouped x16 unchanged; intermediate level scaling and universally mandatory purchases not independently verified. Use completed Capital baseline as working assumption, retain source identities. Other unchanged pre/post groups: Versatile XII x1.5, Synth XII x48, Powercell x3.52, 14x Research x47.15, Fixture Tech x6.53e5, 2x Warp x2.7, Residuum x3.05, Oizys x2.25, Quirinus x3.06, Rumina x3, Crew Mastery 2 x4, 2x Corruption Fixture Support x2.25, 3x Reinforce x67.5, 2x Fleet Fixtures Upgrade x400, 3x Fleet Fixture Speed x9.38. All are present at this player's entry; presence alone does not establish mandatory completion. Later-only Fleet Battle Clear x2.93 was absent at entry; do not include in guaranteed baseline without further evidence.


### Residuum and Fleet confirmation (2026-12-08)

Player confirms WRFixtureSpeed2 is Capital-era, WRFixtureSpeed5 grants 1.25^L and WRFixtureSpeed7 grants 1.2^L, both cap5. Reuse previously identified Capital baseline 1.25^5 = 3.0517578125. Combined maximum 23.174285888671868, versus historical x23.16; discrepancy not explained by normal rounding to two decimal places. Player also confirms no Fixture Artifact upgrades in Galaxies 11 and 12, corroborating pre-Titan origin of the three Fixture Speed contributions already observed at entry. Working grouped baseline x9.38; mandatory purchase status, individual keys and unrounded factors remain to reconcile. No SQL/app changes.


### Powercell and Research confirmation (2026-12-08)

- Capital Powercell Cell 2 Fixture Speed effective L9 at baseline loop12, Titan Cell 2 effective L15 at baseline loop17. Both grant 1.15^L. Capital baseline 3.5178762919199196, current Titan 8.137061629162321, product 28.625176191121405. Historical x21.66 is close to 21.644745702171196 (Titan L13), not an exact rounding match. Do not equate baseline loop count with individual effective upgrade level or assume a universal fixed offset; partial-loop resolver remains pending.
- Capital Applied Research: four x1.5 and ten x1.25 purchases, product 47.1482053399086. Titan Applied Research: e105/e109 each x1.3; e113/e117/e112/e116 each x1.2. Full Titan factor 3.504384; full combined 165.2254164218903. Historical 18x x114.74 matches Capital plus both x1.3 and two x1.2 purchases (114.73987251520158); exact two x1.2 identities and UI-to-save-key pairing unresolved. Treat individual Titan upgrades as purchase-conditional.
- Specimen Research Fixture Tech: Capital 1.25^L, observed L60 (652530.4467998524); Titan 1.05^L, current L21 (2.7859625904016436); combined current 1817925.4138824588. Historical x1.572e6 is consistent with Titan L18 (1570392.3238375625). Prior save keys VSFixtureTech/VSTFixtureTech retained; do not infer Titan cap from current level. Capital L60 is working baseline, mandatory completion not newly verified. No SQL/app changes.


### Titan Powercell unlock offsets (player screenshot 2026-12-08)

At baseline loop 0 the Titan Powercell screen displays baseline threshold 1.000e22 Overdrive Charge Speed, next full loop at 5.000e22. Cell 1 is unlocked; Cell 2 unlocks at loop 2 (2.50e23), Cell 3 at loop 7 (2.50e28), Cell 4 at loop 16 (9.61e38). Baseline cell level = max(0, completed baseline loops − cell unlock loop), consistent with Titan Cell 2 at loop17 -> level15. Capital Cell 2 at loop12 -> level9 implies offset3, pending direct Capital unlock screen confirmation. At loop0 Cell 1 four thresholds displayed 1.495e22, 2.236e22, 3.344e22, 5.000e22, consistent with geometric spacing by 5^(1/4) for this loop. Do not assume constant loop threshold ratio across progression: later unlock thresholds are inconsistent with 1e22*5^loop. Partial-loop active upgrades, cell ordering, full threshold schedule and exact effective-level derivation remain to verify. No SQL/application changes.


### Powercell baseline threshold curve (2026-12-08)

The [Reactor wiki](https://spaceidle.game-vault.net/wiki/Reactor#Powercells) confirms each next loop requires a speed multiplier of 5 times the number of unlocked cells. For threshold T(B), T(B+1)=T(B)*5*N(B), where N(B) counts cells unlocked at completed loop B. Capital starts T(0)=1e9, offsets [0,3,9], capped at loop12. Titan starts T(0)=1e22, offsets [0,2,7,16]. Titan thresholds T(2)=2.5e23, T(7)=2.5e28, T(16)=9.61083984375e38 match screenshot rounding. Capital T(3)=1.25e11, T(9)=1.25e17, T(12)=4.21875e20 match wiki. Capital Cell2 offset3 now verified. Cells fill sequentially in configurable order; completed baseline levels retained when charge speed drops, at most one extra level per effect lost. Candidate partial threshold interpolation T(B)*(5*N(B))^(j/(4*N(B))) for j=1..4*N(B), assuming equal logarithmic spacing and four upgrade positions per cell; only loop0 screenshot verifies spacing, multi-cell thresholds still need direct verification. No SQL/app changes.


### Multi-cell Powercell threshold validation (2026-12-08)

Player screenshot: Titan baseline B=17, current charge speed 3.880e36, displayed baseline threshold 1.922e40, next full loop 3.844e41; order [Cell3, Cell1, Cell4, Cell2], baseline cell levels respectively [10,17,1,15]. All four cells unlocked, 16 sequential positions. Exact baseline from recurrence 1.92216796875e40; next full loop 3.8443359375e41. Formula T_j=T_B*(5*N)^(j/(4*N)) matches ALL sixteen displayed thresholds to four significant digits in this four-cell case (also previously verified for one cell). Order controls position j=4*r+k, where r is zero-based row in unlocked cell order and k is one-based upgrade position within row. Effective level for each effect is max(0,B−unlockLoop)+indicator(currentChargeSpeed>=T_j), for an unlocked cell in an incomplete, uncapped loop; advance baseline first if next loop threshold reached. Retain earned baseline even if charge speed falls below T_B. Locked cells contribute zero levels. At the displayed speed all temporary indicators are zero, consistent with 0% loop progress. Use unrounded thresholds in implementation; intermediate two/three-cell spacing follows same generalized model but not directly screenshot-tested. Capital per-loop cap and within-cell effect count should be handled from era reference; this screenshot validates Titan four positions per cell, not Capital. No SQL/app changes.

| Cell | Position | Displayed threshold | Calculated threshold (4 significant digits) |
|---|---:|---:|---:|
| 3 | 1 | 2.318e40 | 2.318e+40 |
| 3 | 2 | 2.795e40 | 2.795e+40 |
| 3 | 3 | 3.371e40 | 3.371e+40 |
| 3 | 4 | 4.065e40 | 4.065e+40 |
| 1 | 5 | 4.902e40 | 4.902e+40 |
| 1 | 6 | 5.911e40 | 5.911e+40 |
| 1 | 7 | 7.128e40 | 7.128e+40 |
| 1 | 8 | 8.596e40 | 8.596e+40 |
| 4 | 9 | 1.037e41 | 1.037e+41 |
| 4 | 10 | 1.250e41 | 1.250e+41 |
| 4 | 11 | 1.507e41 | 1.507e+41 |
| 4 | 12 | 1.818e41 | 1.818e+41 |
| 2 | 13 | 2.192e41 | 2.192e+41 |
| 2 | 14 | 2.644e41 | 2.644e+41 |
| 2 | 15 | 3.188e41 | 3.188e+41 |
| 2 | 16 | 3.844e41 | 3.844e+41 |


### Corruption Fixture Support confirmation (2026-12-08)

Player confirms Corruption3Fixtures, Corruption6Fixtures and Corruption10Fixtures are each single purchases granting x1.5 Fixture Creation Speed. Model each as a separate permanent, purchase-conditional source; combined factor 1.5^(P3+P6+P10), binary purchase states. Entry x2.25 and later x3.38 match two and three purchases respectively. Do not assume specific entry purchase identities from the aggregate alone. Treat as variable rather than guaranteed static, consistent with the optional Corruption progression model. Purchase-state field verified in Dec8 save; see follow-up below. No SQL/application changes.


### Corruption purchase field and Penumbra depth (2026-12-08)

Directly decoded the Dec8 05:08 save. Corruption13TitanCombat has amount_have=1, amount_purchased=1, unlocked=true; Corruption13Resistance has both amounts=0 and unlocked=true. Corruption3Fixtures, Corruption6Fixtures, Corruption10Fixtures and Corruption11AlienSynth all have both amounts=1. Use amount_purchased as binary ownership for these single-purchase sources; unlocked is not ownership. Both amount fields agree in observed records; behavior if they diverge remains untested.

Player confirms VSPCFixtureSpeed is a Penumbra depth bonus. Screenshot depth20 displays Fixture Speed x4.595, explicitly applies to all regions while Antumbra is active. Dec8 save VSPCFixtureSpeed has amount_have=16, amount_purchased=16, effect_multiplier=1. Candidate formula 1.1^max(0,D-4) matches x4.594972986 at D20 and historical x3.8 at D18 (x3.797498336). Use saved effective level as direct input, recompute from depth for simulation; do not model as purchased upgrade. Factor/offset supported by numerical fit, first activation boundary not directly observed. Screenshot also shows Antumbra depth20 Titan Damage x6.7275, Applied Research x1.05e6, Overdrive Speed x18.4884; Penumbra depth20 Titan Shield x6.7275, Fundamental Research x1.05e6; Umbra depth19 Titan Battle x31.948, Strata Expertise Gain x69.3889. Other depth formulas not inferred here. No SQL/app changes.


### Reintegration wiki confirmation (2026-12-08)

[Reinforce / Reintegrate](https://spaceidle.game-vault.net/wiki/Reinforce#Reintegrate) confirms sector155 milestone grants fixed x1.5 Fixture Creation Speed and x2 Synth Speed, not a repeated multiplier per reintegration. Sector160 milestone enables Penumbra Fixture Speed x1.1 and Antumbra Overdrive Charge Speed x1.2 starting at depth5. Thus the previously inferred depth offset4 is confirmed. Gate both new depth effects on earned sector160 reward; exact save flag still pending. No SQL/application changes.

Player confirms Reintegration milestone ownership uses binary `amount_have`. Fixture Creation Speed x1.5 is gated by `R156Reintegration.amount_have=1`; Penumbra depth effect unlocked by `R161VeilRegions.amount_have=1`. Reward sectors 155 and 160 respectively. See [Veil Shift reward crosswalk](../../systems/veil-shift.md). Earlier pending-key notes superseded. No SQL/app changes.


### Recipe Fixture Speed flat addition (2026-12-08)

Player confirms every recipe in T18, T19 and T20 grants flat Fixture Creation Speed per recipe level: +100, +400 and +1600 respectively. T20 Titan Alloy tooltip independently shows +1600 per level, current level76, contribution +121600. Formula for confirmed tiers: F=100*sum(T18 recipe levels)+400*sum(T19 recipe levels)+1600*sum(T20 recipe levels). Add F to base1 before applying multiplicative modifiers. Recipe levels, not crafted quantities, output per craft, XP or Infinite milestone flags, determine this contribution. Use imported Recipes.recipes_load recipe levels with explicit tier reference data, not guessed name parsing. Do not extrapolate to other tiers without evidence. Historical flat +1.19e5 at Titan entry and +9.96e5 later are rounded observations; full recipe census and timestamp-aligned validation pending. No SQL/application changes.


Player confirms Galaxy12 Battle Clear Bonus via screenshot: 22/22 battles cleared, Fixture Speed x1.05 per clear. Historical x2.93 matches 1.05^22. Distinct from Artifact upgrade catalog; earlier static candidate superseded. See [Fleet](../../systems/fleet.md). Exact saved battle selector remains pending.


2026-12-09: Potency distinction resolved. Both Engineer Discipline upgrades use global Discipline Potency (1.1*1.3225*1.05=1.5274875); both Technician Fixture upgrades use effective Technician Alien Potency (1.36*1.12*1.1*1.05*1.075=1.8912432). All four displayed per-point bonuses reproduced. See Crew splicing system documentation. Nonzero allocated rank scaling pending.


### Controlled Fixture Discipline rank allocation validation (2026-12-09)

Player screenshots hold Engineer Discipline at 364, with displayed bonus +1.11201 per rank point. Global Discipline Potency 1.5274875 yields 0.002*364*1.5274875=1.1120109. At allocated points 0/1/2/3/4, observed current effects x1/x2.112/x3.224/x4.336/x5.448 match 1+R*1.1120109 to displayed precision. Available rank points decline 57→53. Additive within-upgrade rank scaling is verified for Fixture Discipline; exponential scaling ruled out. Generalization to Alien Potency-based upgrades remains pending controlled Enhanced Fixtures test. No SQL/application changes.


### Controlled Enhanced Fixtures rank allocation validation (2026-12-09)

Player screenshots show Technician Verdanix435, Researcher564, Phenomenologist106, total1105 (Engineer has no Verdanix). Previously reconciled Technician effective Alien Potency1.8912432 predicts per-point bonus 0.0008*1105*1.8912432=1.6718589888, matching displayed +1.67186. At rank allocations0/1/2/3 observed current effects x1/x2.6719/x4.3437/x6.0156 match 1+R*1.6718589888 to displayed precision. Available rank points85→82. Wraithtex progresses during test while Verdanix and per-point coefficient stay constant. Together with prior Fixture Discipline controlled test, this verifies additive rank scaling for both global Discipline Potency and member-specific Alien Potency branches. Generalized candidate for other multiplicative Crew upgrades is 1+R*c*X*P; Fixture Enlightenment and Corrupt Fixtures per-point coefficients/scopes validated earlier, but nonzero allocation not independently tested for those two. Do not extrapolate to other operation types without evidence. No SQL/application changes.


### Fixture recovery save comparison (2026-12-11 UTC)
Decoded 045932 -> 050333 exports (241 seconds, sector 155 unchanged). Row 4 upgrades FixtureTitanDamage1, FixtureTitanDefense1, FixtureTitanSynthSpeed1, FixtureTitanOverdrive1, FixtureStrataExpertise, FixtureSpecimenGain each amount_have and amount_purchased 0->5; FixtureAdaptationSpeed 0->4. All seven unlocked. Fixture controller selected_upgrade empty -> FixtureAdaptationSpeed, progress 0 -> 1.650609901533695e39, progress_needed 1 -> 1.12e40; auto_cheapest=true, auto_continue=false, use_queue=true, stop_synth=false. FixtureQueue.loop_queue=true, queue_queue list field queue_list_load empty. Available FixturePoint 283846500 and lifetime gained 6742025691 unchanged despite 34 completed levels. Track creation progress separately from FixturePoint balance. No recipe mastery changes. Engineer and Technician AMasteryGain2 increased 0->15 and 0->11 respectively; individual speed contributions and exact creation rate not isolated. No SQL or TypeScript changes.


### Titan Fixture creation cost curve (2026-12-11 UTC)
Save checkpoint 050333: FixtureAdaptationSpeed current level 4, target 5, progress_needed 1.12e40. Checkpoint 050619: FixtureTitanDamage1 current level 7, target 8, progress_needed 8.96e40. Player explicitly confirms all seven Titan Fixtures share the same curve and each level doubles the creation requirement. Therefore derived base requirement is 7e38 at current level 0, C(L)=7e38*2^L; total for n additional levels is 7e38*2^L*(2^n-1). Applies to FixtureTitanDamage1, FixtureTitanDefense1, FixtureTitanSynthSpeed1, FixtureTitanOverdrive1, FixtureStrataExpertise, FixtureSpecimenGain and FixtureAdaptationSpeed. Base requirement is derived from two save observations and player-confirmed scaling, not directly captured at level zero. Creation requirement is not elapsed seconds; timing requires the effective creation rate, including changes during crafting. No cap or extrapolation beyond observed levels independently verified. No SQL/TS changes.


### Titan Row 4 Fixture initial creation cost (2026-12-12 local)
Screenshot 041241 shows Titan Damage Fixture L0/50, next creation requirement7e38, effect x1.2 per level, current x1, estimated creation time257 days21:43:10. Player explicitly confirms all Row4 fixtures share this base cost. Seven previously mapped fixtures: FixtureTitanDamage1, FixtureTitanDefense1, FixtureTitanSynthSpeed1, FixtureTitanOverdrive1, FixtureStrataExpertise, FixtureSpecimenGain, FixtureAdaptationSpeed. Prior observed effect factors respectively1.2/1.2/1.2/1.2/1.05/1.2/1.3. Shared initial creation requirement7e38, individual effect factors separate; cost scaling not established from L0 alone. Max50 directly shown for Damage and previously Adaptation; other caps not independently verified by this screenshot. No SQL/application changes.


### Row 4 Fixture cost scaling corroboration (2026-12-12 local)
Screenshot 041739 confirms Titan Damage L1/50, next creation requirement1.40e39, current effect x1.2, estimated creation time5s. Prior L0 requirement7e38 establishes first cost ratio2. Candidate shared Row4 cost C(L)=7e38*2^L independently matches earlier Adaptation Speed L20 requirement7.34e44 (prediction7.340032e44). Shared base cost confirmed by player; shared scaling strongly supported for Damage and Adaptation, not independently verified for remaining five. No SQL/application changes.


### Titan Damage Fixture level 2 cost checkpoint (2026-12-12 local)
Screenshot 041818 confirms Titan Damage L2/50, next creation requirement2.80e39, effect x1.44, estimated creation time11s. Three consecutive costs at L0/1/2 match 7e38*2^L exactly at displayed precision; effect matches 1.2^L. Earlier Adaptation Speed L20 cost7.34e44 independently corroborates shared cost model. Remaining five fixtures' cost scaling not independently verified. No SQL/application changes.


### Shared Fixture cost rule confirmed (2026-12-12 local)
Player confirms all fixtures have the same cost at every level. In the immediate Row 4 context this confirms the shared creation requirement C(L)=7e38*2^L for all seven Titan fixtures, superseding earlier pending individual cost-curve validation. Individual effect multipliers remain separate. Do not extrapolate the Row 4 base cost to earlier rows without checking their reference data. No SQL/application changes.


### Titan Damage Fixture level 5 checkpoint
Screenshot 042030 confirms L5/50, next creation requirement2.24e40, damage multiplier2.4883, estimated creation time22s. Matches shared cost7e38*2^5 and individual effect1.2^5=2.48832 at displayed precision. No new formula or SQL/application changes.
