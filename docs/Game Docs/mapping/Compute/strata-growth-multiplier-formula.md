# Strata Growth Multiplier: formula and source reconciliation

**Reviewed:** 2026-12-07. **Evidence:** three controlled v0.90.2.3 save exports around a single Overdrive Growth progress-bar completion; user-supplied current multiplier breakdown; current and historical [raw stat inventory](../../bonuses/Compute/strata-growth-multiplier.md); live Supabase `warp_nodes` and normalized stat/bonus reference layer.

## Observed live multiplier

| Displayed source | Save key / owner | Saved level | Proposed rule | Current effective factor | Confidence |
|---|---|---:|---|---:|---|
| Compute Strata: Strata Growth Multiplier | `StrataGrowthMultiplier` | 12 | **1.05 ^ purchased_levels** | 1.79585632602213 (UI ×1.79586) | **Verified by saved full product** |
| Ullr: Strata Growth Multiplier | `UllrStrataGrowthMultiplier`, existing `warp_nodes` | 10 | **1 + 0.025 × purchased_levels** | ×1.25 | **Candidate formula**; second level needed |
| Fleet: New Growth | Fleet progression; exact save node **unknown** | unknown | Fixed observed ×1.1 | ×1.1 | Observed value, unresolved source identity |
| Fleet: Strata Growth Multiplier | Fleet progression; exact save node **unknown** | unknown | Fixed observed ×2 | ×2 | Observed value, unresolved source identity |

User-provided current stat breakdown: **Base 1**; Compute Strata ×1.79586; Ullr ×1.25; Fleet New Growth ×1.1; Fleet Strata Growth ×2; displayed **Total ×4.94**.

The exact source-level formula fits the unrounded reward:

```text
Compute:  1.05 ^ 12 = 1.79585632602213
Ullr:    1 + 0.025 × 10 = 1.25  (candidate level scaling)
Fleet A: 1.1
Fleet B: 2

Effective Strata Growth Multiplier = (1.05 ^ 12) × 1.25 × 1.1 × 2
                                  = 4.938604896560858
```

The **independently measured** saved Overdrive Growth level delta for one completed 0–10 progress bar was **4.9386048965**. The difference is approximately **1.1e-11**, attributable to stored/printed numerical precision. This makes the Compute power rule strongly verified at level 12, and demonstrates that the *combined* formula is correct for this specific game state; it does **not** by itself prove that Ullr's own sequence is linear outside level 10.

See [controlled tick/completion saves](./strata-growth-controlled-tick-test.md) for recorded levels, progress and other caveats. The award does not increase earned Growth levels between bar completions. At each full completion, the effective Growth Multiplier awards new Growth levels. Cap locking is confirmed: capped Growths cannot be selected until the current Strata finishes, while their already earned stat effects remain on. Exact near-cap overflow handling is not yet directly observed.

## IMPORTANT: current versus historical source mix

The **historical** raw bonus extract in `docs/Game Docs/bonuses/Compute/strata-growth-multiplier.md` displays **×4.71** and lists:
- Compute Iteration: Growth Tradeoff ×1.2
- Compute Strata: Strata Growth Multiplier ×1.55133
- Shard: Strata Shard XIV ×1.15
- Fleet: New Growth ×1.1
- Fleet: Strata Growth Multiplier ×2

That older snapshot has **different upgrade levels and conditional bonus sources**. It must **not** be used as the current December 7 multiplier configuration, nor should the current four-factor formula be hardcoded globally. Future source reconciliation should map historical **`CITitanGrowthTradeoff`** and Shard XIV's live activation, then add them as separate effects, with their own verification states and conditions. Avoid double counting.

## Supabase reference changes

- Stat `Compute/strata-growth-multiplier`: base `1`, aggregation profile `flat_then_product`.
- Added source identity `compute.strata_growth_multiplier`, save key `StrataGrowthMultiplier`, verified effect `power_from_level` with `base=1.05`.
- Added source identity `warp.ullr_strata_growth_multiplier`, save key `UllrStrataGrowthMultiplier`, reusing existing Titan `warp_nodes` reference, candidate effect `one_plus_rate_times_level` with `per_level=0.025`.
- Added two **candidate/provisional Fleet source identities** with `game_save_key=NULL`, and observed fixed factors ×1.1 and ×2. Do not treat these as fully reconciled source definitions or blindly apply them to unqualified guest saves.
- Four evidence records inserted. No player state, Warp node definition or other domain reference was modified.

## Next work

1. Resolve exact Fleet Galaxy completion/node ownership for both Fleet contributions. In saved exports, `FleetGalaxy*` records hold arrays of completion/activity IDs, not intuitive single save keys; do not invent keys.
2. Verify Ullr's ×1.25 with a second observed purchased level, if possible.
3. Reconcile Growth Tradeoff and Strata Shard XIV as conditional historical contributors, distinct from current permanent Fleet sources.
4. Compare exact earned Overdrive stat multiplier from game tooltip with `1 + stored Growth level × 0.0005` to independently verify the Growth-level-to-stat rule.
5. Only then implement a generic bonus engine using source-state resolvers. User is implementing React/TS manually; do not modify application files.
