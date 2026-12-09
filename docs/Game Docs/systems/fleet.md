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

Separate from Artifact upgrades. Player supplied the following per-battle multipliers for Titan-relevant stats. Model candidate multiplier as factor^distinct qualifying battles cleared, not repeat clears. Galaxy 12 screenshot confirms 22/22 battles cleared, Fixture Speed x1.05 per clear; 1.05^22=2.9252607199 matches historical x2.93. Galaxy 11 screenshot confirms 23/23 and Compute Throughput x1.12 per clear, predicted maximum 1.12^23=13.5523472629. Exact saved qualifying battle-record selection remains to verify; `finished_first_time` is a candidate, not confirmed. Do not assume Artifact completion is equivalent to battle completion.

| Galaxy | Target stat | Factor per clear | Total battles confirmed |
|---|---|---:|---:|
| 06 | Mastery Gain | 1.04 | Pending |
| 07 | Base 6 Production | 1.2 | Pending |
| 08 | Overdrive Charge Speed | 1.04 | Pending |
| 09 | Skein Gain | 1.025 | Pending |
| 11 | Compute Throughput | 1.12 | 23 |
| 12 | Fixture Creation Speed | 1.05 | 22 |

G11/G12 are Titan-era variable progression. Earlier galaxies' mandatory completion/static status and battle counts not established by this screenshot. No SQL/application changes.
