# overdrive speed

**Raw:** [Game bonus extract](../../bonuses/Reactor/overdrive-speed.md). **Target domain:** Reactor. **Verified formulas:** none asserted.

Base: Finalizing Renovation: x5000; captured stat total: 2.54e33; visible entries: 36. Missing: Missing:.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| Compute Strata: Growth Upgrades | multiply | x1.84544 | Compute Strata | TBD | Unverified |
| Titan Synth: Titan Modules | multiply | x1.95 | Titan Synth | TBD | Unverified |
| Alien Synth: Antum Extract | multiply | x1.2 | Alien Synth | TBD | Unverified |
| Module: Overdrive Booster | multiply | x26 | Module | TBD | Unverified |
| Synth: Synth Overdrive Speed | multiply | x1.5 | Synth | TBD | Unverified |
| Fixture 3: Overdrive Speed | multiply | x95.4 | Fixture 3 | TBD | Unverified |
| Fixture 4: Overdrive Speed | multiply | x15.41 | Fixture 4 | TBD | Unverified |
| Shard: Overdrive Shard XI | multiply | x7.5 | Shard | TBD | Unverified |
| Shard: Versatile Shard XIV | multiply | x6 | Shard | TBD | Unverified |
| Base: Finalizing Renovation | multiply | x5000 | Base | TBD | Unverified |
| Reinforce: Task List Upgrade | multiply | x1.6 | Reinforce | TBD | Unverified |
| Ship: Titan Utilities | multiply | x5.31e4 | Ship | TBD | Unverified |
| Powercell: Overdrive Speed | multiply | x5.52 | Powercell | TBD | Unverified |
| 8x Research: Overdrive Charge Speed | multiply | x34.88 | Research | TBD | Unverified |
| 2x Research: OD Charge Tech | multiply | x9035.56 | Research | TBD | Unverified |
| Warp: Overdrive Charge Speed | multiply | x1.61051 | Warp | TBD | Unverified |
| 4x Residuum: Overdrive Speed | multiply | x15.89 | Residuum | TBD | Unverified |
| 2x Oizys: Overdrive Charge Speed | multiply | x1.3225 | Oizys | TBD | Unverified |
| Quirinus: Overdrive Charge Speed | multiply | x2 | Quirinus | TBD | Unverified |
| Rumina: Overdrive Charge Speed | multiply | x2 | Rumina | TBD | Unverified |
| 2x Senectus: Overdrive Charge Speed | multiply | x9 | Senectus | TBD | Unverified |
| Ullr: Overdrive Charge Speed | multiply | x2 | Ullr | TBD | Unverified |
| 2x Splicing: Overdrive Adaptation | multiply | x1.6359 | Splicing | TBD | Unverified |
| 2x Splicing Humanity: Overdrive Support | multiply | x5 | Splicing Humanity | TBD | Unverified |
| 2x Splicing Corruption: Overdrive Support | multiply | x4 | Splicing Corruption | TBD | Unverified |
| 9x Achievement: Overdrive Tier Achievement | multiply | x1.55133 | Achievement | TBD | Unverified |
| 2x Reinforce: Reinforce Bonus | multiply | x3 | Reinforce | TBD | Unverified |
| 2x Reinforce: Overdrive Charge Speed | multiply | x5.63 | Reinforce | TBD | Unverified |
| Reinforce: Overdrive Improvement | multiply | x3 | Reinforce | TBD | Unverified |
| Reinforce: Titan Building | multiply | x2 | Reinforce | TBD | Unverified |
| Reintegration: Reintegration | multiply | x2 | Reintegration | TBD | Unverified |
| Reintegration: Overdrive | multiply | x10 | Reintegration | TBD | Unverified |
| Fleet: Battle Clear Bonus | multiply | x2.03 | Fleet | TBD | Unverified |
| Fleet Unstable: Unstable Overdrive | multiply | x4.82 | Fleet Unstable | TBD | Unverified |
| 4x Fleet: Overdrive Charge Speed | multiply | x11.81 | Fleet | TBD | Unverified |
| Veil Antumbra: Overdrive Speed | multiply | x10.7 | Veil Antumbra | TBD | Unverified |

## Source classification

**Era:** pre-Titan/Titan unverified per source. **Simulation:** static imported baseline vs mutable progression vs equipped/active conditional unverified. Prior-era sources can change between imports even if read-only within this calculator. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.


## U170 post mixed-focus validation (2026-12-14 UTC)
Player live extract after 025400 save, not precisely synchronized with combat or Synth extracts. Base1, 38 grouped factors, total1.73e38, rounded product1.735518433e38 (+0.319%). Confirmed T2L10 Overdrive Booster 6+2L=x26, L25 Titan Overdrive Fixture 1.2^25=95.3962, Antumbra depth20 OD 1.2^(20-4)=18.48842589. Nine research contributions x52.33 vs eight x34.88 earlier, ratio1.5003 consistent with one x1.5 contribution, not universal formula for all nine. Ship innate Titan Utilities x5.31e4 unchanged. Distinguish Titan Synth x1.95 from active module x26. At charge1.73e38, T(15)=6.4072265625e37, T(16)=9.61083984375e38, geometric thresholds with three unlocked cells and natural order put all four Cell1 nodes above activation threshold (fourth1.580157951e38, fifth1.980195666e38). Predicted effective Cell1 L16 if baseline15 and natural order, consistent with contemporaneous Battle x35.53=1.25^16 and Synth x430.78 approx 1.3^12*1.2^16. This is cross-stat corroboration, not direct verification of saved baseline or reordered cells; higher retained baseline and non-synchronization must be checked. No new SQL/application changes.
