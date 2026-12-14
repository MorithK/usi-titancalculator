# Synth Speed: first formula and activation verification

**Date:** 2026-12-07. **Scope:** Titan Synth Enhancer, Compute Strata Synth Speed Growth, Synth Speeder module, Synth Shard XIV.

This audit uses the [current Synth Speed stat breakdown](../../bonuses/Synth/synth-speed.md), the earlier [source/save crosswalk](./synth-speed-save-crosswalk.md), user-supplied Shard tooltip/screenshots (documented in [V-Device](../../systems/void-device.md)), and locally decoded v0.90.2.3 game exports. **Game snapshot and stat screenshot are not guaranteed timestamp-aligned.** Consequently this audit identifies candidate formulas and conditional rules, not a full independently reproduced final stat.

## 1. Titan Synth Enhancer: flat modifier

- Latest save: `CoreTitanSynthEnhancer5.amount_purchased = 44`.
- Breakdown label: `Synth Enhancer Core: S. Speed + 0.04`; observed contribution **+1.76**.
- Candidate relation: `flat_bonus = 0.04 × purchased_levels`. At level 44: **+1.76**, matching the breakdown's rounded value.
- Additional core multipliers appear as **`2x Synth Enhancer Core: Synth Speed = ×4`**. Save `selected_nodes` contains milestone IDs `TitanSynthEnhancerMile11` at 20 and `TitanSynthEnhancerMile21` at 40. **Player-confirmed:** Level 20 supplies Synth Speed ×2 and at Level 40 the current selection may be Synth Speed ×2; when both are selected, ×2 × ×2 = ×4. Level 40 can instead select Fixture Creation Speed ×1.5.
- Existing owner reference: `core_upgrade_cost_reference.core_upgrade_id = 8`, `game_upgrade_prefix = CoreTitanSynthEnhancer`.
- **Status (updated 2026-12-07):** Flat +0.04/level and all five milestone effects **player-confirmed**, subject to the utility being installed and the Level 40 selection. See the definitive milestone table below.

## 2. Compute Strata: Synth Growth

- Later save: `TitanComputeController.strata_growths.SGSynthSpeed = {level:15360,highest_level_reached:15360,active:false,hidden:false,unlocked:true,progress:0}`.
- Earlier observed breakdown displays `Compute Strata: Growth Upgrades ×20.2`.
- **Critical activation pitfall:** **Player-confirmed:** `SGSynthSpeed.active = false` only means this Growth track is **not presently selected for progression gain**. Previously earned Growth bonuses stay enabled, whether selected or not. Never use this field to suppress the earned effect.
- Only one observed level-and-effect context is available and its timestamps are not aligned. There is no safe formula derivation from `15360` and `×20.2`.
- **Status:** Growth *activation semantics verified*; individual earned-value formula still unverified. Growth caps increase with completed Strata. At **8 completed Strata levels**, the Synth Speed Growth cap is **×20.2**. The earned value and cap must not be conflated.

## 3. Synth Speeder module

- Later save: `Modules.modules_load.SynthSpeeder = {active:true,level:10,tier:2,locked:false,removed:false}`.
- Earlier bonus breakdown: `Module: Synth Speeder ×9`.
- Other imported saves show **tier 2, level 6**, sometimes with `active:false`; newer saves have **level 10, active:true**.
- **Two player-confirmed data points:** At **Tier 2, Level 10/10** (T19 Synth materials), Synth Speed is **×9**; at **Tier 3, Level 1/10** (T20 Synth materials), the multiplier is **×10.8**. These define two known states, but do not establish a general formula for intermediate levels/other tiers.
- Module **active/equipped** state matters. Compare the same save state's module tooltip against the breakdown when collecting more formula measurements.
- **Status:** On/off activation player-confirmed, two tier/level values verified by player, **general numeric formula unverified**.

## 4. Synth Shard XIV: separately activated contributions

Direct in-game tooltip at full resonance states:
- Red **Synth Speed ×1.60e4**.
- Antumbra Dissonance **1000/1000**, Synth Speed **×1.5**.
- Screenshot/breakdown groups the combined same-Shard contributions as `2x Shard: Synth Shard XIV ×2.400e4`.

Verification of combination:

```text
16,000 × 1.5 = 24,000
```

The saved/live board places Synth Shard XIV in **Blue**, with `link_data_load.Red_Blue = true`. The Red bonus therefore applies via its connected color. Its Pink-link Fixture Creation Speed bonus does not apply when `Pink_Blue = false`. The earned Antumbra Dissonance is a distinct effect from the colored-link effect. Moving the Shard to White makes all color and link bonuses available without active ordinary edges.

- **Status:** **Combined full-resonance/full-Dissonance value confirmed**, Red link activation observed; **partial-resonance and partial-Dissonance scaling formulas unverified**.
- Supabase stores *one Shard source with two target-specific Synth Speed effect rows*, rather than treating `2x Shard` as two independent Shards.

## Regression evidence seeded in Supabase

Six evidence rows were inserted into `game_bonus_evidence_reference`: Titan Enhancer flat (+1.76, candidate), milestone x4 (observed), Compute Growth x20.2 (observed), Synth Speeder x9 (observed), Synth Shard XIV Red x1.60e4 (observed) and Synth Shard XIV completed Dissonance x1.5 (observed).

All referenced formula keys remain **NULL**; no incomplete candidate has been promoted as a verified computation. The full Synth Speed calculation is still incomplete and must not be displayed as an authoritative total.

## Best next verification tests

1. **Core Synth Enhancer:** The flat +0.04 per level and five milestone benefits are now player-confirmed. Verify that the imported save's `selected_nodes` correctly identifies Level 40's chosen option and that the utility is actually installed.
2. **Compute Growth:** Treat `active` as progression-focus selection only (confirmed). Verify the growth-level-to-earned-multiplier equation and the completed-Strata-to-cap progression; known cap is ×20.2 at eight completed Strata.
3. **Synth Speeder:** Tier 2 Level 10 ×9 and Tier 3 Level 1 ×10.8 are now confirmed. Obtain two level values within the **same tier** to infer the scaling equation; ensure the module is active.
4. **Shard XIV:** an earlier save with incomplete Antumbra Dissonance would let us test its scaling independently of Red bonus. Full-completion ×1.5 and grouping at ×24,000 are already observed.

