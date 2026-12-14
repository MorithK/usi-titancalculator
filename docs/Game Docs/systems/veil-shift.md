# Veil Shift

**Documentation status:** Initial source-grounded outline. **Formula verification:** Incomplete.

**Primary reference:** [Unnamed Space Idle Wiki — Veil Shift](https://spaceidle.game-vault.net/wiki/Unlocks/Sector_Unlocks). Additional observations come from the player's saved-game and bonus snapshots.

## Scope

Veil progression includes Surface, Antumbra, Penumbra and reintegrated Umbra states; **historically unlocked** is not the same as **cleared in the current run**. A/B sector variants are distinct and should not be auto-completed together.

## Observed alignment statistics

- [Alignment Gain Multiplier](../bonuses/Veil%20Shift/alignment-gain-multiplier.md): observed **9.13**.
- [Normal Sector Scaling Coefficient](../bonuses/Veil%20Shift/alignment-normal-sector-scaling-coefficient.md): base **3** + **1** Reintegration alignment improvement = **4**.
- [Shifted Sector Scaling Coefficient](../bonuses/Veil%20Shift/alignment-shifted-sector-scaling-coefficient.md): likewise **4** in the captured snapshot.

Identical observed coefficients do not establish identical progression rules in every run.

## Calculator requirements

Track region, sector, variant unlock/clear state, depth and reintegration history separately. Apply only confirmed alignment modifiers. A reintegration can reset Titan components while retaining specific cross-system progression; reconstruct effective stats from **current** state, not historic highest sector.


## Next steps

Map saved keys and numeric formulas, verify against at least one game snapshot, then link the implemented calculation and its tests.

**Last reviewed:** 2026-11-26.

## Verified player-provided Veil clear modifier mapping (2026-11-29)

The following saved upgrade keys correspond to regional Veil Shift clear progression. These are **three separate target statistics**, not one general Veil bonus:

| Game save key | Regional clear | Target stat | Observed multiplier at depth 18 (sector 168) |
|---|---|---|---:|
| `VSACTitanDamage` | Antumbra | Titan Damage | ×5.5599 |
| `VSPCTitanShields` | Penumbra | Titan Shields | ×5.5599 |
| `VSUCTitanBattle` | Umbra | Titan Battle | ×26.6233 |

Prefixes: `VS` Veil Shift; `AC` Antumbra Clear; `PC` Penumbra Clear; `UC` Umbra Clear. The game explicitly states **×1.1 per Antumbra depth** for Titan Damage, **×1.1 per Penumbra depth** for Titan Shields, and **×1.2 per Umbra depth** for Titan Battle. Therefore their separate depth formulas are `1.1 ^ antumbraDepth`, `1.1 ^ penumbraDepth`, and `1.2 ^ umbraDepth`. At depth 18 these yield approximately ×5.5599, ×5.5599, and ×26.6233, matching the owner's observations. Keep the three depths independent when they diverge.

The observed 167A clear raised all three saved progression counters from 17 to 18. **Assuming Titan Battle multiplies both Titan Damage and Titan Shields** (as indicated by the matching saved combat-stat change), this predicts a one-depth jump in each of `1.1 × 1.2 = 1.32`. The paired saves record exactly ×1.32 changes in Titan Array base damage and Titan Shield max shields. This validates the **combined change for that checkpoint**, not necessarily the complete formula for every component or every sector. Reverse post-clear stats only after identifying all relevant intervening changes and the exact target metric; never treat all post-clear values as pre-clear by default.

See [Sector Clear Library paired-save evidence](../../Code%20Design/sector-clear-library-architecture.md).

## Post-reintegration region boundary and current end of content (player clarification, 2026-11-29)

On the player's **current post-reintegration run**, sectors **151–168** are merged Umbra regions. Clearing one of these sectors advances Antumbra, Penumbra and Umbra clear-depth counters together. The observed 167A → 168 transition therefore raised all three from depth 17 to 18 and produced the combined Titan combat-stat ×1.32 jump described above.

Starting with **sector 169**, progression returns to separate **Surface, Antumbra and Penumbra** regions. Those clear-depth bonuses **do not necessarily increase at the same time**; track each regional clear and depth independently, and do not apply a universal ×1.32 correction to 169+ clears. The player clarified on 2026-12-10 that only additional milestone rewards were not expected until a future game update; the Umbra merge boundary can continue increasing.

For the **current content update as reported by the player**, **sector 173** is considered **end of content (EOC)**. This is a content/progression milestone, **not the end of gameplay**: players can continue upgrading and maximizing other systems in preparation for later content. The EOC boundary and available reintegration rewards are **version-dependent**, not hardcoded lifetime caps.

**Implementation implications:** retain per-region progress, merged-vs-separated region state, game version/content boundary and post-EOC upgrade activity as distinct concepts. The save data and the associated game version should determine which rules apply; the examples above describe the reported current run and content update, not every past or future patch.


## Reintegration reward reference (2026-12-08)

Source: [Reinforce wiki, Reintegrate](https://spaceidle.game-vault.net/wiki/Reinforce#Reintegrate). Unlock after clearing sector155 in both Antumbra and Penumbra; rewards are milestone-based, not compounded per reset.

| Sector | Effects |
|---:|---|
| 155 | Titan Damage x4; Titan Max Shields x4; Synth Speed x2; Overdrive Charge Speed x2; Fixture Creation Speed x1.5; Veil Fragment Gain x1.5 |
| 156 | Bonus to Specimen Research x5 |
| 157 | Compute Throughput x4 |
| 158 | Specimen Gain Bonus x4 |
| 159 | Strata Growth Cap Per Completion x2 (player-confirmed) |
| 160 | Unlock Antumbra Overdrive Charge Speed x1.2 per effective depth and Penumbra Fixture Creation Speed x1.1 per effective depth, starting depth5 |

After sector160 reward earned, Antumbra Overdrive = 1.2^max(0,antumbra_depth−4), Penumbra Fixture = 1.1^max(0,penumbra_depth−4). Both apply globally, not only in active region, as confirmed by player screenshot. At depth20 these give x18.4884 and x4.595 respectively. Preserve separate reward-earned gating and depth levels; milestone ownership uses the player-confirmed `amount_have` field (0 or 1). Sector155 also permits next galaxy unlock at151 and reduces enemy scaling from158; exact scaling amount not specified here. No SQL/application changes.


### Reintegration save crosswalk and extended rewards (2026-12-08)

Player confirms reward sectors 155–168 and exact save names. Save names use a one-sector numeric offset from the reward sector in this catalog; store both explicitly. Ownership is binary `amount_have`, not `amount_purchased`. Player quotes `USI-SaveGame-latest-decoded.json`: R168Research amount_have=1 and R169SpliceAspects amount_have=0 (sector168 Reintegration not yet earned in that snapshot). Exact named file was not located in the current search; these examples are player-supplied, not independently re-read.

| Reward sector | Save name | Reward / mechanic |
|---:|---|---|
| 155 | `R156Reintegration` | Titan Damage x4; Titan Max Shields x4; Synth Speed x2; Overdrive Charge Speed x2; Fixture Creation Speed x1.5; Veil Fragment Gain x1.5 |
| 156 | `R157SpecimenResearch` | Bonus to Specimen Research x5 |
| 157 | `R158ComputeThroughput` | Compute Throughput x4 |
| 158 | `R159SpecimenGain` | Specimen Gain Bonus x4 |
| 159 | `R160StrataGrowthCap` | Strata Growth Cap Per Completion x2 |
| 160 | `R161VeilRegions` | Enables additional Antumbra Overdrive and Penumbra Fixture depth effects documented above |
| 161 | `R162Base6Production` | Base 6 Production Multiplier x100 |
| 162 | `R163TitanCombat` | Titan Damage x6; Titan Max Shields x6 |
| 163 | `R164Galaxy12` | Unlock Galaxy 12; reduces enemy scaling 165+ (numeric scaling change not supplied) |
| 164 | `R165SpecimenGrowing` | Specimen Birthing: replaces kill-based generation with automatic time-based generation, base 1.5e15/s regardless of sector |
| 165 | `R166Overdrive` | Overdrive Charge Speed x10 |
| 166 | `R167AlignmentImprovement` | Alignment gain per sector x3 -> x4; alignment-derived Shifted Fragment Gain factor 1.25^log10(Alignment) starting at 1e10; Normal and Shifted Sector Scaling Coefficient each +1 |
| 167 | `R168Research` | Bonus to Applied Research x50; Bonus to Fundamental Research x50 |
| 168 | `R169SpliceAspects` | Unlock third Aspect for Technician and Phenomenologist, no longer requires unlocking via Adaptions; +1 Splice Slot each |

Calculator already approximates kill-based Specimen income as a continuous rate (player clarification). R165SpecimenGrowing changes the rate source to game-defined passive base 1.5e15/s, rather than requiring a new production architecture; do not add kill-based income on top. Exact modifier applicability and alignment threshold behavior beyond supplied text remain to validate. Separate unlocks and mechanic changes from multiplicative effects. No SQL/application changes.


## Reintegration beyond the final milestone reward (2026-12-10)

Player-provided pre-Reintegration screenshots show Surface highest 173, Antumbra/Penumbra highest 171 and cleared 170 each; current merged boundary 168, proposed 170. Regional achieved depths A/P 21 and Umbra 19. The confirmation calls the merged sector boundary 'max Umbra depth' (168 -> 170), distinct from achieved numerical depth. It explicitly conditions additional bonuses on clearing the new sectors. Individual milestone rewards shown end at 168, but the merged boundary can advance beyond that; supersedes the earlier expectation that another game update was needed. Observed A/P damage/shield 1.1^21 = 7.4002; A OD 1.2^17 = 22.1861; P fixture 1.1^17 = 5.0545; U battle 1.2^19 = 31.948; U Strata Expertise 1.25^19 = 69.3889. Confirmation predicts damage and shields each x1.44 and Strata Expertise x1.5625 on two additional clears, consistent with these depth formulas. Applied/Fundamental Research each x2.10e6 at A/P depth21, candidate 2^depth, not independently verified across depths. Do not treat achieved depth as automatically equal to the new maximum merged sector at reset. Await paired post-Reintegration save for actual reset/retention semantics. No SQL or application changes.


### Final pre-Reintegration export, 2026-12-10

Player clarifies maximum Umbra 'depth' in confirmation refers to merged sector boundary; expects displayed depth 21 for all three regions immediately after Reintegration, subject to post-reset verification. May reach Umbra 171 before next game update. Pre-reset tooltip: Veil Umbra Titan Battle x31.95, Strata Expertise Gain x69.39. Decoded final export (version 0.90.2.3, compatibility 41, 3258 records) confirms amount_have and amount_purchased: VSACTitanDamage 21, VSACAppliedResearch 21, VSACOverdrive 17, VSPCTitanShields 21, VSPCFundamentalResearch 21, VSPCFixtureSpeed 17, VSUCTitanBattle 19, VSUCStrataExpertise 19. Use saved effective OD/fixture levels directly; do not subtract four again. Research 2^depth remains candidate. Need post-reset comparison to distinguish displayed depth, stored level and effective bonus timing.


### Confirmed immediate post-Reintegration reset (2026-12-10)

Post-reset screenshots and decoded Pasted text(20261210-222427).txt confirm merged boundary 170 while all three achieved depths reset to zero and every depth multiplier returns to x1. Regional array charge x1.1 and capacity x1.2 remain available in Umbra. VeilController: current_layer=3; highest_sector=[173,171,171,169]; highest_sector_this_reinforce=[150,150,150,150]; sectors_cleared_this_run=[[],[],[],[]]; umbra_sector_number=171. Thus this field is one greater than displayed merged boundary in this sample. All eight depth records listed above have amount_have=0, amount_purchased=0, unlocked=true, persist_override=false. Historical unlocks, merged boundary and current-run achieved depth are independent. Depth effects must be derived from current-run records, not historical maximum or merged boundary. Reintegration milestone rewards and regional conditional bonuses are separate. Pre-reset reference filename supplied by player: 2026_12_10T162012_R010_S171_manual.save (not independently retrieved in this step). Exact per-clear increment and variant handling remain to be tested with subsequent exports.


### First merged sector clear (2026-12-10)

Decoded export Pasted text(20261210-223042).txt, game 0.90.2.3 compatibility 41, verifies current_layer=3, historical highest_sector=[173,171,171,169], highest_sector_this_reinforce=[151,151,151,151], umbra_sector_number=171. All four sectors_cleared_this_run arrays contain exactly onehundred_fifty. Clearing sector 150 in Umbra therefore registers the clear and next unlock across all four regions. VSACTitanDamage, VSACAppliedResearch, VSPCTitanShields, VSPCFundamentalResearch, VSUCTitanBattle, VSUCStrataExpertise each have amount_have=amount_purchased=1; VSACOverdrive and VSPCFixtureSpeed remain 0. All eight unlocked=true, persist_override=false. Supports synchronized depth progression for ordinary merged sectors. Expected combined Veil damage/shield factor 1.32; live tooltip not captured. Next useful evidence: depth 5 (sector 155 unlocked) to verify offset bonuses, and a single A-variant clear at sector 156 to isolate variant handling. No application/database changes.


### Second merged sector clear (2026-12-10)

Decoded 223802 export: sector 151 cleared, all four current-run highest values 152, each cleared list contains onehundred_fifty and onehundred_fiftyone; historical highest [173,171,171,169], merge boundary field 171 unchanged. Six primary depth records increment 1->2, OD/fixture remain zero. Expected combined Veil battle factor 1.7424; tooltip not independently observed.


### Second merged clear (2026-12-10)
Decoded Pasted text(20261210-223802).txt compared with 223510: all four current-run highest sectors 152, all four clear lists contain onehundred_fifty and onehundred_fiftyone. Historical maxima [173,171,171,169] and umbra_sector_number=171 unchanged. Six depth purchase levels increment 1->2; OD and fixture remain zero. Confirms ordinary merged clear behavior at depth 2; live multipliers not independently observed.


### Sector 154 unlock checkpoint (2026-12-10)
Decoded exports 231647 and 232230 confirm all four current-run highest sectors increase 153->154, all four cleared lists contain sectors 150–153, six primary depth levels 3->4 and OD/fixture remain zero. Historical maxima and umbra_sector_number=171 unchanged. Player confirms Compute Enhancer utility unlock on clearing 153; CoreTitanComputeEnhancer5 absent in prior export, present in latest with amount_have=amount_purchased=16, unlocked=true, auto_upgrade=true, persist_override=false. This is evidence of an absent-to-present component record transition, not merely a zero-to-positive level change. Live multiplier tooltips not verified. No SQL or application changes.


### Sector 155 unlock and depth offset verification (2026-12-10)
Decoded exports 232230 -> 232713: all four current-run highest sectors 154->155; all four cleared lists contain sectors 150–154. Six primary depth records increase 4->5, VSACOverdrive and VSPCFixtureSpeed increase 0->1, directly confirming the four-depth offset at its activation threshold. Saved levels already incorporate the offset; do not subtract four again. Expected multipliers x1.2 and x1.1 respectively, live tooltips not captured. CoreTitanSpliceLab6 newly present, amount_have=amount_purchased=5, unlocked=true, auto_upgrade=true, persist_override=false. Player confirms utilities unlock at level zero and automatic purchasing explains positive levels in initial captured exports (Compute Enhancer 16, Splicing Lab 5). Unlock and purchase must be separate operations. No SQL/TS changes.


### Live depth-5 multiplier verification (2026-12-10)
Player screenshot image(20261210-233122).webp shows current sector 155 Umbra, merged boundary 170, all three depths 5. All eight predicted factors match the live UI: A damage 1.61051, applied research 32, OD 1.2; P shields 1.61051, fundamental research 32, fixture 1.1; U battle 2.4883, strata expertise 3.0518 (rounded). Combined with paired save evidence and pre-reset higher-depth observations, supports formulas 1.1^D, 2^D, 1.2^max(0,D-4), 1.1^max(0,D-4), 1.2^D, 1.25^D. When evaluating saved purchase levels use raw level directly, no second offset. Screenshot also shows global and regional alignment gain sector bonus x1024, enemy stats bonus x320–640 at 155, alignment 2.05e6, gain 6881.28/s, enemy reduction up to 40.87x, shifted fragment bonuses x1, array charge x1.1 and capacity x1.2. Alignment formulas not isolated by this screenshot. A/B clear behavior remains pending.


### Numbered sector depth versus variant completion (2026-12-11 UTC)
Player explicitly confirms clearing 156B does not grant another depth after 156A. Model depth progression by numbered sector advancement, not count of A/B clear records; retain distinct variant completion flags. Screenshot 054645 at sector 156 shows all three depths 6, merged through 170; damage/shields 1.77156, applied/fundamental research 64, OD 1.44, fixture 1.21, battle 2.986, expertise 3.8147, matching existing formulas. Global and regional sector alignment gain bonuses 4096, alignment 2.35e8 each, gain 1.10e5/s, enemy reduction up to 137.12x, enemy stats bonus 640–1280, shifted fragment gain 1, array charge 1.1/capacity 1.2. A/B rule player-confirmed; paired post-156A/B save validation pending. No SQL/application changes.


### 156A clear verification
Decoded 2026-12-11 055008 -> 055053 UTC exports: highest_sector_this_reinforce [156,156,156,156] -> [157,157,157,157]; all four clear arrays add only onehundred_fiftysix_a, not B. All six primary Veil upgrades 6->7 and both offset upgrades 2->3 (amount_have and amount_purchased). Merged boundary unchanged (umbra_sector_number=171). Independently verifies first variant alone grants numbered sector advancement and depth. Second variant no additional depth remains player-confirmed, not independently tested in this pair.


### Alignment production reconstruction (2026-12-11 UTC)
Player stat breakdown: base 1, Splicing Humanity x1.5, 2x Fleet x4.38 (rounded), total x6.56. Candidate unrounded Fleet aggregate 4.375 gives global 6.5625. Screenshots at numbered sectors 155/156/157 show Surface and regional gain bonuses each 1024/4096/16384 (last rounded), and gain/s 6881.28/1.10e5/1.76e6. Candidate production model 0.001 * global Alignment Gain Multiplier * Surface bonus * regional bonus; each sector bonus 4^(S-150) in observed merged run with Reintegration improvement. Using candidate exact global 6.5625 predicts 6881.28,110100.48,1761607.68/s, matching display. Base rate inferred, not directly confirmed; exact Fleet factors and independent regional/Surface progression effects remain to reconcile. No SQL/application changes.


### Direct Alignment production tooltip verification (2026-12-11 UTC)
Screenshot image(20261211-055422).webp explicitly states Alignment/s = 0.001 * 4^(Current Region sector - 150) * 4^(Highest Surface sector - 150) * Alignment Gain Multiplier. At 157A the tooltip evaluates 0.001 * 4^7 * 4^7 * 6.5625 = 1.76e6, exact calculated rate 1761607.68/s. This confirms the preceding inferred base and global multiplier, and distinguishes CURRENT farming sector from highest Surface sector. Use normal and shifted scaling coefficients as separate inputs (both 4 in this snapshot; existing Reintegration documentation identifies base 3 and +1 upgrade). Alignment only accumulates in the relevant region, or both in Umbra. Do not use historical highest-ever Surface sector in place of current-run highest Surface sector (UI 157 despite historical 173). Fleet aggregate 4.375 follows from exact global 6.5625 and Humanity 1.5, individual Fleet source mapping still pending. Enemy reduction formula remains unverified. No SQL or application changes.


### Alignment enemy stat reduction tooltip (2026-12-11 UTC)
Screenshot image(20261211-055541).webp directly gives maximum enemy stat reduction = 1.8^log10(Alignment), with displayed Alignment 7.83e8 and reduction 186.37x. Earlier screenshots at 2.05e6, 2.35e8 and 3.95e8 corroborate the formula within rounding. Tooltip says 'up to'; exact application to individual enemies and handling of zero Alignment remain unverified. For a simulator, guard log10 at zero; a neutral factor of 1 at zero is a proposed boundary convention, not a verified game formula. No SQL/application changes.


### Sector 159 Fragment Gain checkpoint (2026-12-11 UTC)
060736 screenshot shows alignment 2.30e10, shifted fragment gain 1.08613, depth 9, rate 4.51e8/s. Candidate 1.25^max(0,log10(A)-10) predicts 1.084064 at displayed balance; discrepancy ~0.19%, not explained by rounding of 2.30e10 alone. Tooltip or simultaneous exact balance required. 060743 save seven seconds later has alignment 30764025776.0693 in both regions, all four run highest 159 and sector 158 cleared, primary depths 9 and offset levels 5. Do not pair screenshot multiplier with later balance. Tiberinus unlocked and selected in Warps.tether_target and TetherWarpCore.current_target; status Discharging. Four mastery upgrades and first damage/shield upgrades level 10, PAcclimation 4, all potency upgrades locked at 0. No SQL/application changes.


### Shifted Fragment Gain tooltip validation (2026-12-11 UTC)
Antum screenshot image(20261211-061236).webp: Alignment 1.61e11, gain x1.30931. Penum screenshot image(20261211-061257).webp: Alignment 1.70e11, gain x1.31632. Both tooltips state `1.25^log10([Alignment]) starting at 1e10`. Effective threshold-normalized model is 1 below or at 1e10, otherwise 1.25^(log10(A)-10), consistent with observed rounded balances and multipliers. Exact boundary and synchronized full-precision check remain pending; earlier 060736 discrepancy not fully resolved. Requires Reintegration Alignment Improvement. Evaluate independently for each region. Player-provided stat breakdown: base1, Compute Strata Nodes 1.5, Resource Shard XIII 2, Powercell Shifted Fragment Gain 1.52087, S. Fragment Tech 2.99, Residuum 3.05, Splicing Corruption 2.5, regional Veil factor 1.27407 Antum / 1.27773 Penum; totals 132.43/132.81. Source figures rounded and not simultaneous with later screenshots. Resource Shard XIII equipped effect x2 both; exact save key and dissonance scaling pending. Offline Antum tooltip 061055 gives 6979.72/s based on last kill, live 3969.54/s; distinguish offline and live production. No SQL/application changes.


### Sector 161 UI precision observation (2026-12-11 UTC)
image(20261211-062057).webp confirms all eight depth-11 bonuses and Alignment rate 1.15e11/s (exact model 115448720916.48). Displayed balance 1.63e13, enemy reduction 2357.08, shifted fragment gain 2.0487. Inverting existing formulas gives implied balances 1.6250980590156674e13 and 1.637189356847043e13 respectively; difference about 1.20913e11, equivalent to 1.047 seconds of current production. Asynchronous UI refresh is a plausible explanation for earlier small discrepancies, not independently verified. No formula changes. No SQL/application changes.


### Sector 163 regional Alignment scaling tooltip (2026-12-11 UTC)
Screenshot image(20261211-062728).webp shows regional Sector Gain Bonus tooltip: increases by 4x per sector, based on current sector. This corroborates current farming sector dependency of Alignment production, not enemy difficulty scaling. Both regional balances display 4.79e15, production 2.96e13/s, enemy reduction 1.01e4, fragment gain 3.5522. Existing formulas predict 10063.719591036643 and 3.552068959160539 from rounded balance. Enemy difficulty scaling remains a separate candidate. Prior 062219 to 062402 comparison reported elapsed Umbra game time 102.3021093334s and gain 1.889703627134597e14 per region, observed rate 1.847179534662493e12/s versus predicted 1.847179534663680e12/s; this is previously reported save-comparison evidence, not a fresh decode in this turn. No SQL or application changes.


### Sector 164 checkpoint (2026-12-11 UTC)
Screenshot image(20261211-065404).webp confirms depth 14 across Antumbra, Penumbra and Umbra, merged through 170. All eight depth effects agree with existing formulas. Alignment 1.15e17 per region, gain 4.73e14/s, reduction 2.26e4, shifted fragments 4.8322. Enemy bonus range 2.62e6–1.05e7 is consistent with candidate 10240 * 4^(sector-160) minimum and four times minimum maximum for sectors 160–164; not established beyond observed range. Player reports Ullr and Shockwave Cannon unlocked at 164; previous checkpoint reported CoreTitanShockwave0 at level 4 with auto upgrade, and five accessible zero-level Ullr upgrades (UllrODSpeed, UllrComputeThroughput, UllrStrataExpertise, UllrArrayCapacity, UllrSynth2). These save details are previously reported, not freshly decoded in this screenshot review. No formula changes.


### U170 depth, Alignment and enemy scaling checkpoint (032109 screenshot, 2026-12-14 UTC)
Player screenshot 032109 and supplied Alignment Gain Multiplier extract: Surface and both regional highest sector170, merged through170, all three depths20. Eight displayed depth factors match established formulas: A damage/P shields1.1^20=6.727499949, A applied/P fundamental2^20=1048576, A OD1.2^16=18.48842589, P fixture1.1^16=4.594972986, U battle1.2^20=38.33759992, U expertise1.25^20=86.73617380. Global and regional sector factors each 4^20=1099511627776 (display1.10e12). Alignment each1.43e26, gain7.08e22/s, global multiplier58.6. Five displayed grouped contributions product58.55431032, rounds58.6. Existing rate formula .001*4^20*4^20*58.6=7.084305303e22/s, consistent. Enemy reduction up to4.75e6: 1.8^log10(1.43e26)=4750487.1985, matches. Shifted fragment gain36.7754 each: threshold-normalized formula1.25^(log10(A)-10) at rounded A predicts36.7801779; implied A1.428084298e26 rounds to1.43e26, consistent. Array charge x1.1 and capacity x1.2 regional conditional bonuses remain displayed. Enemy stats bonus at170 x1.07e10–6.44e10, minimum fits earlier candidate10240*4^(S-160)=10737418240; maximum 6*minimum=64424509440 matches, whereas previous upper bound4*minimum would give4.294967296e10 and fails. Do not extend earlier 160–164 max/min ratio4 to170. Exact transition sector and enemy-specific application not established; keep enemy scaling distinct from alignment production and reduction. No new synchronized save, SQL/application changes.
