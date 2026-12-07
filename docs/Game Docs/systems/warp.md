# Warp System — Calculator Specification

**Status:** Core Skein planning implemented; Residium calculator and automatic cycle synchronization incomplete.  
**Sources:** [Original spreadsheet — WarpCalculator](https://docs.google.com/spreadsheets/d/1xdB9Xdr1SLnLHsQxNrbUPB6cQrC62kfweJQfW6lQxJ8/edit), *Notes/Instructions* rows 46–57, [wiki: Warp Drive](https://spaceidle.game-vault.net/wiki/Warp_Drive), and current TypeScript implementation.

> **Scope warning:** The wiki describes the historical/general Warp Drive and massive Warp upgrades, whereas the calculator currently focuses on Titan-era **Senectus, Tiberinus and Ullr** Skein/Residuum progression. A newer v0.90.2.3 game save also confirms **Verminus** as an unlocked Titan-era tether; its reference nodes, prerequisites, costs and formulas still require reconciliation before calculator implementation. Do not transplant early-Warp Essence mechanics directly into Titan-era Skein formulas.

## 1. Working calculator features

| Feature | Source | Current code | Status |
|---|---|---|---|
| Import current Skein, Warp progression and selected tether | Game save | `src/lib/saveImport/`, Supabase | Implemented |
| Load nodes, levels and dependencies | Supabase | `src/lib/warp/loadWarpData.ts` | Implemented |
| Next-level cost with full prerequisite chain | Spreadsheet | `src/lib/warp/warpPlanner.ts` | Implemented / tested |
| Multiple objectives with shared prerequisite deduplication | Calculator extension | `src/lib/warp/warpCombinedPlanner.ts` | Implemented / tested |
| Remaining levels and max-level costs | Spreadsheet | `src/lib/warp/warpMaxPlanner.ts` | Implemented / tested |
| Affordability based on discrete Skein cycles | Spreadsheet | `src/lib/warp/warpTiming.ts` | Implemented / tested with manual cycle inputs |
| Residium purchases, row completion totals | Spreadsheet | — | **Not implemented** |
| Automatic cycle countdown / award of Skein and Residium | Bound Google Apps Script | — | **Apps Script inspected; React equivalent not implemented** |
| Derive per-Warp cycle inputs from game state & modifiers | Save + bonus formulas | — | **Not implemented** |

## 2. Terminology and state

- **Tethered Warp:** the one currently accruing Skein; time estimates are shown only for that Warp in the original spreadsheet.
- **Current Skein:** resource balance for the selected Warp. Each Warp's balance is distinct.
- **Residium:** separate currency for its own upgrade table; accrues via discharge mechanics in the spreadsheet's automatic update.
- **Purchased level:** from imported game save.
- **Selected checkbox:** planning intention only, **not** a purchased level.
- **Locked (🔒):** prerequisite levels missing and the relevant dependency path not fully selected.
- **Planned unlock (🔓):** prerequisite levels missing, but all needed purchases are selected.
- **Maxed:** level at the node cap.
- **Current discharge remaining:** manual time input used to anchor the next expected Skein award.

In the original spreadsheet, the player enters the relevant charge time, discharge time, Skein per charge and Residium per discharge for each Warp. That is a **snapshot** of effective values (after modifiers), not the unmodified base values of the Warp upgrade definitions.

## 3. Skein objectives and dependencies

For a given *target's next level*:

1. Check whether the target is at max level.
2. Traverse its directed prerequisite graph recursively.
3. Skip a prerequisite if its imported level is already **greater than zero**.
4. Otherwise, include that prerequisite's first purchase only if it is explicitly selected.
5. Deduplicate prerequisites shared by multiple branches; sum each required purchase once.
6. Subtract **current Skein once** from the gross cost and clamp missing Skein to zero.

### Test vector: Ullr

- **Specimen Gain** level 0 costs **128** Skein.
- **Titan Battle** level 0 costs **256** Skein; requires Specimen Gain level 1.
- Selected together, total = **384** Skein. With **228** Skein, missing = **156** Skein.
- The game may display only the *individual item's* affordability (256 − 228 = 28), but our calculator must report the **full objective** including unpurchased prerequisites.

For multiple objectives, use `warpCombinedPlanner.ts`; do **not** sum individual “missing Skein” numbers, because that would subtract the same balance repeatedly and count shared prerequisites twice.

For **max-level** estimates, the spreadsheet's rightmost columns calculate `levelsRemaining × fixedLevelCost − currentSkein` only for **already-unlocked** nodes. Locked max-level rows remain locked rather than guessing their prerequisite budget. This differs deliberately from the next-level objective planner.

## 4. Cycle-based time estimates

For remaining Skein `S` after deducting current balance, Skein per charge `G`, charge duration `C`, full discharge duration `D`, and remaining discharge `R`:

```text
if S <= 0: time = 0
else:
  cycles = ceil(S / G)
  time = (R + C) + (cycles - 1) * (D + C)
```

This is the current spreadsheet-aligned estimate and implementation contract for `warpTiming.ts`. A correct timing estimate **cannot** be obtained by dividing missing Skein by a continuous per-second rate, because awards occur in complete cycles.

**Assumptions requiring game/script validation:** the next award occurs after the remaining discharge plus a charge, and charge/discharge order, paused/catch-up behaviour, and resource-award timestamps match the sheet's cycle logic. The bound Apps Script source is available as **project Library file `usi-apps-script.txt`** and has now been inspected. Its countdown state machine uses timestamp-anchored phase transitions with minute-based trigger updates. See the verified implementation notes below. The React counterpart is **not implemented**.

Example: `S=156`, `G=43.39`, `R=1070s`, `C=37s`, `D=1849s`: four award cycles, `6765s` = **01:52:45**.

**Changing upgrades matter:** some Warp, Research, Reactor and other bonuses change effective charge, discharge or Skein rates. The present estimate assumes the effective rates remain constant over the planned interval; it is **not** a dynamic purchase simulation.

## 4A. Wiki-verified Titan-era tether mechanics and baseline data

The [wiki's Tether Warp Locations section](https://spaceidle.game-vault.net/wiki/Warp_Drive) states that **Skein is awarded when a tethered Warp fully charges**, while **Residuum is awarded when its discharge completes**. The tethered location must first be cleared. Cleared Warp difficulties persist across reinforce. The wiki further states that each cleared difficulty above a location's starting difficulty multiplies Skein gain by **×1.35**, but does **not** increase Residuum gain.

| Warp | Wiki unlock condition | Starting difficulty | Base charge time | Base discharge time | Base Residuum per discharge |
|---|---|---:|---:|---:|---:|
| Senectus | Clear sector 150 | 151 | 1e11 seconds | 17,000 seconds | 20,000 |
| Tiberinus | Clear sector 156 | 157 | 1e12 seconds | 30,000 seconds | 40,000 |
| Ullr | Clear sector 163 | 164 | 3e12 seconds | 90,000 seconds | 140,000 |

These are **unmodified wiki baselines**, not current player rates. The spreadsheet's significantly shorter charge/discharge durations already reflect game progression and modifiers. Its displayed 'Sector Unlock' label may differ from the wiki's *clear condition* and *starting difficulty*; keep these concepts distinct.

The wiki states that **Warp Core Charge Speed** determines charge duration, while **Warp Discharge Speed** determines discharge duration. Exact speed-to-seconds calculations still need testing for Titan-phase effective stats.

## 4B. Apps Script countdown and payouts (source inspected)

**Primary source:** project Library file `usi-apps-script.txt` (46,892 bytes, inspected 2026-11-26). Relevant functions: `onEdit`, `handleCheckboxChange`, `toggleTrigger`, `resetWarpCycleToDischarge`, `initializeWarpPhase`, `updateWarpCountdown`, `applyWarpResourcePayout`, `getWarpLookupValue`, `parseDurationToMs` and `buyWarpLevelsDynamic`.

### Observed implementation

1. Enabling the sheet's Warp auto-update checkbox initializes the cycle and schedules `updateWarpCountdown` using a Google Apps Script **time-based trigger every one minute**. Disabling removes that trigger.
2. Editing the named `warpCurrDischarge` cell manually resets the phase to **DISCHARGE** using the edit timestamp, not the later completion time of script execution.
3. It stores `WARP_TARGET_TIME` (an absolute millisecond timestamp) and `WARP_PHASE` (`DISCHARGE` / `CHARGE`) in **Script Properties**. The UI countdown is a formatted *view* of the remaining time; it isn't the persistent source of truth.
4. On a tick, if the target timestamp lies in the future, it updates only the countdown.
5. If a phase has ended, it loops through **all overdue phase boundaries**, anchored on the *previous scheduled end timestamp* rather than resetting from the current time. This is how the script catches up when multiple cycles elapsed between triggers without drifting on each transition.
6. **At DISCHARGE completion**, `applyWarpResourcePayout(ss, "RESIDIUM")` increases the **global Residium** balance by the tethered Warp's displayed per-discharge gain, then enters **CHARGE**.
7. **At CHARGE completion**, `applyWarpResourcePayout(ss, "SKEIN")` increases only the **currently tethered Warp's Skein balance**, then enters **DISCHARGE**.
8. The sheet looks up charge/discharge duration and award rates via named ranges and the currently selected `TetheredWarp`. A single global Residium balance is distinct from per-Warp Skein balances.

```mermaid
stateDiagram-v2
  [*] --> DISCHARGE: Initialize / edit remaining discharge
  DISCHARGE --> CHARGE: Scheduled end, award global Residium
  CHARGE --> DISCHARGE: Scheduled end, award tethered Warp Skein
```

### Implications for the React calculator

- Preserve explicit **phase + absolute target timestamp** if/when implementing a live countdown. A periodically refreshed UI timer should never serve as the authoritative progression state.
- Keep **global Residium**, **per-Warp Skein**, and **current tether** distinct.
- The existing `warpTiming.ts` estimate `(remaining discharge + charge) + (cycles-1) × full cycle` is aligned with this **DISCHARGE-first** starting state and the fact that Skein arrives at **charge completion**.
- The timer's catch-up and awards are **spreadsheet emulation**, not proof the real game grants those exact resources while offline. A future in-app automatic updater needs an explicit reconciliation policy with imported saves before writing anything to Supabase.

### Source-level hazards requiring correction *before reuse*

- The script contains **two declarations of `buyWarpLevelsDynamic`**; in JavaScript the later declaration overrides the earlier one. The later version selects cost/level columns conditionally. Audit the table-column mapping against real named ranges before porting purchase behavior.
- `getWarpLookupValue` returns `targetValues.getDisplayValues[index]`, although `targetValues` was obtained via `.getValues().flat()` and is an **array**. That expression does **not** index a value as intended and may throw. This could break phase-duration lookup during cycle transitions. The intended operation appears to be `targetValues[index]`, but this is a **proposed fix**, not a confirmed working correction.
- When `updateWarpCountdown` initializes from an absent target timestamp it calls `cyclePhase.setValue(phase)`, although **`phase` is undefined** in that scope. It should likely set `currentPhase`. Verify actual trigger behavior.
- `initializeWarpPhase` assigns `durationVal` without `var`, `let` or `const`, creating an implicit global in non-strict JavaScript; avoid this in TypeScript.
- The script's automatic award path uses `warpCurrResidium`, while the purchase path uses `ResidiumCurrent`. Verify these named ranges point at the same actual balance.
- When the tethered Warp changes, the active timer and lookup rates may need to be reset or reconciled; the `WarpDropdown` handling in `onEdit` is commented out.

These are **code-inspection findings**. Do not assume every issue manifests in the currently running spreadsheet without reproducing it.

## 5. Residium upgrades

The spreadsheet places the Residium upgrade table at the left of the WarpCalculator tab (starting around row 9).

**Wiki mechanic:** Residuum upgrade rows contain five levels per node, with subsequent level cost multiplying by **×1.25**. The basic published row starting costs are **10, 30, 90, and 270** Residuum, depending on row. These are candidate *base* costs; confirm the player's applicable progression and rounding before calculating actual purchases. Upgrades above the wiki's separator line persist on reinforce. See the wiki [Tether Warp Upgrades / Residuum](https://spaceidle.game-vault.net/wiki/Warp_Drive) section. Each upgrade has next-level cost/time and remaining-level cost/time.

Its **Row Completion** summaries aggregate a group of Residium upgrades, deducting the current balance only once. The summary requires its own aggregate formula and should **not** be implemented by adding each row's already-discounted “remaining” value.

**Next implementation task:** confirm how Residium upgrades/levels and actual Residium balance are represented in the imported save and in Supabase, then implement a pure Residium calculation engine with tests before adding it to WarpPanel.

## 6. Cross-system modifier inputs

See these observed stat snapshots:

- [Warp Core Charge Speed](../bonuses/Warp/warp-core-charge-speed.md): includes **flat additions**, **additive multipliers**, and **multiplicative multipliers**. These are distinct stages.
- [Warp Discharge Speed](../bonuses/Warp/warp-discharge-speed.md): displayed **48.66** in the user's snapshot, from many game systems.
- [Warp Skein Gain](../bonuses/Warp/warp-skein-gain.md): displayed **5.31**.
- [Warp Residuum Gain Multiplier](../bonuses/Warp/warp-residiuum-gain-multiplier.md): displayed **43.75**.
- [Residium upgrade persistence](../bonuses/Warp/residiuum-upgrade-persist.md): not necessarily a production-rate bonus; verify what survives resets.

**No aggregate snapshot multiplier is itself a formula for a Warp's actual charge duration.** Account for base timings, stage order, active bonuses and progression first.

## 7. Data model and tests

Current reference tables: `warps`, `warp_nodes`, `warp_node_dependencies`. Player tables: `player_warps`, `player_warp_nodes`, `player_warp_state`. Confirm live schemas before adding any fields.

Tests:
```bash
npx tsx src/lib/warp/warpPlanner.test.ts
npx tsx src/lib/warp/warpCombinedPlanner.test.ts
npx tsx src/lib/warp/warpTiming.test.ts
npx tsx src/lib/warp/warpMaxPlanner.test.ts
npm run build
```

### Implementation boundary

Finish accurate **calculator** functionality before introducing a strategy simulator. A genuine simulator must account for benefits of purchased upgrades to Titan, Synth, Research, Crew, Warp cycles and other systems, rather than treating purchases as isolated costs.

## 8. Reference links and open questions

- [Game wiki: Warp Drive](https://spaceidle.game-vault.net/wiki/Warp_Drive)
- [Spreadsheet: WarpCalculator and Notes/Instructions](https://docs.google.com/spreadsheets/d/1xdB9Xdr1SLnLHsQxNrbUPB6cQrC62kfweJQfW6lQxJ8/edit)
- Confirm the identified Apps Script lookup/phase issues against the live spreadsheet, and determine paused/resumed and tether-switch reconciliation behavior.
- What are the exact imported Residium balance and upgrade save keys?
- How do currently equipped modifiers produce per-Warp charge/discharge/Skein/Residium values?
- Which automatic timing rules differ across Titan-era Warps?

**Last reviewed:** 2026-11-26 (Apps Script inspected).


## 9. Verminus: observed Titan-era Warp state (game export, 2026-12-06)

**Evidence:** User's current **v0.90.2.3** game export, 3,258 JSON records. The private raw save is not included in GitHub. The game [Warp Drive wiki](https://spaceidle.game-vault.net/wiki/Warp_Drive) was checked on 2026-12-06; its displayed post-150 tether table describes Senectus, Tiberinus and Ullr, **not Verminus**, so the save is the primary reference for the new location. Do not infer Verminus's starting difficulty, clear-sector requirement, baseline durations, Skein costs, dependencies or upgrade formulas from Ullr.

### Independent unlock and tether evidence

- `Data.unlocks_gotten` contains `DataUnlockWarpVerminus`.
- `Warps.warps_load.Verminus = { locked:false, max_difficulty:173.0, num_completions:0.0 }`.
- `Warps.tether_target = "Verminus"` and `Warps.tether_unlocked = true`.
- `TetherWarpCore.current_target = "Verminus"`, `status = "Discharging"`, `progress = 250673.197471412`. **Progress units and whether this is elapsed/remaining are unverified.** Do not call it a timer in seconds without validating.
- `Warps.auto_buys_enabled` contains `Oizys`, `Phonoi`, `PreTether`, `Quirinus`, `Rumina`, `Senectus`, `Tiberinus`, `Ullr`, but **no `Verminus` key** in this snapshot. Absent does not necessarily mean `false`; do not invent default behavior.

### Verminus node records in export

Each of these is an individual `save_name` record with fields `amount_have`, `amount_purchased`, `effect_multiplier`, `persist_override`, and `unlocked`. For all 23 observed records, `effect_multiplier:1.0` and `persist_override:false`; these are **save state flags**, not verified bonus formulas. The table records current player progress, **not a canonical node-cost/reference table**.

| Save name | Purchased | Have | Unlocked |
|---|---:|---:|---|
| `VerminusTitanDamage` | 3 | 3 | true |
| `VerminusComputeThroughput` | 0 | 0 | true |
| `VerminusSynthSpeed` | 0 | 0 | false |
| `VerminusSpecimenResearch` | 0 | 0 | false |
| `VerminusFixtureSpeed` | 0 | 0 | true |
| `VerminusAdaptationSpeed` | 0 | 0 | false |
| `VerminusODSpeed2` | 0 | 0 | false |
| `VerminusMastery2` | 0 | 0 | false |
| `VerminusTitanShields2` | 0 | 0 | true |
| `VerminusSynthSpeed2` | 0 | 0 | false |
| `VerminusComputeThroughput2` | 0 | 0 | false |
| `VerminusTitanDamage2` | 0 | 0 | true |
| `VerminusBase7Components` | 0 | 0 | false |
| `VerminusAlignmentGain` | 0 | 0 | true |
| `VerminusStrataGrowthMultiplier` | 0 | 0 | false |
| `VerminusODSpeed1` | 0 | 0 | false |
| `VerminusMastery` | 0 | 0 | true |
| `VerminusTitanShields` | 2 | 2 | true |
| `VerminusSpecimenGain` | 10 | 10 | true |
| `VerminusStrataExpertise` | 0 | 0 | true |
| `VerminusResistanceRate` | 0 | 0 | true |
| `VerminusTitanBattle` | 0 | 0 | true |
| `VerminusRankPoints` | 0 | 0 | true |

**Summary:** 23 observed Verminus upgrade nodes; **three have nonzero purchased levels** (Titan Damage 3, Titan Shields 2, Specimen Gain 10), **15 levels total** across those three. The other 20 records are zero-purchased. The `unlocked` property represents **node availability in the current save**, not Warp-location unlock status and not whether a node is purchased.

### Required integration work (not completed here)

1. Audit existing `warps`, `warp_nodes`, `warp_node_dependencies` and player Warp tables in Supabase for Verminus coverage. Check whether references already exist before adding nodes or columns.
2. Map Verminus's actual node prerequisites, max levels, fixed Skein costs and effect formulas from a known reference/source (game UI or spreadsheet), not from guessed similarities with prior Warps.
3. In the save importer, parse the **current** `Warps`, `TetherWarpCore` and the 23 `Verminus*` records; distinguish `unlocked` from `amount_have` and `amount_purchased`.
4. Extend the shared Warp planner's per-location node references to Verminus only after prerequisite/cost data is verified; do not hardcode Verminus to three earlier Warp locations.
5. Check `TetherWarpCore.progress` meaning, recharge/discharge statistics, Skein and Residuum payout timing, and separate persistence from planner simulations.

**Application code remains for user manual changes only. No Supabase changes made in this investigation.**

### Verminus screenshot and Supabase reference setup (2026-12-07)

**Evidence:** User's Verminus Warp tree screenshot `image(20261207-002042).webp`, plus previous game v0.90.2.3 save.

**Screenshot observations:**
- All **23** displayed nodes have a **/10** level counter. Use **max level 10** for every Verminus reference node unless later game evidence contradicts this.
- Visible grouping: three upper independent-looking icons; twelve nodes across the main upper row; six connected lower nodes arranged in six two-branch V patterns; two icons on a separate bottom row. The screenshot shows **12 lines** linking pairs of upper-row icons through six intermediate lower-row icons. It does **not label node IDs at rest**, show arrow direction, or establish all potential prerequisites for the bottom/top icons.
- Yellow borders show available/unlocked nodes; the player's screenshot has **Specimen Gain 10/10** and two other visually distinct nodes at **4/10**, whereas the earlier imported game save recorded **Titan Damage 3, Titan Shields 2, Specimen Gain 10**. These are separate snapshots; **do not overwrite player save data using screenshot levels**, and do not assume a numeric discrepancy means a parser bug.
- The user says **yellow border = unlocked**, which is supported as player evidence. **No purchase cost or per-level formula is established by the screenshot**.

**Supabase changes verified 2026-12-07** in project USITitanCalculator (`ryfxsjqoqcpoecjpyejb`):
- Existing `warps` row **Verminus, warp_id = 4, sector_unlock = 172**, was **retained**. No duplicate inserted.
- Inserted **23** `warp_nodes` reference rows, identified by their exact `Verminus...` save names from the earlier game export, with names derived transparently from save suffixes, `max_level=10`, initial `skein_cost=NULL`, `bonus_per_level=NULL`, and unique sort values. Node save names, max caps and IDs can be used now as an identity reference; **node display names are provisional until confirmed by in-game tooltips**. Numerical costs/formulas to be supplied by player.
- Altered **`warp_nodes.skein_cost` to accept NULL**, because the previous NOT NULL constraint would have forced an invented zero cost for unknown nodes. `NULL` means **not yet mapped** and must not be interpreted as zero or a free purchase.
- Did **not** alter other Warp tables, player progression, user saves, or the existing 60 older Warp dependency records. **No Verminus entries added to `warp_node_dependencies` yet.** Naming the actual prerequisites from the screenshot alone would require guessing icon-to-save-key identity and direction. This is intentional protection against a silently incorrect planner.
- Verified database query: 23 Verminus nodes, 23 `max_level=10`, 23 costs unknown, 23 bonus values unknown.

**Data-entry workflow:** In Supabase Table Editor → `public.warp_nodes`, filter `warp_id = 4`. Populate `skein_cost` and `bonus_per_level` on verified nodes. Where an upgrade has a nonnumeric/bespoke formula, **do not force it into numeric `bonus_per_level`**; document required formula semantics for a separate modeling step. The save `unlocked` state is **player data** rather than a static node reference and must remain separate.

**Dependency verification:** Capture the hovered tooltip/name for each of six connected clusters, or a UI/export record containing node screen coordinates. Then add the confirmed directed pairs to `warp_node_dependencies`; until this is done, **Verminus purchase planning is not yet safe**. Do not claim that visual yellow outlines alone prove edge direction.


## Original Warp tree and sector-126 tethering boundary (player-confirmed 2026-12-07)

**Important system separation:** The original Warp Drive has a **global, non-location-specific upgrade tree**, containing Synth Improvement MK1–MK7 (save keys `WarpSynthSpeed1`–`WarpSynthSpeed7`). These are **pre-Titan purchases**, *not* upgrades of an individual tethered Warp location. The progression shifts to **location-specific Warp Tethering** in the sector-126 era. The [game wiki Warp Drive page](https://spaceidle.game-vault.net/wiki/Warp_Drive) lists Oizys with **starting difficulty 126** and specifies that unlocking tethering requires maxing the Massive Warp tree plus Galaxy 6 BB3. Do not incorrectly state that reaching sector 126 by itself automatically unlocks the system.

**Architecture:** `warp_nodes` is a reference table for the **location-tethered** node families; original-tree upgrades must not be forced into its `warp_id` hierarchy. Treat original-tree Synth Speed upgrade effects as a **completed pre-Titan baseline** when supported by Titan-entry prerequisites, or map original-tree save keys separately if evaluating earlier progression. Keep sources distinct in the shared Synth Speed aggregator. New location tethers such as Senectus, Ullr, Verminus use individually tracked `warp_nodes` purchases, not `WarpSynthSpeed1`–`WarpSynthSpeed7` state.


### Verified Synth Improvement MK1–MK7 original-tree formulas (2026-12-07)

The [original Warp Upgrades wiki table](https://spaceidle.game-vault.net/wiki/Warp_Drive) gives **factor raised to purchased levels** for each pre-Titan original-tree Synth Improvement MK1–MK7. Save names `WarpSynthSpeed1` through `WarpSynthSpeed7` were all observed at max levels `10,25,50,10,100,25,5` in latest private game export; per-level factors respectively **1.1,1.05,1.05,1.2,1.05,1.2,2.5**. Their full-precision combined Synth Speed bonus **≈×7.640078904205432e8** matches all seven historical individual rounded tooltip values. Do NOT use linear `1 + per_level*level` for this original tree; do NOT insert these non-location upgrades into `warp_nodes`. [Synth formula evidence](../mapping/synth/synth-speed-formula-evidence.md).


### Three Warp upgrade families (player-confirmed 2026-12-07)

Distinguish: **(1) original Warp Upgrades** `WarpSynthSpeed1`–`WarpSynthSpeed7`; **(2) Massive Warp Upgrades** `WarpSynthSpeedCapital1`–`WarpSynthSpeedCapital5`; **(3) location-specific Tether Warp Upgrades** from the sector-126/Oizys era onward. Categories (1) and (2) are **pre-Titan** and do **not** belong to tether-location `warp_nodes`. The historical Synth Speed tooltip groups five Massive upgrades into `5x Warp: Synth Improvement ×1.404e4`; this is one display aggregate for five separate saved purchases, **not** a formula or independent sixth effect. The individual Massive Warp multipliers remain unverified; do not reuse the original MK1–MK7 power rules or tethered Warp linear coefficients without their own definitions.


## Massive Warp Synth Improvement: wiki/source discrepancy (2026-12-07)

Player directed us to [wiki Massive Warp Upgrades](https://spaceidle.game-vault.net/wiki/Warp_Drive). Five rows named Synth Improvement appear there. In ascending dependency order:

| Capital save (positional crosswalk) | Saved/max level | Wiki wording | Wiki max multiplier |
|---|---:|---|---:|
| WarpSynthSpeedCapital1 | 50/50 | Synth Speed x1.1 (+1.1 Per Level) | x55 |
| WarpSynthSpeedCapital2 | 100/100 | Synth Speed x1.05 (+1.05 Per Level) | x105 |
| WarpSynthSpeedCapital3 | 100/100 | Synth Speed x1.05 (+1.05 Per Level) | x105 |
| WarpSynthSpeedCapital4 | 100/100 | Synth Speed x1.05 (+1.05 Per Level) | x105 |
| WarpSynthSpeedCapital5 | 25/25 | Synth Speed x1.1 (x1.1 Per Level) | x10.83 |

All five save records are at these level caps in the accessible Dec 6/7 private v0.90.2.3 exports. Note that the first FOUR wiki upgrades use ADDITIVE (+... Per Level) notation, while the fifth uses MULTIPLICATIVE (x... Per Level). Multiplying all five stated maximum factors gives **55 x 105^3 x 1.1^25 = x689,838,955.7243245**, whereas the older Synth Speed tooltip grouped **5x Warp: Synth Improvement x1.404e4**. The difference is approximately 49,134-fold, far too large for rounding. The matching numbered Capital save keys to repeated wiki names is currently a *positional inference*, not an independently demonstrated exact ID mapping.

**Outcome:** The wiki DOES have all five definitions, correcting prior documentation that claimed they were unavailable; however the grouped UI value cannot yet be independently reconciled with the wiki maxima. Do not promote the combined formula or silently seed incorrect static effects. Investigate in-game additive-vs-multiplicative aggregation and membership of the 5x grouped contributions. Pre-Titan Massive Warp remains distinct from both original MK1–MK7 and location tethered warp_nodes.


## CORRECTION: Massive Warp five-upgrade grouped multiplier SOLVED (2026-12-07, old-save in-game tooltips)

**This section supersedes the preceding unresolved discrepancy.** The player loaded an old save and examined the *current effect* on each of the five actual in-game Massive Warp Synth Improvement upgrades: **first four each show Synth Speed ×6; final one shows ×10.8347**. Consequently:

```text
(6 * 6 * 6 * 6) * (1.1 ^ 25)
= 1296 * 10.8347059434
= 14041.7789026314
= 1.40417789026314e4 -> UI ×1.404e4
```

**The earlier factor x689,838,955 calculation was WRONG for in-game effective modifiers.** Wiki entries `x55`/`x105` came from multiplying the wiki's displayed x1.1/x1.05 by purchased levels, but **actual in-game first-four effects are ×6**. At the saved maximum levels from the adjacent analysis, the natural candidate for their per-level scaling is:

| Saved Capital key (positional name assignment) | Saved level | User-observed current effect | Formula candidate |
|---|---:|---:|---|
| `WarpSynthSpeedCapital1` | 50 | ×6 | `1 + 50 * (1.1 - 1) = 6` |
| `WarpSynthSpeedCapital2` | 100 | ×6 | `1 + 100 * (1.05 - 1) = 6` |
| `WarpSynthSpeedCapital3` | 100 | ×6 | `1 + 100 * (1.05 - 1) = 6` |
| `WarpSynthSpeedCapital4` | 100 | ×6 | `1 + 100 * (1.05 - 1) = 6` |
| `WarpSynthSpeedCapital5` | 25 | ×10.8347 | `1.1 ^ 25 = 10.8347059434` |

**Verification strength:** all five **maximum-level current-effect values** player-confirmed, their **combined group** exactly reproduces older breakdown to displayed precision. The first four `1+(factor-1)*level` linear-from-1 formula forms are still **inferred** from endpoint values and wiki increments; a second nonmax level would confirm progression and base handling. The final geometric scaling `1.1^level` is supported by wiki and displayed 25-level endpoint. Never treat the wiki's `x55`/`x105` as actual bonuses or introduce an extra grouped ×1.404e4 bonus in addition to the five individual sources. This is a **pre-Titan Massive Warp** family, not tethered `warp_nodes`.


## AUTHORITATIVE CORRECTION: Massive Warp Synth Improvement formulas (player, 2026-12-07)

**Supersedes the earlier wiki discrepancy and 'formula candidate' caveats above.** The player has explicitly supplied the actual game formula for each of five Massive Warp Synth Improvement upgrades. The **wiki's first-four scaling notation is incorrect**; in-game current-effect readings on an old save independently confirm each first-four factor is **×6** and fifth **×10.8347**, with historic grouped Synth Speed tooltip **×1.404e4**. These are distinct pre-Titan **Massive Warp** upgrades, not location-tethered `warp_nodes`.

| Save name | Formula at purchased level L | Current max-level calculation | Verified max bonus |
|---|---|---|---|
| `WarpSynthSpeedCapital1` | `1 + 0.1 * L` | `1 + 0.1 * 50` | ×6 |
| `WarpSynthSpeedCapital2` | `1 + 0.05 * L` | `1 + 0.05 * 100` | ×6 |
| `WarpSynthSpeedCapital3` | `1 + 0.05 * L` | `1 + 0.05 * 100` | ×6 |
| `WarpSynthSpeedCapital4` | `1 + 0.05 * L` | `1 + 0.05 * 100` | ×6 |
| `WarpSynthSpeedCapital5` | `1.1 ^ L` | `1.1 ^ 25` | ×10.8347059434 |

**Group at max:** `6^4 * 1.1^25 = 14041.7789026`, shown in-game as `5x Warp: Synth Improvement ×1.404e4`. The first four use the linear **increase above a base of ×1**, while fifth uses compounding. Do not substitute wiki's ×55 or ×105 interpretations; do not double-count the group's displayed ×1.404e4 as a sixth effect. The individual equation rules are **explicitly player-confirmed** and the max endpoint and group product match the in-game display. An intermediate-level independent regression test remains worthwhile, but isn't a reason to ignore confirmed formula definitions.

**Supabase:** Created five separate `game_bonus_source_reference` original Massive Warp sources and five `game_bonus_effect_reference` Synth Speed effects. Effects 1–4 use `one_plus_rate_times_level` with per-level rates 0.1/0.05, effect 5 uses `power_from_level` with `factor_per_level=1.1`, with their individual max levels and `amount_purchased` as saved level field. Each effect is marked verified to player-confirmed/game-observed endpoint; none inserted in `warp_nodes` and no player saves or TS/React application code changed.


## Original Warp Materials Improvement (two purchases): ×10.13 group matched (2026-12-07)

The **original pre-Titan global Warp Upgrade tree** contains **two** differently scaled Materials Improvement purchases, save keys `WarpMaterials1` and `WarpMaterials2`. Both are `amount_purchased=4` in the player's private v0.90.2.3 save from **2026-12-07 17:42**. The historical Synth Speed breakdown groups these as `2x Warp: Materials Improvement ×10.13`.

| Save key | Current level | Inferred formula | Calculated factor |
|---|---:|---|---:|
| `WarpMaterials1` | 4/4 | `1 + 0.25 * L` | ×2 |
| `WarpMaterials2` | 4/4 | `1.5 ^ L` | ×5.0625 |

**Combined:** `(1+0.25*4) * 1.5^4 = 2 * 5.0625 = 10.125`, which rounds to the historic **×10.13**. The [wiki Warp Drive original upgrades table](https://spaceidle.game-vault.net/wiki/Warp_Drive) labels the two rows Materials Improvement and describes ×1.25 or ×1.5 per level, but its notation/total-effect column may conflate additive and compounding interpretations; do not assume displayed ×5 / ×5.06 are correct effect contributions to the observed Synth Speed grouping. This source family must **not** be inserted in location-tethered `warp_nodes`.

**Verification scope:** Paired candidate formulas reproduce the game's combined tooltip factor to UI precision and fit both save levels. **Individual current-effect tooltips at another level were not captured**, so the curves and attribution have **identified/candidate** status rather than fully verified. The older Synth Speed tooltip is not timestamp-aligned with the later save. **Supabase:** created two canonical `game_bonus_source_reference` entries and two separate `game_bonus_effect_reference` entries with `one_plus_rate_times_level` (rate .25) and `power_from_level` (factor 1.5); both remain status `identified`. No player saves or React/TypeScript were modified.


## Original Warp Materials Improvements: PLAYER VERIFIED individual effects (2026-12-07)

**This supersedes the previous 'candidate/identified' status for both Synth Speed formula rows.** The player loaded an **old save** and inspected the **actual Current Effect** on **both** distinct original Warp Materials Improvement upgrades at max level 4/4 (not the wiki's theoretical total-effect text):

| Upgrade | Saved key | General scaling | Salvage Amount Multiplier at L4 | Compute Speed at L4 | Synth Speed at L4 |
|---|---|---|---:|---:|---:|
| Materials Improvement 1 | `WarpMaterials1` | `1 + 0.25 * L` | ×2 | ×2 | ×2 |
| Materials Improvement 2 | `WarpMaterials2` | `1.5 ^ L` | ×5.0625 | ×5.0625 | ×5.0625 |

**Both bonuses apply to all THREE independent stat targets.** Each individual stat receives the multiplied combined effect `(1+0.25*4)*1.5^4 = 10.125`, which the historic Synth Speed tooltip displays as `2x Warp: Materials Improvement ×10.13`. The wiki incorrectly gives **×5** for Materials Improvement 1's at-cap effect. Player-confirmed actual in-game Current Effect **×2** supersedes the wiki; the wiki's second maximum **×5.06** is rounded correctly.

**Data-model guidance:** two *upgrade sources* and three target effects for each (total six source-to-stat effects), not six upgrades. They belong to the **original pre-Titan Warp tree**, NOT tethered `warp_nodes`. Precise canonical Salvage Amount and Compute Speed stat codes are NOT yet established in Supabase; do not silently equate Compute Speed with Compute Throughput, nor create a made-up Salvage stat. Preserve these two additionally verified stat targets as documented future effect-reference work.

**Supabase:** Updated two `game_bonus_source_reference` entries and the two already existing Synth Speed `game_bonus_effect_reference` rows to `verification_status='verified'`, recording user old-save measurements and game-vs-wiki discrepancy. No new Salvage/Compute effect rows until their stat identities are grounded. No player saves or React/TypeScript files changed.


## ARCHITECTURAL OVERRIDE: pre-Titan bonuses are static baseline (player decision, 2026-12-07)

**Authoritative calculator requirement:** For players using the **Titan Calculator**, **EVERY bonus originating from the pre-Titan era has the same fixed effective value across all such players**. Treat these effects as **shared static constants** and store them in **Supabase as source of record**. Their individual player-side unlock levels, boost toggles, `amount_have`, Resonance-like runtime state, and per-level formulas **are NOT calculator inputs for pre-Titan-origin contributions**. This applies to original Warp and Massive Warp, pre-Titan Reactor/Massive Reactor/Overdrives, and all other confirmed pre-Titan source families. Era is the source unlock origin, not the current save's sector or when the bonus happens to show in the tooltip.

**Synth Speed computation:** multiply **one shared pre-Titan Synth Speed aggregate** (derived from individually stored static effects, or a curated static aggregate once reconciled) with the *actually variable* Titan/player factors. Preserve the global stat's flat-then-product aggregation semantics: do not blindly multiply the whole final stat if some additive pre-Titan effects modify base before multiplicative contributions. Store stat effect scope and aggregation in reference metadata. **Never add both individual sources and their grouped tooltip aggregate**. Source provenance/formula measurements in earlier sections remain useful as **historical evidence / static value validation**, NOT a requirement to implement runtime pre-Titan level calculators.

**Scope:** This is the Titan Calculator baseline assumption: all eligible Titan-stage players have completed pre-Titan progression relevant to the static baseline. If the product later supports an early/pre-Titan simulator, it would need a separate explicitly selected mode, rather than weakening the fixed Titan baseline. We do NOT need to establish the current `PowerSynthBoost.on`, `amount_have`, 999 cap, individual player Massive Reactor milestone or per-user Overdrive levels to use their **fixed pre-Titan Synth Speed bonuses** in the Titan Calculator. Stop spending Synth Speed investigation effort reconstructing formulas for these pre-Titan sources; instead capture **shared validated effective values** and focus reverse engineering on Titan-era variable sources.

**Implementation boundary:** Supabase owns the static values. No React/TypeScript files should be modified by the assistant; user will implement fetching/applying static factors manually. No changes to player saves or user-state records. Prior candidate/verified source formulas and wiki notes are retained solely for documentation, but the calculator architecture no longer depends upon them.
