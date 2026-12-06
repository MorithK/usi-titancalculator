# Compute / Strata

**Documentation status:** Initial source-grounded outline. **Formula verification:** Incomplete.

**Primary reference:** [Unnamed Space Idle Wiki — Compute / Strata](https://spaceidle.game-vault.net/wiki/Compute). Additional observations come from the player's saved-game and bonus snapshots.

## Game mechanics

The wiki describes Compute as a progression system based on **allocating Compute Power across bars**, with Compute Speed changing the throughput each bar receives. Completed bars grant Compute Levels, whose gains may be modified separately. The wiki also describes **Strata Growths**, so the stat mapping should not collapse Compute Power, Compute Speed, Compute Throughput, and Strata Growth into one number.

## Calculator boundary

Import purchased Compute and Strata levels, bar state, allocations and related progression from the save; verify the precise JSON fields before implementing. Expose *effective* Compute/Strata modifiers to the shared stat layer, including Synth Speed, Titan outputs and other downstream stats.

## Outstanding research

- Which bar allocations persist through reinforce/reintegration?
- How are Strata levels and Growth Upgrade multipliers computed from saved progression?
- How does an externally supplied Compute multiplier affect gains versus speed?
- Determine whether current active bar progress is saved or needs a live stopwatch.


## Next steps

Map saved keys and numeric formulas, verify against at least one game snapshot, then link the implemented calculation and its tests.

**Last reviewed:** 2026-11-26.


## Strata Growths: four independently targeted upgrades (2026-12-06)

The in-game Compute Strata UI shows **four growth tracks**: Synth Speed, Warp Discharge Speed, Mastery Gain, and Overdrive Charge Speed. The Game Stat breakdown label `Compute Strata: Growth Upgrades` can occur against any of those stats; the **target-specific track's effect** is used, not one global value. Player screenshot at 8 completed Stratas: Synth ×20.2, Warp ×1.96, Mastery ×20.2, Overdrive ×5.8. Each track has its own progress, base growth and cap. Current screenshot differs from the 2026-11-24 wiki which lists Synth Base Growth 0.0125 instead of on-screen 0.00125 and omits Overdrive. Treat as version discrepancy, not proof of formula.

[Full mapping and evidence](../mapping/Compute/strata-growth-targets.md). Compute owns progression; Synth, Warp, Crew and Reactor consume respective effects.