The snapshot screenshots and exports can be kept as regression provenance **without** including private raw game saves in GitHub. No user-facing TS/React application code has been changed.


## Player-confirmed activation model and Titan Synth Enhancer milestones (2026-12-07)

**Permanent background effects:** All earned Compute Strata Growth bonuses remain enabled regardless of whether their corresponding Growth track is selected to gain more levels. All other bonuses are permanent background boosts **except** the five explicitly toggleable/conditional groups listed here.

**Gameplay activation families** (player-confirmed):
1. **Shard bonuses:** active board/slot/link configuration.
2. **Crew skill/upgrade bonuses:** eligible crew selection/activation.
3. **Synth Modules:** individually active/inactive; Synth Speeder is among them.
4. **Reactor bonuses from the current incomplete loop:** temporary/conditional rather than permanent.
5. **Titan Core utilities:** only currently installed/effective utility configuration; milestone 40 adds a player-toggleable choice.

This is a top-level category distinction. Eligibility may still require prerequisites/unlocks or explicitly defined source rules. Don't use a generic `active` field from all game systems as an effect enable gate.

### Titan Synth Enhancer Utility (Core reference ID 8)

| Milestone / level | Affected stat | Bonus | Choice behavior |
|---|---|---|---|
| Each purchased level | Regular Synth Speed (flat) | **+0.04 / level** | While utility contributes |
| **20** | Regular Synth Speed | **×2** | Fixed |
| **40** | Regular Synth Speed | **×2** | Player chooses this **OR** Fixture Creation Speed ×1.5 |
| **40** | Fixture Creation Speed | **×1.5** | Player chooses this **OR** Synth Speed ×2 |
| **60** | Regular Synth Speed | **×2** | Fixed |
| **80** | Alien Synth Speed Multiplier | **×1.25** | Fixed; not a regular Synth Speed effect |
| **100** | Regular Synth Speed | **×2** | Fixed |

For an installed Titan Synth Enhancer at level **44** with level-40 Synth Speed selected:
```text
flat contribution = 44 × 0.04 = +1.76
milestone Synth Speed product = 2 (L20) × 2 (L40 selected) = ×4
```

If level 40 is instead set to Fixture Creation Speed, the regular Synth Speed milestone product at level 44 becomes **×2**, and Fixture Creation Speed gains **×1.5**. At level 100 with all four Synth milestones eligible and level 40 set to Synth Speed, the milestone product is **×16** (2×2×2×2), separate from the flat +4.00. These are derived from the **player-confirmed rules**, not extrapolated from one screenshot.

### Compute cap versus selected progression focus

`TitanComputeController.strata_growths.SGSynthSpeed.active` means **selected to gain Growth**, not whether an earned bonus works. The cap changes with **Strata levels completed**. At **8 completed Strata levels**, Synth Speed Growth's cap is **×20.2**. Model an earned-value function constrained by a separate cap function; both calculations need their own formula/source evidence.

### Synth Speeder observed tier transition

- Tier 2, Level 10/10, T19 Synth materials: **×9**.
- Tier 3, Level 1/10, T20 Synth materials: **×10.8**.
- On/off state: determined by the Synth Module's activation/installation, **not** simply whether its level is greater than zero.
- The **level-by-level** scaling within a tier is still unverified. Do **not** assume a universal tier multiplier based only on these two states.

### Supabase reference changes

- Updated Compute Synth Growth source/effect activation semantics; Growth remains applied when its `active` flag is false.
- Updated Synth Speeder's conditional module activation.
- Promoted Synth Enhancer flat rule to `formula_key=flat_per_purchased_level` with `per_level:"0.04"`.
- Added **six discrete milestone effect rows** (20 Synth, 40 Synth, 40 Fixture, 60 Synth, 80 Alien Synth, 100 Synth), with level/choice conditions. The old combined `2x Synth Enhancer ×4` effect row is marked **display-only**, not evaluable, to prevent double-counting.
- Inserted nine player-confirmed evidence records for the two Synth Speeder tier values, flat Core formula and six milestone effects; previous screenshot observations retained.

**Formula and condition keys are metadata only at this stage:** They are not implemented in the TypeScript evaluator yet. The precise mapping from actual `selected_nodes` save tokens to the mutually exclusive level-40 choice still needs resolver validation.


### Growth Help evidence (2026-12-07)

Confirmed Synth Speed Base Growth is **+0.00125**. According to the game's Help, **Strata Ticks** advance progress of selected non-capped Growths evenly and **each completed Growth progress bar** increases the corresponding stat by its growth amount. The full progress-to-level and level-to-earned-effect formula is still unknown. Existing player-confirmed eight-Strata Synth Speed cap **×20.2** remains a separate quantity. Do not infer a permanent +0.00125 increase *per Strata Tick* without more evidence. [Source detail](../Compute/strata-growth-targets.md).


### Cross-track formula candidate from controlled Overdrive experiment (2026-12-07)

Three saved states establish Overdrive Growth `progress:4→5→0`, with accumulated level unchanged on the one tick, then **+9.8772097931 levels** on 0–10 bar completion. This yields a strong general Growth earned-multiplier candidate: `1 + base_growth × stored_growth_level`. Synth's capped level **15360** with confirmed **Base Growth 0.00125** predicts exactly **×20.2**, which matches the eight-Strata cap; historical seven-Strata level 11200 predicts ×15. Warp and Overdrive cap snapshots independently fit the same relationship with their own Base Growth. Current Synth Growth remains capped and permanent regardless of `active` progression-selection flag. Candidate formula is recorded in Supabase but remains **verification_status=candidate** until an aligned non-capped current-effect tooltip test. [Controlled save analysis](../Compute/strata-growth-controlled-tick-test.md).


