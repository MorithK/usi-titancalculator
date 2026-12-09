# Fleet

**Documentation status:** Scope clarified 2026-11-29; save-key and formula mapping incomplete.

**Primary reference:** [Unnamed Space Idle Wiki — Fleet](https://spaceidle.game-vault.net/wiki/Fleet). Supplement with decoded player saves and observed stat breakdowns.

## Role in the calculator

**Fleet is not presently a separate performance calculator.** The current target is to capture sufficient Fleet state so that *other* calculator systems can apply the upgrades/bonuses Fleet grants.

No currently scoped Core, Warp, Synth, Research, Compute or Crew calculator actions are expected to contribute back to Fleet. This is a current project boundary, not a permanent assertion about all game mechanics.

### Required state

- Individual **Galaxy completion/progression** (including relevant cleared difficulty or milestone, where evidenced by saves), analogous to tracking Warp nodes individually.
- **Artifact upgrades and relevant Fleet upgrades** obtained from Galaxies, using stable IDs, ownership/level and any activation conditions.
- A distinction between unlocked, cleared, owned, upgraded, active and persistent states.
- Import-derived progression snapshots and any persistence across reinforcement/reintegration as observed; never infer permanent ownership from `unlocked_sections`.

These records belong in a typed `PlayerWorkspace` Fleet progression/bonus-source slice, but this does **not** require a `FleetPanel` to simulate Fleet battles.

### How other systems consume Fleet

Each effective Fleet-origin modifier should expose a verified value and target stat via the shared calculation/modifier layer. Examples observed in existing snapshots include:

- `Fleet: Titan Damage` and `Fleet: Titan Battle` (Battle).
- `Fleet: Compute Throughput` and `Fleet: Battle Clear Bonus` (Compute).
- `Fleet: Base 7 Production` (Base).
- `Fleet: Battle Clear Bonus`, `Fleet Unstable: Unstable Synth Speed`, and `Fleet: Void Energy Replacement` (Synth).

**Do not** collapse all Fleet contributions into one multiplier; some have separate sources, requirements and targets. Snapshot multipliers are observed effective values, not a verified formula for every upgrade.

## Implementation boundary and next verification

1. Map Galaxy and artifact upgrade identifiers from saves and public reference data; distinguish per-Galaxy milestones and upgrades.
2. Determine persistence across resets/reintegration, and what completion means for each recorded key.
3. Trace every Fleet source in bonus snapshots to a save key and candidate formula; verify against multiple checkpoints.
4. Expose pure selectors / derived modifiers to shared calculators, not a separate guest/authenticated Fleet implementation.
5. Test that imported Galaxy changes update dependent bonuses without requiring a Fleet battle simulator.

See [Bonus Inventory](../bonuses/README.md), [Modifier Map](../modifier-map.md), and [Shared Workspace Architecture](../../Code%20Design/guest-first-architecture.md).



## Galaxy Battle Clear bonuses (2026-12-08)

Complete Galaxy 1–12 catalog transcribed from player screenshots. Battle Clear bonuses are distinct from Artifact upgrades. For multiplicative effects use factor^C, where C is distinct qualifying battles cleared (bounded by the total below); Galaxy 5 instead adds 0.01*C to Research Data Core Exponent. G01/G02/G10 each emit two separate effects (Capital Damage and Capital Max Shields). G04 maximum matches observed Synth Speed x10.83; G12 maximum matches observed Fixture Speed x2.93. Exact save selector remains unverified; finished_first_time is a candidate. G01–10 are Capital-origin, G11–12 Titan-origin; origin does not prove mandatory completion at Titan entry.

| Galaxy | Target | Per-clear operation | Maximum clears | Calculated maximum |
|---|---|---|---:|---:|
| 01 | Capital Damage/Shields | ×1.1 | 6 | ×1.77156100000 |
| 02 | Capital Damage/Shields | ×1.05 | 13 | ×1.88564914232 |
| 03 | Warp Essence Gain | ×1.2 | 17 | ×22.1861110674 |
| 04 | Synth Speed | ×1.1 | 25 | ×10.8347059434 |
| 05 | Research Data Core Exponent | +0.01 | 48 | +0.480000000000 |
| 06 | Mastery Gain | ×1.04 | 49 | ×6.83334937142 |
| 07 | Base 6 Production | ×1.2 | 15 | ×15.4070215746 |
| 08 | Overdrive Charge Speed | ×1.04 | 18 | ×2.02581651538 |
| 09 | Skein Gain | ×1.025 | 20 | ×1.63861644029 |
| 10 | Capital Damage/Shields | ×1.1 | 23 | ×8.95430243255 |
| 11 | Compute Throughput | ×1.12 | 23 | ×13.5523472629 |
| 12 | Fixture Creation Speed | ×1.05 | 22 | ×2.92526071992 |

No SQL/application changes. Save battle selection and mandatory/static status remain to reconcile.
