# Bonus Snapshot Inventory

**Last reviewed:** 2026-11-29. **Snapshots:** primarily supplied 2026-11-26 and subsequently expanded. **Purpose:** Index observed in-game bonus breakdowns and track which mathematical rules still need verification.

> **Important:** The previous inventory listed only six categories and 35 statistic files; it was generated before the later bonus documentation was added. Those counts and its completed/placeholder totals are **obsolete**. This revised index lists every category independently verified by GitHub file search; it is **not yet a certified full-file census**. All **13 top-level bonus categories** are now identified, including **Reactor**. Counts of individual files and formula-verification statuses still need a complete repository-tree audit before claiming they are exhaustive.

## Verified bonus categories

| Category | Scope |
| --- | --- |
| [Base](./Base/) | Base production and building bonuses |
| [Battle](./Battle/) | Titan combat stats and survivability |
| [Compute](./Compute/) | Throughput, Strata and iteration-related stats |
| [Cores](./Cores/) | Titan weapons, shields and other equipped Core stats |
| [Crew](./Crew/) | Global and specialist-specific stats, splicing and mastery |
| [Reactor](./Reactor/) | Overdrive charge speed and Reactor-related stats |
| [Research](./Research/) | Applied/Fundamental/Specimen research and gains |
| [Resource](./Resource/) | Capital, Veil, Antum and Penum resources |
| [Synth](./Synth/) | Synth, Alien Synth, fixtures and modules |
| [Titan Array](./Titan%20Array/) | Titan Array capacity |
| [Veil Shift](./Veil%20Shift/) | Alignment and sector scaling |
| [Void Device](./Void%20Device/) | **Independent Shard calculator**, shard links, drops and dissonance; cross-system effects feed Synth, Crew, Core and more |
| [Warp](./Warp/) | Warp charge/discharge, Residuum and Skein |

The folder names above follow existing repository paths. Some categories have deeper subdirectories, notably **Cores** (individual equipment) and **Crew** (All and individual specialists). A folder under `bonuses/` is a **source of observed statistics**, not automatically a separate UI tab or PlayerWorkspace domain.

### Documentation completeness

- The previous `35 tracked statistics` statement, category counts, and placeholder counts should no longer be used as project progress metrics.
- **Files containing in-game stat breakdowns:** Observed values represent one save's effective stat, not a proven cost/bonus formula. Even `Missing: None` means only that the *in-game source list* appeared complete, not that every source has been mapped or validated.
- **Recently completed snapshots:** `Research/specimen-gain-bonus.md` and `Reactor/overdrive-speed.md` now contain in-game breakdowns. Both explicitly list missing modifier-source entries, so their snapshots are **observed but incomplete**, not fully verified formulas. Other files may still be empty or incomplete and require a full audit.
- **Newer observed breakdowns:** Crew, Battle, Cores, Compute, Base, Reactor and Void Device now have files that were absent from the old index. For example, `Compute/compute-throughput.md` and `Battle/titan-damage.md` record multiple modifier sources.
- **Source dependencies:** Observations should be mapped to save keys, ownership/equipment/active conditions, operations (flat, additive multiplier, multiplicative), and regression tests before feeding a calculator.

## Titan Task List static baseline (confirmed 2026-12-06)

To enter Titan content the player must complete: Synth all regular materials through T17 to Infinite, all T1 Alien Synth materials, and Fixtures Rows 1–3, Reactor Baseline Loop 12, all Research to 1.00e99 and all Specimen Research, Warp upgrades through Rumina, unlock all Key Shards, Fleet all galaxies and artifact upgrades through Galaxy 10, and beat Sector 149. These required pre-Titan progression milestones are complete/static at Titan entry and do **not** require a growth simulation in the Titan Calculator. Keep conditional equipment state, any later extensions and bonuses not proved to be fixed by the gate separate. Shards/V-Device is its own calculator; other pages show relevant Shard effects from the shared state.

## Fleet: tracked progression, not a full Fleet calculator

Fleet is a **cross-system modifier source**. For pre-Titan Galaxy 1–10 progress and their required artifact upgrades, the Titan entry gate fixes completion. Track *post-Titan* Galaxy progression and relevant later artifact upgrades where applicable; the calculator must identify Galaxy completion/clear progression and relevant artifact upgrade ownership/levels to compute the bonuses Fleet supplies to other systems, analogously to how Warp node progression is tracked.

Do **not** assume that the application needs a full Fleet stats or battle simulator merely because Fleet bonuses appear in Core, Synth, Compute and other breakdowns. None of the currently scoped calculator actions need to increase Fleet performance; for now Fleet is an imported/read-only progression-and-bonus source.

- Track Galaxy identifiers, completion and artifact upgrade state at sufficient granularity to reproduce activation and persistent effects.
- Preserve whether a value is current-run or persists across reintegration; do not infer persistence from an unlocked tab flag.
- Implement each verified bonus independently, rather than treating Fleet as one generic multiplier.
- The full set of artifact upgrade keys and formulas remains to be established from saves, game references and observed stat breakdowns.

See [Fleet system notes](../systems/fleet.md) and [Modifier Map](../modifier-map.md).

## Documentation workflow

1. Capture the complete visible stat breakdown without changing the source numbers or labels.
2. Identify its contributing upgrade, artifact, Crew, Fleet, Veil, Compute, Synth or other save key.
3. Record whether the source is owned, equipped, unlocked, active or only planned.
4. Identify operation and progression scaling from primary game evidence.
5. Validate candidate formulas against snapshots at multiple levels.
6. Link verified calculations and regression tests to the statistic.

**Verification terms:**
- **Observed:** the in-game value / list was recorded.
- **Candidate:** a plausible formula or save mapping, not proven.
- **Verified:** matched against appropriate in-game checkpoints.
- **Unknown:** information is missing. An empty file means unknown, not a zero effect.

Read [Game Docs index](../README.md) and [Shared Workspace Architecture](../../Code%20Design/guest-first-architecture.md) for the separation between game documentation, state domains and UI.



## Titan-entry Synth completion terminology (2026-12-06)

**Player-confirmed Titan Task List prerequisite:** Complete regular Synth materials **through Tier 17 (T17)** to Infinite, **all Tier 1 (T1) Alien Synth materials**, and **Fixtures Rows 1–3**. Regular Synth materials are organized in **tiers**; Fixtures are organized in **rows**. Do not say “Fixtures through T17”, and do not imply Tier 2 Alien Synth is a prerequisite.

**Wiki cross-check:** [Synth](https://spaceidle.game-vault.net/wiki/Synth) separates regular recipes from Alien Synth recipes and identifies Fixture Rows 1–3 separately from Row 4. The wiki says Fixture Row 4 unlocks at sector 150 upon completing the second task list, consistent with Rows 1–3 being the relevant pre-Titan set. The exact Task List requirements above were supplied by the player, not independently transcribed from a Task List page.
