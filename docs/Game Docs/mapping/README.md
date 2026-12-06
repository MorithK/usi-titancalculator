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
| Void Device | 5 | Warp |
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

Do not let `pre-Titan` imply `constant`; those are separate decisions.

## Next pass

1. Identify distinct source IDs and shared effects across all 116 stat mappings.
2. Reconcile current Supabase progression/reference keys; avoid second copies of upgrade levels.
3. Classify imported read-only pre-Titan contributors, mutability and conditional activation.
4. Verify formulas using aligned save imports and screenshots.
5. Apply verified reference definitions to Supabase, then build reusable stat evaluators and diagnostics.
