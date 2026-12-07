# Bonus source registry refresh (2026-12-06)

**Source:** The current 116 Game Docs bonus files; 20 changed files were rescanned from live GitHub, and the other 96 were confirmed unchanged by Git blob SHA.

| Metric | Previous | Current |
|---|---:|---:|
| Stat files | 116 | 116 |
| Modifier observations | 755 | 805 |
| Exact display labels | 506 | 531 |
| Shared labels across target stats | 106 | 125 |

**Added labels:** 26; **removed labels:** 1; **existing labels with changed values or target sets:** 31. Changes can reflect newer player progress rather than changed game mechanics.

## Files with no parsed bonus entries
- `Battle/titan-armor-damage.md`
- `Battle/titan-shield-damage.md`

The user verified Titan Armor Damage and Titan Shield Damage are genuinely modifier-empty. Other blanks are audit candidates, not proof of missing game bonuses.

## Parsing warnings
None

## New display labels
- `2x Shard: Capital Research Shard XV`
- `7x Research: Verdanix Specimen Gain`
- `7x Research: Wraithtex Specimen Gain`
- `7x Research: Xyloquant Specimen Gain`
- `7x Research: Yttaldar Specimen Gain`
- `7x Research: Zephyrion Specimen Gain`
- `Module: Specimen Examiner`
- `Phonoi: Verdanix Specimen Gain Bonus`
- `Phonoi: Wraithtex Specimen Gain Bonus`
- `Phonoi: Xyloquant Specimen Gain Bonus`
- `Phonoi: Yttaldar Specimen Gain Bonus`
- `Phonoi: Zephyrion Specimen Gain Bonus`
- `Shard: Capital Research Shard XV`
- `Shard: Specimen Shard XV`
- `Spliced Materials Engineer: Corrupt Specimen Gain`
- `Spliced Materials Engineer: Enhanced Specimen Gain`
- `Spliced Researcher: Alien Corruption`
- `Spliced Researcher: Alien Study`
- `Tiberinus: Technician Resistance Rate`
- `Ullr: Specimen Gain`
- `Verminus: Specimen Gain`
- `Warp: Verdanix Specimen Gain Bonus`
- `Warp: Wraithtex Specimen Gain Bonus`
- `Warp: Xyloquant Specimen Gain Bonus`
- `Warp: Yttaldar Specimen Gain Bonus`
- `Warp: Zephyrion Specimen Gain Bonus`

## Removed display labels
- `Shard: Mastery Shard XIV`

**Files explicitly noting missing modifiers:** 26.

This JSON is an **observational exact-label index**, not the authoritative source identity table. Distinct Compute Strata Growth sources share one label, and Nx Research/Shard prefix counts represent grouped underlying contributions. Reconcile stable save keys and reference definitions before creating canonical `game_bonus_source_reference` records.
