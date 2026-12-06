# Game Stats and Bonus Mapping Index

**Reviewed:** 2026-12-06. **Source census:** 116 individual stat files in `../bonuses/` across 13 top-level categories. Each stat has a corresponding mapping page. Paths mirror raw extracts except Synth Speed, which retains its original detailed page at `mapping/synth/synth-speed.md`.

## Document organization

- [Raw stat bonus extracts](../bonuses/README.md): original game data, kept unchanged, never treated as rules.
- `mapping/<source category>/<stat>.md`: one per-stat mapping and investigation page (Synth Speed is kept under lowercase `synth/`). Contents list exact displayed source labels and operations, with unknown save keys and formulas explicitly marked.
- [Architecture and Supabase schema proposal](./architecture.md): canonical source/stat relationships, player state, classification, rollout.
- [General modifier-map rules](../modifier-map.md) and `../systems/`: domain descriptions and calculation strategy.

## Inventory

| Raw bonus category | Stat files | Provisional calculator that consumes the resulting stats |
| --- | ---: | --- |
| Base | 1 | Base |
| Battle | 5 | Core |
| Compute | 5 | Compute |
| Cores | 4 | Core |
| Crew | 60 | Crew |
| Reactor | 1 | Reactor |
| Research | 14 | Research |
| Resource | 4 | Core |
| Synth | 8 | Synth |
| Titan Array | 1 | Core |
| Veil Shift | 3 | Core |
| Void Device | 5 | **Void Device / Shards** (independent calculator; effects also consumed by Synth, Crew, Core, etc.) |
| Warp | 5 | Warp |

**Coverage is inventory, not verified formulas.** A mapping file means that a raw stat and its printed entries have been copied into an investigative record. The source identifier, source era, state key, activation and numerical formula need independent validation. Several raw extracts include missing/unexplained values; preserve those without pretending their derived totals are complete.

## Core classification

| Question | Independent dimension |
| --- | --- |
| Was this bonus introduced pre-Titan or during Titan? | Era plus game-version evidence |
| Can the calculator change its input? | Simulation mutability |
| Can a new save import change it? | Imported player state |
| Does owning it make it active? | Activation/equipment conditions |
| Which system supplies it? | Source producer |
| Which stat receives it? | Effect target |
| Which calculator needs that stat? | Consumer(s) |
| Have its values been reproduced? | Verification level |

**Titan gate correction (2026-12-06):** Mandatory Titan Task List completion makes the specified pre-Titan progression a completed, static baseline for Titan-era calculations. Do not simulate its further growth. Track post-Titan extensions and conditional shard/equipment state independently; not all historical gameplay bonuses are necessarily completed by that gate.

## Next pass

1. Identify distinct source IDs and shared effects across all 116 stat mappings.
2. Reconcile current Supabase progression/reference keys; avoid second copies of upgrade levels.
3. Classify Task-List-completed pre-Titan sources as fixed Titan-entry progression; distinguish post-Titan expansions, live equipment configurations and conditional activation.
4. Verify formulas using aligned save imports and screenshots.
5. Apply verified reference definitions to Supabase, then build reusable stat evaluators and diagnostics.

**Synth prerequisite terminology:** Regular Synth materials through **T17** Infinite; all **T1 Alien Synth** materials; **Fixture Rows 1–3**. Materials use tiers, Fixtures use rows. [Synth wiki](https://spaceidle.game-vault.net/wiki/Synth).


## Current cross-stat source registry (refreshed 2026-12-06)

[Current cross-stat analysis](./source-registry/cross-stat-analysis.md), [refresh change log](./source-registry/refresh-change-log.md), and [occurrence JSON](./source-registry/exact-label-candidates.json) cover all **116** stat files: **755** parsed modifier observations, **506** exact strings and **106** shared-label candidates. Earlier counts (743/496/106) are historical only. The registry preserves the original source text and counts as evidence rather than treating displayed values as verified equations. Note the four distinct target-specific Compute Growth effects share one display label.
