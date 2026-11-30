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
