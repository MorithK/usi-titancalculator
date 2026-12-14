# Reactor

**Documentation status:** Initial source-grounded outline. **Formula verification:** Incomplete.

**Primary reference:** [Unnamed Space Idle Wiki — Reactor](https://spaceidle.game-vault.net/wiki/Reactor). Additional observations come from the player's saved-game and bonus snapshots.

## Game mechanics

The Reactor converts **Void Matter into Void Power** and provides buffs to other systems. Wiki documentation describes separate Void Power generation, storage/capacity and Overdrive mechanics. The **Massive Reactor** upgrade changes how boosts are sustained; its early unlock rules may differ from the user's current Titan-era state.

## Observed modifier destinations

The user identified Reactor contributions to Veil Fragment Gain, Synth Speed, Warp Discharge Speed, Titan Battle, Compute Throughput, Resistance Rate, Specimen Gain, Fixture Speed, Shifted Fragment Gain, Discipline Mastery, Strata Expertise Gain and Capital Resource Gain.

These are **targets**, not already-verified source formulas. `Massive Reactor: Synth Speed` is observed in [Synth Speed](../bonuses/Synth/synth-speed.md) as ×7.25e8 for one captured save.

## Calculator requirements

Track Reactor upgrades, output/storage, active boosts, powercells, and any sustained/fixed versus resource-dependent effects separately. Evaluate active buffs and export typed modifiers to target stats. Do not assume all sources are active simply because unlocked.


## Next steps

Map saved keys and numeric formulas, verify against at least one game snapshot, then link the implemented calculation and its tests.

**Last reviewed:** 2026-12-08.


## Powercells — complete effect catalog (2026-12-08)

Capital Cells 1–3 and Titan Cells 1–3 transcribed from [Reactor wiki Powercells](https://spaceidle.game-vault.net/wiki/Reactor#Powercells), rechecked 2026-12-08. Titan Cell 4 supplied directly by player from in-game tooltips; wiki currently lists only its unlock heading. Preserve game terminology (including Adaption Speed) while mapping to canonical stat identifiers separately. Each position has one effective level shared by all its emitted effects. Each listed target receives its own multiplier `factor^effectiveLevel`; never allocate extra activation positions to multi-target upgrades.

| Era | Cell | Position | Upgrade | Target stat(s) | Factor per level |
|---|---:|---:|---|---|---:|
| Capital | 1 | 1 | Battle | Capital Damage; Capital Max Shields | 1.25 |
| Capital | 1 | 2 | Specimen Research | Bonus to Specimen Research | 1.25 |
| Capital | 1 | 3 | Synth Speed | Synth Speed | 1.3 |
| Capital | 1 | 4 | Mastery | Mastery Gain Multiplier | 1.2 |
| Capital | 2 | 1 | Fighters | Fighter Damage; Fighter Durability | 1.1 |
| Capital | 2 | 2 | Base 6 Production | Base 6 Production Multiplier | 1.3 |
| Capital | 2 | 3 | Fighter Efficiency | Fighter Efficiency | 1.3 |
| Capital | 2 | 4 | Fixture Speed | Fixture Creation Speed | 1.15 |
| Capital | 3 | 1 | AF Research Bonus | Bonus to Applied Research; Bonus to Fundamental Research | 1.5 |
| Capital | 3 | 2 | Specimen Gain | Specimen Gain Bonus | 1.3 |
| Capital | 3 | 3 | Warp Discharge Speed | Warp Discharge Speed | 1.1 |
| Capital | 3 | 4 | Battle | Capital Damage; Capital Max Shields | 1.2 |
| Titan | 1 | 1 | Veil Fragment Gain | Veil Fragment Gain | 1.1 |
| Titan | 1 | 2 | Synth Speed | Synth Speed | 1.2 |
| Titan | 1 | 3 | Warp Discharge Speed | Warp Discharge Speed | 1.05 |
| Titan | 1 | 4 | Battle | Titan Damage; Titan Max Shields | 1.25 |
| Titan | 2 | 1 | Compute Throughput | Compute Throughput | 1.5 |
| Titan | 2 | 2 | Resistance Rate | Resistance Rate | 1.2 |
| Titan | 2 | 3 | Specimen Gain | Specimen Gain Bonus | 1.25 |
| Titan | 2 | 4 | Fixture Speed | Fixture Creation Speed | 1.15 |
| Titan | 3 | 1 | Shifted Fragment Gain | Antum Fragment Gain; Penum Fragment Gain | 1.15 |
| Titan | 3 | 2 | Discipline Mastery | Discipline Mastery Gain Multiplier | 1.2 |
| Titan | 3 | 3 | Strata Expertise Gain | Strata Expertise Gain | 1.15 |
| Titan | 3 | 4 | Capital Resource Gain | Capital Resource Gain | 1.2 |
| Titan | 4 | 1 | Battle | Titan Damage; Titan Max Shields | 1.25 |
| Titan | 4 | 2 | Alignment Gain | Alignment Gain Multiplier | 1.15 |
| Titan | 4 | 3 | Adaption Speed | Adaption Speed | 1.4 |
| Titan | 4 | 4 | Base 7 Components | Base 7 Antum Components Production Multiplier; Base 7 Penum Components Production Multiplier | 1.2 |

Total: 7 cells, 28 upgrade positions, 36 individual stat effects (Capital 12 positions/16 effects; Titan 16 positions/20 effects). Capital offsets [0,3,9], baseline start 1e9, max 12; Titan offsets [0,2,7,16], baseline start 1e22, cap not established. All cells have four positions. Baseline recurrence T(B+1)=T(B)*5*N(B), N unlocked cells. Permanent cell level max(0,B−unlockLoop); a partial-loop threshold at position j in reordered unlocked cells is T(B)*(5*N)^(j/(4*N)). Temporary extra level only when charge speed reaches threshold; completed baseline retained, no extra at cap. One-cell and four-cell Titan threshold spacing directly screenshot-validated; Capital and intermediate counts generalized, not independently screenshot-tested. See [Fixture Creation Speed mapping](../mapping/Synth/fixture-creation-speed.md) for numeric evidence. Save controller fields previously identified: max_loops_achieved, powercells_save_order, current_ship_class, powercells_locked. Use generic Overdrive Charge Speed, not system-specific charge rates.

Reference design proposal (not deployed): cell reference (era, cell, unlock loop), upgrade reference (cell, position, name), effect reference (upgrade, target stat, factor), integrated with canonical bonus registry. Preserve distinct Cell 1 and Cell 4 Battle source identities despite matching target/factor. No database schema or application changes in this pass.


### Titan loop 10 recovery checkpoint (2026-12-11 UTC)
Decoded 055053 -> 055640 exports: ReactorController.max_loops_achieved['3'] 9 -> 10; Capital ['2'] remains 12; current_ship_class=3, powercells_locked=false, Titan order titan_cell1/2/3/4 unchanged. Existing unlock offsets imply permanent Titan cell levels 10/8/3/locked (previously 9/7/2/locked). This directly confirms saved loop progression; individual displayed cell levels, current partial-loop thresholds and charge speed were not independently checked in this pair. No SQL/application changes.


### Three-cell partial-loop threshold verification (2026-12-11 UTC)
Screenshot image(20261211-055759).webp confirms Titan baseline loop 10 at 8.438e31, permanent levels 10/8/3, Cell 4 locked until loop 16 at 9.61e38. Exact model T(10)=1e22*5^2*10^5*15^3=8.4375e31; T(11)=1.265625e33; T(16)=9.61083984375e38. All twelve displayed thresholds match T(10)*15^(j/12), j=1..12, within display rounding. Current OD charge 9.037e31 below first threshold 1.057e32; no temporary bonus levels. UI loop progress 7% is consistent with fractional position count 12*log_15(charge/T(10))/12 only if additional UI scaling applies; simple logarithmic full-loop fraction is 2.53%, so do not equate displayed progress percentage to that fraction. UI percentage calculation remains unresolved. No SQL/application changes.


### Crew focus and temporary Powercell effects (2026-12-11)
Player confirms Crew Fixture and Reactor bonus configurations compete for allocations and cannot be run simultaneously at their respective full strengths. Earlier Reactor/pushing checkpoint: Overdrive Charge Speed 5.282e34, Titan Cell 1 Battle effective level 13, x18.1899; later Fixture configuration: charge speed 1.17e32, Battle x14.55 (consistent with effective level 12). Completed loops and earned Fixture levels are retained; partial-loop Powercell effects depend on current charge speed. Recompute active Crew and dependent Powercell effects on configuration changes; never combine incompatible peak configurations. Exact allocation conflicts and other concurrent modifier changes have not been isolated.


### Permanent Titan loop 13 checkpoint (2026-12-11)
Directly decoded exports 092615 and 092830, embedded timestamps 1796981171.822 and 1796981305.136 (133.314 seconds apart). `max_loops_achieved` changes from {"2":12,"3":12} to {"2":12,"3":13}. Player confirms Crew switched from Fixtures to Reactor bonuses, completing loop 13. All seven Titan Fixture amount_purchased values remain 20; sector 165 and distance 131943.379190625 unchanged. Distinguish saved completed loop count from temporary effective node level. Retention of the newly earned baseline on the next focus switch is predicted by the existing mechanic, not independently tested in this pair. Exact live charge speed and Crew allocation differences not extracted here.


### Loop 13 partial-node threshold verification (2026-12-11)
Live screenshot image(20261211-093015).webp: charge speed 4.192e35, baseline loops 13 at 2.848e35, next full loop 4.271e36, displayed loop progress 9%. Cell levels 13/11/6/0, Cell 4 unlocks at loop 16 (9.61e38). Sequential thresholds: 3.569e+35, 4.472e+35, 5.604e+35, 7.023e+35, 8.801e+35, 1.103e+36, 1.382e+36, 1.732e+36, 2.170e+36, 2.720e+36, 3.409e+36, 4.271e+36. First Cell 1 node active, second partially filled. Three unlocked cells give candidate threshold T(13)*15^(j/12) for j=1..12, exact baseline 2.847656250000e+35; predicted thresholds 3.568578e+35, 4.472010e+35, 5.604158e+35, 7.022924e+35, 8.800870e+35, 1.102893e+36, 1.382104e+36, 1.732002e+36, 2.170481e+36, 2.719967e+36, 3.408562e+36, 4.271484e+36. Maximum relative discrepancy 0.0222%, consistent with display rounding. This validates geometric node thresholds at baseline 13 independently of the UI loop progress percentage. Displayed 9% is not reproduced by simple linear or logarithmic interpolation of charge speed; its formula remains unresolved. Earlier baseline 12 fourth-node threshold also matches the same formula. No application or SQL changes.


### Two-cell Titan partial-loop verification (2026-12-12 local capture)
Screenshot 030701: baseline5 at2.500e26, charge5.000e26, next full loop2.500e27, Cell1 level5, Cell2 level3, Cells3/4 locked until loops7/16. Eight displayed thresholds 3.334e26,4.446e26,5.928e26,7.906e26,1.054e27,1.406e27,1.875e27,2.500e27 match T(5)*10^(j/8), j1..8, within display rounding. First two Cell1 effects active, third partially filled. Together with earlier one-, three-, and four-cell observations all Titan unlocked cell counts now have direct threshold evidence. UI loop progress20% matches floor(100*charge/next_full_threshold); earlier loop10 9.037e31/1.265625e33 gives floor7%, loop13 4.192e35/4.271484375e36 gives floor9%, supporting this candidate UI formula rather than linear interpolation from current baseline or logarithmic spacing. Behaviour below retained baseline or at cap untested. Capital threshold generalisation remains separate. No SQL/application changes.


## U170 post mixed-focus validation (2026-12-14 UTC)
Player live extract after 025400 save, not precisely synchronized with combat or Synth extracts. Base1, 38 grouped factors, total1.73e38, rounded product1.735518433e38 (+0.319%). Confirmed T2L10 Overdrive Booster 6+2L=x26, L25 Titan Overdrive Fixture 1.2^25=95.3962, Antumbra depth20 OD 1.2^(20-4)=18.48842589. Nine research contributions x52.33 vs eight x34.88 earlier, ratio1.5003 consistent with one x1.5 contribution, not universal formula for all nine. Ship innate Titan Utilities x5.31e4 unchanged. Distinguish Titan Synth x1.95 from active module x26. At charge1.73e38, T(15)=6.4072265625e37, T(16)=9.61083984375e38, geometric thresholds with three unlocked cells and natural order put all four Cell1 nodes above activation threshold (fourth1.580157951e38, fifth1.980195666e38). Predicted effective Cell1 L16 if baseline15 and natural order, consistent with contemporaneous Battle x35.53=1.25^16 and Synth x430.78 approx 1.3^12*1.2^16. This is cross-stat corroboration, not direct verification of saved baseline or reordered cells; higher retained baseline and non-synchronization must be checked. No new SQL/application changes.