## Controlled level-40 Core milestone choice: save key confirmed (2026-12-07)

The player supplied a complete **v0.90.2.3** export explicitly stating that the **Titan Synth Enhancer Utility** Level 40 milestone was toggled from *Synth Speed ×2* to *Fixture Creation Speed ×1.5*. Directly decoded record:

```json
{
  "save_name": "CoreTitanSynthEnhancer5",
  "amount_purchased": 44,
  "selected_nodes": {
    "20.0": "TitanSynthEnhancerMile11",
    "40.0": "TitanSynthEnhancerMile22"
  }
}
```

Earlier save with the *Synth Speed* selection had **`selected_nodes["40.0"] = "TitanSynthEnhancerMile21"`**. Therefore the exact mutually exclusive tokens are:

| Level-40 node ID | Selected effect |
|---|---|
| `TitanSynthEnhancerMile21` | Regular Synth Speed ×2 |
| `TitanSynthEnhancerMile22` | Fixture Creation Speed ×1.5 |

The saved core component is still level **44**, giving regular Synth Speed **+1.76 flat** from level purchases. Its level-20 milestone `TitanSynthEnhancerMile11` remains the regular Synth Speed ×2. With the **Fixture** selection at level 40, the level-40 **Synth Speed ×2 must not be counted**, and the Fixture ×1.5 belongs to its own target stat. A currently installed/effective utility is a **separate prerequisite** from having an upgrade record or saved loadout selection. Do not assume the mere presence of `selected_nodes` proves it is installed.

**Supabase:** The two exclusive Level-40 effect records now include exact `selected_node_id` and `selected_node_field="selected_nodes.40.0"` in formula parameters, with the utility-installed condition retained. The historical grouped `2x Synth Enhancer Core ×4` is only a presentation aggregate, not an additional effect.

### Additional Overdrive Charge Speed breakdown from player

Player supplied a current **Overdrive Charge Speed** stat breakdown, total **×1.04e38**, including `Compute Strata: Growth Upgrades ×7.62`, Titan Modules ×1.95, Alien Antum Extract ×1.2, Module Overdrive Booster ×98, and numerous other conditional/permanent sources. **Do not equate the total ×1.04e38 with the Compute Growth source itself.** The provided level-40-fixture save holds `SGOverdrive.level=13215.1739302238`, which predicts `1 + 0.0005×level = ×7.6075869651119`. This does **not** reproduce the separately pasted current UI factor rounded ×7.62. Their timestamps are not proven aligned, and Growth is ongoing. To verify the earned-bonus equation directly, obtain the UI contribution and saved level at the **same point** in progression, or confirm that the tooltip reflects a newer state. Do not mark the formula verified based on this mismatched pair.


## Senectus Synth Speed: two node formulas verified (2026-12-07)

