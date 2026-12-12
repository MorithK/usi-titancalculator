# bonus to specimen research

**Raw:** [Game bonus extract](../../bonuses/Research/bonus-to-specimen-research.md). **Target domain:** Research. **Verified formulas:** none asserted.

Base: 1; captured stat total: 1.13e43; visible entries: 24. Missing: Missing:.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| Alien Synth: Alien Integration | multiply | x41 | Alien Synth | TBD | Unverified |
| Fixture 2: Specimen Research | multiply | x8.40e7 | Fixture 2 | TBD | Unverified |
| Shard: Capital Research Shard XIV | multiply | x2 | Shard | TBD | Unverified |
| Reinforce: Task List Upgrade | multiply | x4 | Reinforce | TBD | Unverified |
| Ship: Titan Utilities | multiply | x8 | Ship | TBD | Unverified |
| Powercell: Specimen Research | multiply | x14.55 | Powercell | TBD | Unverified |
| 8x Research: Specimen Research | multiply | x253.24 | Research | TBD | Unverified |
| Research: Specimen Research Tech | multiply | x4.91e9 | Research | TBD | Unverified |
| 3x Warp: Specimen Research Bonus | multiply | x1.698e5 | Warp | TBD | Unverified |
| 2x Residuum: Specimen Research | multiply | x13.12 | Residuum | TBD | Unverified |
| Oizys: Specimen Research | multiply | x3 | Oizys | TBD | Unverified |
| Phonoi: Specimen Research | multiply | x3.5 | Phonoi | TBD | Unverified |
| 2x Rumina: Specimen Research | multiply | x9 | Rumina | TBD | Unverified |
| Senectus: Specimen Research | multiply | x2 | Senectus | TBD | Unverified |
| Ullr: Specimen Research | multiply | x3.5 | Ullr | TBD | Unverified |
| 5x Splicing Corruption: Specimen Research Support | multiply | x243 | Splicing Corruption | TBD | Unverified |
| 7x Achievement: Specimen Research Achievement | multiply | x1.4071 | Achievement | TBD | Unverified |
| AI Fleet: AI Specimen Research | multiply | x1.25 | AI Fleet | TBD | Unverified |
| Reinforce: Reinforce Bonus | multiply | x2 | Reinforce | TBD | Unverified |
| 2x Reinforce: Specimen | multiply | x12 | Reinforce | TBD | Unverified |
| Reinforce: Research Improvement | multiply | x8 | Reinforce | TBD | Unverified |
| Reinforce: Titan Building | multiply | x4 | Reinforce | TBD | Unverified |
| Reintegration: Specimen Research | multiply | x5 | Reintegration | TBD | Unverified |
| 5x Fleet: Specimen Research | multiply | x1168.75 | Fleet | TBD | Unverified |

## Source classification

**Era:** pre-Titan/Titan unverified per source. **Simulation:** static imported baseline vs mutable progression vs equipped/active conditional unverified. Prior-era sources can change between imports even if read-only within this calculator. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.


## Capital Research Shard XIV dissonance (2026-12-12)
Victoria's tooltip 192445: tier14, resonance1e10/1e10, eligible native slots Pink/Blue/Green; Orange Link Zephyrion/Yttaldar/Xyloquant research x474 each; Pink general specimen research x33.3; Blue applied/fundamental x5069 each; Green Wraithtex/Verdanix research x474 each. Antumbra Dissonance83.15/1000, gain0.16399/s, ETA1:33:10, white slot doubles gain, x1.4 per sector above164 with smooth distance-based growth. Dissonance effect x1.08315 supports candidate 1+D/1000, cap x2; grouped regular and dissonance effect projected x66.6 at cap. Earlier live grouped x35.71 at a different time; do not equate earlier save dissonance with later tooltip. ETA (1000-83.15)/0.16399=5590.9s, consistent with tooltip. Exact distance interpolation and native bonus precision unverified. White slot gain multiplier is distinct from effect multiplier. No SQL/application changes.


### Capped validation (2026-12-12)
Victoria confirms Dissonance completion before Crew switch. Live general Specimen Research 1.46e44 -> 2.73e44; grouped Research XIV 35.71 -> 66.6; all other 23 displayed grouped factors unchanged. Shard ratio 1.8650238; rounded total ratio 1.869863, consistent with rounding. Cap 1000 gives 33.3 * (1 + 0.001*1000) = 66.6, corroborating earlier intermediate tooltip D83.15 effect1.08315. Save 220802 (embedded 22:07:39.048 UTC, 3258 records/304 unique keys) now includes capital_research_shard_14 in completed_dissonance.antumbra_dissonance, independently confirming current completion. Linear model supported at intermediate and cap points; exact unrounded coefficients and distance-based gain interpolation remain unverified. No SQL/application changes.


### Active Researcher validation (2026-12-12)
Victoria supplied live post-Crew breakdown: total2.06e48 versus capped-shard pre-Crew2.73e44. Added Spliced Researcher Alien Study x83.04 and Alien Corruption x90.92; all 24 previous grouped factors unchanged. Combined rounded Crew factor 7549.996800000001; predicted total 2.0611491264e+48, matching display precision. Active specialist contributions multiply independently of existing 5x Splicing Corruption Specimen Research Support x243, which remains unchanged. No Specimen Examiner module entry in this snapshot. This verifies stacking/activation comparison, not underlying skill level or potency formulas. No new save supplied for this checkpoint. No SQL/application changes.