**Historical stat breakdown** groups `2x Senectus: Synth Speed` into **×6.25**. Its distinct saved identifiers and existing Supabase `warp_nodes` rows are `SenectusSynthSpeed` (node ID 52) and `SenectusSynthSpeed2` (node ID 56), each max **10**. The current [Unnamed Space Idle Wiki Warp Drive Senectus table](https://spaceidle.game-vault.net/wiki/Warp_Drive) independently lists **Synth Speed +0.15 per level**, from ×1.15 at level 1 through **×2.5 at level 10**, for *each* node.

```text
node_multiplier(level) = 1 + 0.15 * level
at max level 10: 1 + 0.15 * 10 = 2.5
combined two maxed nodes: 2.5 * 2.5 = 6.25 (historical UI group matches)
```

**Verified** at reference/tooltip level: separate per-node computation, linear formula and max effect exactly reproduce group ×6.25. **Not verified**: any timestamps or levels beyond the historical group if data changes. Apply each node once in bonus aggregation, not the tooltip aggregate again.

**Supabase changes:** Updated previously NULL `warp_nodes.bonus_per_level` to numeric text `0.15` on both rows. Existing `synth_speed.warp.senectus_synth1` and `...synth2` effects now carry `formula_key=one_plus_rate_times_level`, `formula_parameters={"per_level":"0.15","level_field":"amount_purchased","max_level":10}`, `verification_status=verified`. Updated source metadata. The associated player Warp levels are read from player state, not overwritten by these reference updates.

**Important Ullr gap:** The current Wiki's Ullr Upgrades section has no actual rows. Supabase has `UllrSynthSpeed` and `UllrSynth2` with max 10; the first existing source has a Synth Speed effect, whereas `UllrSynth2` remains without a verified Synth target crosswalk. The historical `2x Ullr: Synth Speed ×9` is **not** sufficient to assign an independent per-level formula to both nodes; do not conflate missing data with a verified value.

**Provenance rule:** The 65-entry historical Synth Speed screenshot is not timestamp aligned to later December game exports. It serves here to corroborate the **max-level pair's displayed group**, not to prove every current state has the same contributions.


## Ullr and Verminus Synth Speed: user-maintained Warp references reconciled (2026-12-07)

The player updated live Supabase `public.warp_nodes` with `skein_cost` and `bonus_per_level` for all Ullr and Verminus Synth upgrades. A direct audit confirms **four** specifically Synth Speed nodes:

| Warp | Save name | Node ID | Skein cost | Max level | Bonus per level |
|---|---|---:|---:|---:|---:|
| Ullr | `UllrSynthSpeed` | 10 | 32 | 10 | 0.2 |
| Ullr | `UllrSynth2` | 74 | 512 | 10 | 0.2 |
| Verminus | `VerminusSynthSpeed` | 77 | 32 | 10 | 0.2 |
| Verminus | `VerminusSynthSpeed2` | 84 | 512 | 10 | 0.2 |

Each node uses reference-derived formula **`1 + 0.2 × purchased_level`**, for max **×3** each. Two maxed Ullr Synth Speed nodes therefore give **×3 × ×3 = ×9**, independently matching historical `2x Ullr: Synth Speed ×9`. Earlier uncertainty about **`UllrSynth2` target identity** is resolved by the exact `warp_nodes.node_name = 'Synth Speed 2'`. It is not merely inferred from suffix.

The Verminus nodes share the same reference-defined formula and max combined **×9**, but **their effective current contribution is controlled by the imported/simulated player node purchase levels**; the historical Synth Speed breakdown did not contain Verminus and must not be retroactively augmented with those factors. The reference definition is identified; historical bonus evidence at purchased levels is not yet available. Values are user-populated Supabase reference rows; the exact coefficient has not been independently remeasured from a Verminus tooltip.

**Supabase metadata update:** Existing Ullr source/effect 1 updated with verified linear formula; created source/effect 2. Created two canonical Verminus sources and Synth Speed effect rows with reference-derived formulas, maintaining `identified` verification until player/UI corroboration. No `warp_nodes`, purchased player Warp records, guest states or application code were changed in this audit. Per-node formulas must be multiplied **once each**; the UI's 2x group label is only display aggregation. The blank/partial public wiki Ullr content is not authoritative against these directly user-populated database references.


## Original Warp upgrade-tree versus tethered Warp source boundary (2026-12-07)

**Player-confirmed:** **Synth Improvement MK1–MK7 are original pre-Titan Warp upgrade-tree purchases** (`WarpSynthSpeed1` … `WarpSynthSpeed7`), **not** location-tether upgrades. Location-specific Warp Tethering begins in the sector-126 progression era, with Oizys starting at difficulty 126. The game's [Warp Drive wiki](https://spaceidle.game-vault.net/wiki/Warp_Drive) separately lists the original **Warp Upgrades** tree and later **Warp Tethering** location upgrades; tethering unlock also requires finishing the massive upgrade tree and Galaxy 6 BB3.

**Modeling rule:** Original-tree MK1–MK7 Synth Speed effects are tracked as **pre-Titan baseline source IDs** and must **not** be inserted as Titan `warp_nodes`. For the Titan calculator their completed prerequisite state is different from **location-specific Tethered Warp** node levels, including Senectus/Ullr/Verminus. The older crosswalk correctly classified all seven as pre-Titan; this note makes the boundary and sector-126 meaning explicit. Numerical MK1–MK7 per-level formulas should still be audited from the original wiki tree independently, not inferred from later Skein nodes.


## Original Warp Synth Improvement MK1–MK7: all seven formulas independently reconciled (2026-12-07)

**Source of per-level factors/max levels:** [Unnamed Space Idle Wiki, Warp Drive — original Warp Upgrades](https://spaceidle.game-vault.net/wiki/Warp_Drive), *not* the later Tether Warp location tree. **Saved purchased levels:** directly extracted seven `WarpSynthSpeed1`…`WarpSynthSpeed7` records from player's new game v0.90.2.3 export dated 2026-12-07 14:32 (private; not committed). **Comparison:** older 65-entry Synth Speed tooltip shows matching individually rounded MK1–MK7 factors. Thus both exact save levels and effect formulas have independent cross-checks.

| Original-tree upgrade | Save name | Purchased/max | Factor per level | Exact formula | Calculated factor | Earlier UI rounded |
|---|---|---:|---:|---|---:|---:|
| Synth Improvement MK1 | `WarpSynthSpeed1` | 10/10 | ×1.10 | `1.1^10` | 2.5937424601 | ×2.59 |
| Synth Improvement MK2 | `WarpSynthSpeed2` | 25/25 | ×1.05 | `1.05^25` | 3.3863549409 | ×3.39 |
| Synth Improvement MK3 | `WarpSynthSpeed3` | 50/50 | ×1.05 | `1.05^50` | 11.4673997858 | ×11.47 |
| Synth Improvement MK4 | `WarpSynthSpeed4` | 10/10 | ×1.20 | `1.2^10` | 6.1917364224 | ×6.19 |
| Synth Improvement MK5 | `WarpSynthSpeed5` | 100/100 | ×1.05 | `1.05^100` | 131.5012578463 | ×131.5 |
| Synth Improvement MK6 | `WarpSynthSpeed6` | 25/25 | ×1.20 | `1.2^25` | 95.3962166441 | ×95.4 |
| Synth Improvement MK7 | `WarpSynthSpeed7` | 5/5 | ×2.50 | `2.5^5` | 97.65625 | ×97.66 |

**Full-precision product** over the seven individual contributions is approximately **×764,007,890.4205432**. Always multiply unrounded internal factors; rounded tooltip contributions produce inaccurate aggregate products. Formula type for each is `power_from_level` with a **distinct** per-level base; specifically **NOT** `1 + bonus_per_level × purchased_level` (that linear model is appropriate for the later Senectus/Ullr/Verminus location tether Synth nodes, not MK1–MK7).

**Scope:** Player explicitly clarified MK1–MK7 are original *pre-Titan*, *global Warp upgrade-tree* purchases, not upgrades associated with a later tether location. They should not be seeded into Titan/location `warp_nodes`. Their source identities can later be represented as separate static original-tree references or pre-Titan completed baseline effects. The latest game save has all at cap; this alone does not prove every unrelated Titan-entry state includes identical purchased levels without checking progression gating. No user player saves or application code were changed.


## Massive Warp Synth Improvement: distinct pre-Titan family (player-confirmed 2026-12-07)

The five save keys `WarpSynthSpeedCapital1` through `WarpSynthSpeedCapital5` are **Massive Warp Upgrades**, NOT tethered Warp upgrades. The historical tooltip groups them as **`5x Warp: Synth Improvement ×1.404e4`**, but individual factor rules remain **to be verified**. Maintain three categories: (1) original normal/global pre-Titan Warp tree MK1–MK7, (2) global **pre-Titan Massive Warp Upgrades** Capital1–Capital5, and (3) Warp Tethering's location-specific upgrades beginning with Oizys. Neither of the first two families belongs in `warp_nodes`. Do not assume the seven verified MK power coefficients or the tethered per-level linear model applies to the Massive upgrades. Preserve each Capital save record and identify its exact formula from its own upgrade definitions before reconstructing the historical ×1.404e4 group.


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


## Fixture Synth Speed rows 1–4: exponential rule verified (2026-12-07)

**Evidence:** four `amount_purchased` values directly decoded from player's full private **v0.90.2.3** save `Pasted text(20261207-143202).txt`, compared with individually displayed contributions in the older 65-entry [Synth Speed breakdown](../../bonuses/Synth/synth-speed.md). All four independently match `1.2 ^ amount_purchased` to UI display precision. The two snapshots were not simultaneous; the source levels are observed and the historical factor values agree, but this alone does not prove that all levels were unchanged at the earlier instant.

| Fixture row | Save name | Saved level | Calculated `1.2^level` | Historical displayed multiplier |
|---|---|---:|---:|---:|
| 1 | `FixtureSynthSpeed1` | 35 | 590.6682291542425 | ×590.67 |
| 2 | `FixtureSynthSpeed2` | 45 | 3657.261988008831 | ×3657.26 |
| 3 | `FixtureSynthSpeed3` | 25 | 95.39621664406893 | ×95.4 |
| 4 | **`FixtureTitanSynthSpeed1`** | 33 | 410.1862702460017 | ×410.19 |

**Combined product** `1.2^(35+45+25+33)=1.2^138 = 84530211298.08649` (**×8.453e10**). The four source effects must be multiplied separately (or equivalently exponentiated by the sum of their levels), with **no extra grouped effect**. Row 4 belongs to the **Titan-era** fixture family; the first three have older `FixtureSynthSpeed*` keys. Do **not** invent `FixtureSynthSpeed4`.

**Supabase verified:** Existing source identities remain unchanged; set the four `game_bonus_effect_reference` rows to `formula_key=power_from_level`, `formula_parameters={"factor_per_level":"1.2","level_field":"amount_purchased"}`, `verification_status=verified`. This reconciles four source factors, not the full overall Synth Speed ×1.13e162. No player saves or React/TypeScript code changed.


## Overdrive Synth Passive and Tier Bonus: formulas reconciled (2026-12-07)

**Direct source:** [Game wiki Reactor / Overdrives](https://spaceidle.game-vault.net/wiki/Overdrive): Synth gives **+0.02× per tier-0 passive**, plus a separate **×2 Synth Speed per tier**. Every 100 passives tiers up the Overdrive; passives obtained at each successive tier become ten times stronger, and Overdrive charging takes ten times longer. Tier 20 ends charge progression and makes the active Synth Speed ×2 effect permanent.

**Decoded full private game export** `Pasted text(20261207-143202).txt` (v0.90.2.3) confirms:

| Save path | Saved value | Synth Speed calculation | Historic UI |
|---|---:|---|---:|
| `ODSynthPassive.amount_purchased` | `1.1111111111111111e21` | `1 + 0.02 × saved_value ≈ 2.222222222222222e19` | `Overdrive: Synth Passive ×2.22e19` |
| `ODSynthTier.amount_purchased` | `20` | `2 ^ 20 = 1,048,576` | `Overdrive: Synth Tier Bonus ×1.05e6` |
| `od_synth.highest_tier` | `20` | cross-check tier / permanent active eligibility | separate `Overdrive: Synth Active ×2` |
| `od_synth.active` | `true` | active Synth Overdrive in this save | ×2 |

**Critical distinction:** The saved enormous `ODSynthPassive.amount_purchased` plausibly represents **already accumulated tier-weighted passive strength**, not a raw count of charges. The 10× per-tier amplification is already reflected by the value used in the successful tooltip reconciliation: **do not multiply by an additional 10^tier**. The exact save field's internal accumulation mechanism has not yet been inspected in game code; the verified statement is that the direct saved value times 0.02 reproduces the historical effect to UI precision. Do not misinterpret `effect_multiplier:1` on the saved upgrade record as the Synth Speed multiplier.

**Historical snapshot caveat:** The UI breakdown and current save are not proven time-aligned, but each effect matches its individually rounded contribution and wiki coefficient. The pair's latest levels are capped at tier 20, which strengthens the comparison. Source state `od_synth.charging=false` must NOT negate the permanent active ×2 at Tier 20; a capped Overdrive cannot charge and its active effect becomes permanent.

**Supabase shared static effects updated and verified by SELECT:** `synth_speed.overdrive.synth_passive` uses `formula_key=one_plus_rate_times_level` with `per_level=0.02`, `level_field=amount_purchased` and accumulated passive semantics; `synth_speed.overdrive.synth_tier` uses `formula_key=power_from_level` with `factor_per_level=2`, `level_field=amount_purchased`, max tier 20 and optional `od_synth.highest_tier` consistency check. Neither factor is an extra aggregate. The **active ×2** source has not been assigned a new evaluator formula/condition in this update; its Tier-20 permanence is now documented for future modeling. No player save, warp node or app code was modified.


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


## Reactor Synth Speed: legacy `PowerSynthBoost.on` interpretation corrected (2026-12-07)

**Player's hypothesis:** `PowerSynthBoost.on=false` likely belongs to the earlier manually toggled, purchased-Max boost system, rather than proving that its late-game Synth Speed benefit is disabled. **This supersedes the prior inference that false = no Synth bonus.**

**Direct wiki references:** [Reactor: Uncapped Power Boosts](https://spaceidle.game-vault.net/wiki/Reactor) says Base 4 upgrade fixes all non-Engine boost maximum levels to **999** and unlocks milestone scaling, with Synth Speed at **×7.25e8** for max 999 with 1e90+ Max Void Power. [Capital Gameplay: Massive Reactor](https://spaceidle.game-vault.net/wiki/Capital_Gameplay) says the Massive Reactor does not require Void Power to maintain all seven boosts: they **sustain at max level**. Thus after Massive Reactor, ordinary manual toggles should **not** be assumed authoritative for whether the bonus applies.

**Raw decoded private v0.90.2.3 export**, `Pasted text(20261207-174252).txt`, confirms:

| Save key | Saved fields / meaning |
|---|---|
| `Base4ReactorUncap` | `amount_purchased=1`; Base 4 Uncapped Power Boosts bought |
| `MassiveReactor` | `amount_purchased=1`; later Massive Reactor bought |
| `PowerSynthBoost` | `on=false`, `amount_have=1.0`, `max_level=999.0` |
| `PowerComputeBoost`, `PowerSalvageBoost`, `PowerResearchBoost`, `PowerDamageBoost`, `PowerMaxShieldBoost` | **also** `on=false`, `amount_have=1.0`, `max_level=999.0` |
| `PowerEngineBoost` | `on=false`, `amount_have=30`, `max_level=30`; Engine excluded from uncap |
| `ReactorArea` | `auto_buying=true`, `auto_power_manage=false`; these do not independently prove boost activation |

**Interpretation:** All seven false flags in a purchased Massive Reactor save are consistent with **legacy on/off state having been superseded**, not with all seven game stat bonuses being inactive. The save's `amount_have=1` is also **not** evidence that the *effective* sustained level is 1 in the later Massive Reactor phase. It is unsafe to rely on `on` or `amount_have` alone, or to take `max_level=999` as proof of the **1e90 Max Void Power milestone**. The historical Synth tooltip did display `Reactor: Massive Reactor ×7.25e8`; this matches the wiki's max-level/milestone Synth example but the actual effective game scaling and Max Void Power state are not yet proven from this newest snapshot.

**Design decision:** Build the Reactor bonus resolver using **progression state** (purchased `Base4ReactorUncap` and `MassiveReactor`), relevant boost level semantics and **Max Void Power milestones**, with separate legacy/pre-Massive logic for manual on/off and selectable active levels. Do not use `PowerSynthBoost.on=false` to disable Synth Speed after Massive Reactor. Do not mark an exact current multiplier verified until checking the in-game Reactor effect or the effective tier and Max Void Power. The current Supabase `reactor.massive_reactor` Synth effect remains `identified` with no formula encoded. No player saves or React/TypeScript changed.


### Reactor `amount_have` semantic correction (player observation, 2026-12-07)

Player observes that `amount_have` in many game-save records behaves like a **present/acquired/active availability indicator**, not an upgrade's purchased level. For `PowerSynthBoost`, the late-game snapshot `amount_have=1`, `max_level=999`, `on=false` alongside both `Base4ReactorUncap.amount_purchased=1` and `MassiveReactor.amount_purchased=1` supports that interpretation. **Do not treat `PowerSynthBoost.amount_have=1` as effective boost level 1** or use `on=false` as a late-game disabled status. The wiki's Massive Reactor progression sustains all boosts at max without ongoing Void Power maintenance. Formula evaluator should resolve effective boost state from progression/milestones rather than these fields in isolation.

**Scope warning:** `amount_have` is **not globally Boolean**: the same save has `PowerEngineBoost.amount_have=30`, `max_level=30`. Field meaning is record-specific; avoid a universal import normalizer that converts all `amount_have` to Boolean or level. For Synth specifically, *acquired/active marker* remains a strong **working interpretation**, not a proven source-code mapping. Keep exact Reactor Synth formula/×7.25e8 current-effect validation open until the relevant milestone/effective-level source is checked.


### Era classification correction: Reactor and Overdrives are PRE-TITAN (player, 2026-12-07)

The **Massive Reactor**, Reactor **Overdrives** (including Synth Active, Synth Passive and Synth Tier Bonus), and the underlying Reactor boost system are **pre-Titan progression systems**. Their bonuses can still be visible in Titan-era Synth Speed breakdowns, but **being active during Titan progression does not make their unlock era Titan**. This supersedes any prior language implying Massive Reactor or Overdrives are Titan systems. The `era_class` of canonical source records `reactor.massive_reactor`, `overdrive.synth_active`, `overdrive.synth_passive`, `overdrive.synth_tier` was set to `pre_titan` in Supabase (SQL verified). Maintain distinction between source *unlock era* and *continued application of its effect*. No effect formulas or player saves were modified.


## ARCHITECTURAL OVERRIDE: pre-Titan bonuses are static baseline (player decision, 2026-12-07)

**Authoritative calculator requirement:** For players using the **Titan Calculator**, **EVERY bonus originating from the pre-Titan era has the same fixed effective value across all such players**. Treat these effects as **shared static constants** and store them in **Supabase as source of record**. Their individual player-side unlock levels, boost toggles, `amount_have`, Resonance-like runtime state, and per-level formulas **are NOT calculator inputs for pre-Titan-origin contributions**. This applies to original Warp and Massive Warp, pre-Titan Reactor/Massive Reactor/Overdrives, and all other confirmed pre-Titan source families. Era is the source unlock origin, not the current save's sector or when the bonus happens to show in the tooltip.

**Synth Speed computation:** multiply **one shared pre-Titan Synth Speed aggregate** (derived from individually stored static effects, or a curated static aggregate once reconciled) with the *actually variable* Titan/player factors. Preserve the global stat's flat-then-product aggregation semantics: do not blindly multiply the whole final stat if some additive pre-Titan effects modify base before multiplicative contributions. Store stat effect scope and aggregation in reference metadata. **Never add both individual sources and their grouped tooltip aggregate**. Source provenance/formula measurements in earlier sections remain useful as **historical evidence / static value validation**, NOT a requirement to implement runtime pre-Titan level calculators.

**Scope:** This is the Titan Calculator baseline assumption: all eligible Titan-stage players have completed pre-Titan progression relevant to the static baseline. If the product later supports an early/pre-Titan simulator, it would need a separate explicitly selected mode, rather than weakening the fixed Titan baseline. We do NOT need to establish the current `PowerSynthBoost.on`, `amount_have`, 999 cap, individual player Massive Reactor milestone or per-user Overdrive levels to use their **fixed pre-Titan Synth Speed bonuses** in the Titan Calculator. Stop spending Synth Speed investigation effort reconstructing formulas for these pre-Titan sources; instead capture **shared validated effective values** and focus reverse engineering on Titan-era variable sources.

**Implementation boundary:** Supabase owns the static values. No React/TypeScript files should be modified by the assistant; user will implement fetching/applying static factors manually. No changes to player saves or user-state records. Prior candidate/verified source formulas and wiki notes are retained solely for documentation, but the calculator architecture no longer depends upon them.


## Clarification: complete bonus inventory vs Titan-era variability (2026-12-07)

**Player clarification / authoritative model:** The game's final-stat bonus breakdown lists **all bonuses from the very beginning of progression**. An entry appearing in a Titan-era screenshot or save does **not** identify it as a Titan-era source or prove that it can change during Titan progression. **Only a select subset of bonuses actually changes during the Titan era**.

There are **two distinct axes**, and they must not be conflated:

1. **Source origin/unlock era**: pre-Titan versus Titan, etc. This is historical/game-system metadata.
2. **Effective-value behavior during the Titan Calculator's supported progression**: **fixed** (same value for every eligible Titan player) versus **variable** (depends on player state and Titan progression).

**Runtime selection rule:** include every contributing bonus in the final stat, but **evaluate dynamically only the small subset verified to vary during the Titan era**. Everything else uses the Supabase-backed shared fixed value, independent of where the source first appeared in the bonus list. In particular, *all pre-Titan-origin bonuses are static for eligible Titan players*, but **a source introduced during Titan is not automatically dynamic**. Prefer an explicit per-effect `varies_during_titan` classification (or equivalent) with evidence; do not derive it solely from `era_class`, source name, UI tooltip presence, or whether a save contains a value.

**Aggregation caution:** static and dynamic contributions still follow the stat's established flat-then-product rules; avoid double-counting a tooltip's grouped subtotal and its individual effects. Preserve complete source visibility/explainability even where the calculator uses a constant. Keep uncertain classifications pending evidence rather than guessing player-dependent behavior.

This supersedes earlier shorthand that partitioned bonuses simply into “pre-Titan static” vs “Titan dynamic.” That shorthand was incomplete.


## AUTHORITATIVE CORRECTION: freshly EQUIPPED Titan versus current Synth Speed (2026-12-07)

**Supersedes the preceding comparison that mistakenly called an *unlocked but not equipped* vessel export the Titan-entry baseline.** Player corrected the source: first historical export was taken after **unlocking** Titan but **BEFORE equipping** it. The true immediately **equipped** Titan extraction is below. This correction changes the classification of several equipment bonuses but not the displayed total of ×1.13e144.

### Correct freshly equipped Titan snapshot

- Displayed **Synth Speed = 1.13e144**, base 1; **NO Flat Value Additions section**, so flat addition = 0, subtotal = 1.
- **Total Multiplicative Bonus = 1.13e144**, final = 1.13e144.
- The earlier *unlocked-only* export, mistakenly treated as equipped, had flat +3.03 (subtotal 4.03), Systems Enhancer ×3, 3x Synth Booster Core ×8, Capital Utilities ×37, and Veil Piercer Siphoning ×1.52e4. **None of those appears in the true equipped baseline.**
- Instead the equipped baseline **already has** `Ship: Titan Utilities ×5.40e7` (and not Capital Utilities). Therefore its appearance in the later current export is **NOT** a newly unlocked Titan-era bonus, and its value **does not change between these endpoints**. Ship systems do not automatically imply a varying Synth multiplier.

### True equipped baseline vs current

| Group | Immediately EQUIPPED | Current | Classification from pair |
|---|---|---|---|
| Flat additions / Core | none, base-only subtotal 1 | Synth Enhancer Core +1.76, subtotal 2.76, and 2x Core ×4 | New/equipped/configurable Core, not permanent baseline |
| Research Synth Speed | 26x ×330.87 | 31x ×1009.74 | Changed |
| Residuum Synth Speed | 2x ×40.85 | 3x ×151.69 | Changed |
| Splicing Synth Adaptation | 1x ×1.825 | 2x ×3.65 | Changed |
| Splicing Humanity Synth Support | 2x ×6.25 | 3x ×15.63 | Changed |
| Achievement Synth Infinite Achievement | 17x ×5.05 | 19x ×6.12 | Changed |
| Fleet Unstable Synth Speed | ×225.53 | ×2006.67 | Changed |
| Fleet Synth Speed | 7x ×1205.86 | 9x ×8139.55 | Changed |
| Powercell Synth Speed | ×23.3 (1 contribution) | ×516.94 (2 contributions) | Changed |
| Synth Shard | Shard XII ×4000 | 2x Shard XIV ×24000 | Replaced/board configuration |
| Ship Titan Utilities | **×5.40e7 already present** | **×5.40e7** | Unchanged, not new |
| Manifest X, Flex XI | ×6.65, ×160 | ×6.65, ×160 | Unchanged |

**Later-only** tooltip lines (not present at freshly equipped moment): Compute Strata Growth ×20.2; Alien Synth Antum Concentrate ×1.94872; Module Synth Speeder ×9; Fixture 4 ×410.19; Base 7 Upgrade ×4.01; Senectus ×6.25; Ullr ×9; Spliced Materials Engineer Enhanced Synthing ×48.61 and Corrupt Synthing ×63.03; Reintegration ×2. They could represent new unlocks, equipment choices, or progression-state effects, NOT automatically continuous variables.

**Unchanged between equipped and current:** regular 9x Synth ×30.9; Alien Integration ×8; Fixture 1–3 ×590.67/×3657.26/×95.4; Base3 ×1e9 and Synth Knowledge ×5; Task List ×4; Titan Utilities ×5.40e7; Overdrive Synth Active ×2, Passive ×2.22e19, Tier ×1.05e6; Massive Reactor ×7.25e8; Improved Synthing 6x ×7.12, Normal Research Mastered ×3.95e9; all original Materials/Warp MK1–7/Capital Warp Synth/Synth Systems; Oizys/Quirinus/Rumina; five named Crew Synth upgrades, two Crew Mastery, both Ingenuity; AI Synth/Fleet AI Synth; Reinforce and Titan Building; Fleet Battle Clear, Void Energy Replacement and Synth Plans.

**Important interpretation:** The unchanged ×1.13e144 displayed *total* between an unlocked-not-equipped and equipped-just-now snapshot masks huge replacement of contributions; use source-level comparison, not total-only comparison. True baseline has no flat Core contribution. The ~×1.212e18 change to current ×1.37e162 is relative to the true equipped baseline, whose multiplier = total. Do not infer that a changed source was acquired in Titan rather than simply re-equipped or changed in configuration.

**Source:** Player-supplied unabridged *freshly equipped Titan* Synth Speed breakdown and earlier player-supplied current breakdown, December 7, 2026. No React/TS, player save or DB effect values changed.


## Player-confirmed screenshot: innate Ship "Titan Utilities" vs equipable Titan utility components (2026-12-07)

**Critical homonym disambiguation:** The tooltip family **`Ship: Titan Utilities` is NOT the three distinct equipment utility component types available after sector 150.** User provided TWO screenshots from a freshly equipped Titan showing separate hover tooltips.

**Screenshot 1**, vessel tooltip heading `Titan Utilities`, states **"Veil Piercer and all Utility Cores are now innate."** Its bonuses include **Synth Speed ×5.40e7**, Fixture Creation Speed ×2.62e4, Research ×4, Focused Research ×9457, Shard Drop ×3, Applied Research ×1429, Fundamental Research ×1429, multiple materials gains, Overdrive Charge Speed ×5.31e4, etc. The Titan vessel has an **empty Utility 1 slot in the same screenshot**. This proves the ×5.40e7 Synth Speed line is from **innate carried-forward pre-Titan ship progression**, not from any equipped Titan utility component. The true immediately equipped Titan Synth tooltip already includes `Ship: Titan Utilities ×5.40e7`, and the player's current later tooltip shows the **same** ×5.40e7.

**Screenshot 2**, separately headed `Titan Systems`, shows Retrofic Lost Recuperation +0.75, Capital Resource Gain +2.85e19, Applied Research ×2e16, Fundamental Research ×2e16; **no Synth Speed contribution in this tooltip**. Do not merge `Titan Systems` and `Titan Utilities`.

**Calculator rules:** 
- Model **innate inherited Ship: Titan Utilities Synth Speed ×5.40e7** as a **shared fixed stat effect**, attached to the Titan vessel's built-in inherited prior-ship utilities. This stat is explicitly in the baseline at Titan equipment.
- Model unlockable **equippable Titan utility component types** separately as component/equipment data whose presence, choice, and upgrades can vary by player and sector. The 3 utility *types* are not 3 guaranteed equipped slots: Titan may have empty utility slots, as screenshot demonstrates.
- Never gate, remove, or scale the **innate** ×5.40e7 with `player_titan_components`, utility slots, equipped utility IDs, purchased levels, or sector 150+ utility type unlocks. Do not count it twice as innate and equipment contribution.
- Do not misclassify `Ship: Titan Utilities` as variable merely because of its name or the existence of Titan Utility 1/2 component slots.
- **Metadata nuance:** this source is *displayed as a Titan innate vessel bonus* but its value is inherited from **pre-Titan Veil Piercer / Utility Core progression**; keep UI/source label separate from effect-value origin / Titan-period variability.

**Evidence:** player-supplied screenshots uploaded 2026-12-07, and immediately equipped/current complete Synth Speed tooltip exports. This overrides any past shorthand treating `Ship: Titan Utilities` as a selectable component or upgrade-level calculation. No React/TypeScript or player saves changed.


### Synth Speeder tier scaling (2026-12-08)

New player observations T1 L10 x3, T2 L1 x3.6 and L10 x9, T3 L1 x10.8 support T1 `1+0.2L`, T2 `3+0.6L`, T3 candidate `9+1.8L` (single transition sample). Inactive multiplier x1. See [Titan Modules](../../systems/Synth/titan-modules.md) for cross-module observations and exceptions. No SQL/app changes.


## U170 post mixed-focus live validation (2026-12-14 UTC)
Player extract following 025400 save, not precisely synchronized. Total3.29e160, base1 +1.6=2.6, 67 multiplicative rows, rounded product including flat subtotal3.309594019e160 (+0.596%). Compared with prior complete 2.48e159 extract, ten changed values: flat subtotal2.4→2.6, enhancer milestones2→4, Growth7.49→7.88, Speeder7.8→9, Fixture4 38.34→95.4, Powercell299.15→430.78, Research807.79→1009.74, Enhanced Synthing43.81→43.07, Corrupt Synthing50.42→53.7, Adaptation3.06→3.29; all other displayed values unchanged. Ratio product13.26190224 vs observed13.26612903 (0.032% difference). Relative to later module-cap snapshot2.97e159, gain11.07744, different baseline. L40 enhancer +0.04*40=1.6, x2*x2 milestones L20/L40 Synth choice, core-only x10.4 vs4.8 previously. L25 fixture1.2^25=95.3962, T2L10 Speeder x9, research1.25^31=1009.74196 (26 Capital+5 Titan), all corroborate established models. Powercell observed ratio1.44001337 consistent with two effective Titan x1.2 levels; predicted combined 1.3^12*1.2^14=299.1284 and *1.2^16=430.7449, small absolute residual remains. Not proof of completed baseline loops. Super Material direct time1e161/3.29e160=3.0395s per craft per slot; 94 remaining crafts ideal continuous 71.43s with 4 fully supplied slots, excludes upstream production and scheduling; exact current XP not measured with extract. No SQL/application changes.
