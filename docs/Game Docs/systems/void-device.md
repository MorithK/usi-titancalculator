# V-Device

**Documentation status:** Initial source-grounded outline. **Formula verification:** Incomplete.

**Primary reference:** [Unnamed Space Idle Wiki — V-Device](https://spaceidle.game-vault.net/wiki/V-Device). Additional observations come from the player's saved-game and bonus snapshots.

## Scope

V-Devices are also called **Shards**. **Void Device / Shards is an independent calculator area, not a Warp subsection.** Shard progression and currently configured/active devices are distinct from the stat bonuses they produce. Shard data must appear on consuming pages such as Synth (Synth-affecting Shards) and Crew (Crew-affecting Shards) without duplicating the underlying state. This mirrors Crew Infusions: tracked on Core for specimen collection and used by the Crew calculator.

**Titan Task List:** All *Key Shards* must be unlocked before Titan progression. This makes their required unlock baseline fixed at Titan entry. It does not imply every Shard is equipped, actively linked, maximized, or unaffected by Titan-era extensions.

## Reference and uncertainties

The [wiki V-Device section](https://spaceidle.game-vault.net/wiki/V-Device) is the candidate reference; this system has not yet been compared in detail against the user's JSON and game breakdowns.

## Implementation requirements

Own one canonical Shard state in PlayerWorkspace and define source-to-target effects used across calculators. Identify save keys, levels, active settings and any equipment/usage limits. Map each bonus to canonical target statistics, with activation requirements and evidence. Do not invent formula scaling or simulate device changes until source data has been verified.


## Next steps

Map saved keys and numeric formulas, verify against at least one game snapshot, then link the implemented calculation and its tests.

**Last reviewed:** 2026-11-26.

## Shard color bonuses and Veil Dissonance (player-confirmed 2026-12-06)

A Shard has **independent color/linked bonuses** and a **region-specific Dissonance progression**. **Corrected by the in-game Help page:** Dissonance is accrued by equipping the Shard while destroying enemy Colossals in its required Antumbra or Penumbra Veil region, at or above the sector where the Shard drops. Merely leveling or owning the Shard is not enough. Region, progress, target effect and current region eligibility must be modeled separately from the Shard's color bonuses. A completed Dissonance can supply an additional bonus to a stat already affected by that Shard; the game can display the aggregate as `2x Shard: ...`. Keep the underlying effects separate and aggregate only for display.

### Corruption Shard XIV (observed screenshot)

- **Tier 14**, slot colors **Red, Green**, resonance **1.00e10/1.00e10**.
- **Red**: Global **Resistance Rate ×31.5**.
- **Green**: Global **Adaptation Speed ×625**.
- **Antumbra Dissonance 1000/1000 (complete)**: additional Global **Resistance Rate ×1.5**. Tooltip shows associated sectors `166B 167B 168`, whose exact unlocking semantics still need verifying.
- The current Global Resistance Rate breakdown shows **`2x Shard: Corruption Shard XIV ×47.25`**. This matches **×31.5 × ×1.5 = ×47.25**, confirming that the leading `2x` groups the red bonus with the Dissonance bonus for **Resistance Rate**. Green ×625 targets **Adaptation Speed**, not Resistance Rate.
- A previous Resistance Rate observation `Shard: Corruption Shard XIV ×31.5` is consistent with the *same* base color bonus without the extra active Dissonance contribution. Do not create a second canonical Shard based on the tooltip prefix.

### Mastery Shard XV (observed screenshot)

- **Tier 15**, slot colors **Orange, Blue**, resonance **1.00e11/1.00e11**.
- **Five specimen Mastery Gain bonus links** shown: Zephyrion **Red Link ×60**, Yttaldar **Orange ×60**, Xyloquant **Pink Link ×60**, Wraithtex **Blue ×60**, Verdanix **Green Link ×60**. These are individually targeted effects. A later loadout export places Mastery Shard XV in the unique **White slot**, which the player confirms supplies all color bonuses, explaining all five available link effects without requiring five ordinary links.
- **Penumbra Dissonance 811.29/2000 (incomplete)** contributes to the **Global Mastery Gain Multiplier and global specimen-specific Mastery Gain Multipliers** (player-confirmed). The tooltip explicitly shows **Global Mastery Gain ×3.2169**, corresponding to **`Shard: Mastery Shard XV ×3.22`** in the rounded current global breakdown. The player has since updated the five global specimen-specific Mastery Gain breakdowns to display the **current ×60 link bonuses**. These are supported by the Mastery Shard tooltip and the loadout's White-slot placement. **Do not equate the ×60 link effects with the separate Penumbra Dissonance value ×3.2169:** effects, activation and displayed aggregation remain distinct.
- Tooltip also says `Not in correct Region to gain Dissonance`, so the **current region is not eligible for Penumbra progress** at capture; do not assume the existing ×3.2169 effect is inactive while progress is paused. Tooltip lists sectors `170 171 172`; exact progression meaning to verify.
- Distinguish resonance (currently full), per-color/linked effects, Dissonance earned/current cap, **required region to gain more Dissonance**, and effects applied to global/specimen targets.

### Concrete reference-model requirements

For each Shard, keep a unique source identity and child effects:
1. **Shard reference:** identity, tier, allowed slot colors, resonance reference and sector availability.
2. **Color/link effect records:** color or link type, target stat (including one per specimen Mastery Gain stat), value/formula and applicability/activation; do not assume all link descriptions are currently equipped effects.
3. **Dissonance reference:** required Veil region, cap, level/progress formula, unlock and effect targets. **Corruption XIV requires Antumbra; Mastery XV requires Penumbra** for progress.
4. **Player Shard state:** resonance, equipped/configured state, current level, Dissonance progress and visibility/activation conditions. Current region determines whether **more progress can accrue**, not necessarily whether previously earned effects apply.
5. **Display aggregation:** group multiple active contributions by Shard for tooltips, but retain separate effects for calculations. Example: Corruption XIV Resistance Rate ×31.5 and Dissonance ×1.5 become `2x Shard: Corruption Shard XIV ×47.25`.

**Known formulas verified from observations:** Corruption Resistance combined multiplier ×31.5 × ×1.5 = ×47.25. No general Dissonance scaling formula has yet been verified; Mastery ×3.2169 is an observed current value, not an inferred curve.


## Board topology and Shard layout export (user evidence, 2026-12-06)

**Source:** User screenshot of the equipped/arranged board showing `Links Active: 6/6`, plus export from external community layout helper [V-Device Helper](https://usi-v-device.netlify.app/) starting `H4sIAAAAAAAACm2UzW7bMAyA...`.

**Decoded file structure:** base64 → gzip → little-endian 4-byte format version **4**, 4-byte JSON byte length **1253**, the UTF-8 JSON document, and 3 trailing zero bytes. This is a **layout helper export**, *not* a complete player save, and its top-level `is_equipped:false` must not be interpreted as authoritative in-game Shard activity. JSON has `save_name:"btnLoadout9"`, `display_name:"VDH_Export"`, `use_void:true`, `loadout_void` with color-slot assignments, links, and `Perma*` entries. The `Perma*` assignments identify other fixed Shards in the helper; their gameplay rules are not yet verified.

### Board slot assignments in this loadout

| Slot | JSON field | Shard code |
|---|---|---|
| Red | `ShardSlotRed` | `capital_resource_shard_15` |
| Orange | `ShardSlotOrange` | `versatile_shard_14` |
| Pink | `ShardSlotPink` | `titan_shard_15` |
| Blue | `ShardSlotBlue` | `synth_shard_14` |
| Green | `ShardSlotGreen` | `corruption_shard_14` |
| White | `ShardSlotWhite` | `mastery_shard_15` |

### Six active links out of six allowed

| Export key | Active? |
|---|---|
| `Red_BlueLink` | true |
| `Red_GreenLink` | true |
| `Red_OrangeLink` | true |
| `Orange_BlueLink` | true |
| `Orange_GreenLink` | true |
| `Orange_PinkLink` | true |
| `Red_PinkLink` | false |
| `Pink_BlueLink` | false |
| `Pink_GreenLink` | false |
| `Blue_GreenLink` | false |

The player confirms **at most six active links**; placing a Shard in a color node does **not** grant all its color-linked effects. An effect linked to a *different* node color requires that specific active connection (subject to other rules that remain to verify). The **White slot is unique** and grants *all bonuses of its equipped Shard* without needing that Shard's individual normal color connections. The six-link limit constrains normal board connections, not the White slot's bonus access.

### Synth Shard XIV: demonstration of link gating

Observed tooltip: **Tier 14**, slot **Red, Blue**, full resonance **1.00e10/1.00e10**, Red **Synth Speed ×1.60e4**, Pink Link **Fixture Creation Speed ×144**, Blue **Alien Synth Speed Multiplier ×1.3**, Antumbra Dissonance **1000/1000** granting **Synth Speed ×1.5**. The helper export places this Shard in **Blue**. `Red_BlueLink:true` permits its Red-linked Synth Speed effect; `Pink_BlueLink:false` means its Pink-linked Fixture Creation Speed effect **is not obtained in this loadout**, confirmed by the player. Its Blue Alien Synth Speed effect is native to its placement. Dissonance is **distinct** from colored-link activation: player confirms an equipped shard with positive Dissonance receives its Dissonance bonus regardless of links.

### Mastery Shard XV: the White-slot exception

The export places `mastery_shard_15` in **White**; player confirms White grants all Shard color/link bonuses. This supports the five currently updated global specimen-specific Mastery Gain ×60 effects (Zephyrion, Yttaldar, Xyloquant, Wraithtex, Verdanix) even though the ordinary board has only six links total. The independent **Penumbra Dissonance ×3.2169** contributes to global Mastery Gain and player-confirmed related specimen stats. Do not apply the same ×3.2169 blindly to each specimen's reported ×60 without confirming effect composition/formula.

### Architecture implications

- Shard reference owns identity, link-capable color bonuses, eligible slot colors, resonance and Dissonance definitions.
- Board layout owns slot-to-Shard placements and **ten distinct edge booleans**, with validation **active_count ≤6**. Five ordinary color slots and one special White slot.
- Effective Shard bonus requires checking Shard state, target link color, current placement, edge activation (or White-slot bypass), and any applicable other activation rules. **Dissonance progress region** and **Dissonance effect activation** remain separate concerns.
- Store player layout **once under the Shards workspace**; derive source-to-stat effects consumed by other calculators. Avoid hardcoding this particular arrangement, six links, or specific shard IDs as universal defaults.
- A helper tool may support planning and exporting layouts, but cannot substitute for the game save as source of record for the player's actual in-game current configuration. Formal game save key matching is still needed.


## Verified game save mapping: VoidDeviceArea (2026-12-06)

**Evidence:** Player-uploaded complete game export dated 2026-12-06, version `0.90.2.3`, compatibility `41`; gzip+base64 compressed, 8-byte header and newline-separated JSON records (3,258 rows). Keep the raw player save private; this documentation records only V-Device structure and selected values. The helper loadout export is **not** the actual current board.

### Primary live state: `save_name: "VoidDeviceArea"`

The game uses **`harmony_data`** for the *currently installed* Shards, **`link_data_load`** for active links, **`inventory_data`** for spare Shards, **`locked_data_load`** for locks, **`completed_dissonance`** and **`completed_dissonance_all_time`** for region-based completion, plus UI options. Each occupied `harmony_data.ShardSlot*` object has `name`, `resonance`, optional `antumbra_dissonance` / `penumbra_dissonance`, `protect`, and nested `stats.id`. **Distinguish absent Dissonance keys from numeric 0.**

| Live board slot | `harmony_data` name | Resonance | Relevant Dissonance |
|---|---|---:|---|
| `ShardSlotRed` | `capital_resource_shard_15` | 1e11 | Antumbra 0, Penumbra 0 |
| `ShardSlotOrange` | `mastery_shard_15` | 1e11 | Penumbra 811.294048246078 |
| `ShardSlotPink` | `titan_shard_15` | 1e11 | Antumbra 2000 |
| `ShardSlotBlue` | `synth_shard_14` | 1e10 | Antumbra 1000 |
| `ShardSlotGreen` | `corruption_shard_14` | 1e10 | Antumbra 1000 |
| `ShardSlotWhite` | `versatile_shard_14` | 1e10 | Antumbra 1000 |
| `ShardSlotPurple` | `null` | — | Locked and visibility-locked |

**Six active in-game links** from `VoidDeviceArea.link_data_load`: `Red_Blue:true`, `Red_Green:true`, `Red_Orange:true`, `Orange_Blue:true`, `Orange_Green:true`, `Orange_Pink:true`; the other four `Blue_Green`, `Pink_Blue`, `Pink_Green`, and `Red_Pink` are `false`. **The in-game field names omit `Link`** while saved/helper loadout keys include it (e.g. `Red_Blue` vs `Red_BlueLink`).

### IMPORTANT: live board differs from saved helper layout

The helper export/screenshot had **Mastery XV in White** and **Versatile XIV in Orange**, with the same six active links. **The actual game export has Mastery XV in Orange and Versatile XIV in White.** Use current `harmony_data` and `link_data_load` to derive active bonuses, not whichever helper screenshot or saved loadout was last inspected. The five specimen ×60 link bonuses shown on a Shard tooltip are **possible effects**, not proof they all apply in the current board. Whether a specimen bonus is active is determined by the actual color-link connectivity and White-slot rules.

The screenshot's Synth Shard XIV in Blue and missing `Pink_Blue` edge **does match** the game save, validating the absent Pink-linked Fixture Creation Speed contribution.

### Saved layouts are distinct from live Shard state

There are **12** `btnLoadout1`…`btnLoadout12` JSON records with `loadout_void` containing `ShardSlot*` Shard codes and `*Link` edge booleans. `btnLoadout6` has `is_equipped:true`, `display_name:"Sy,St,M,R"`, and the **same active edge topology**, but its saved tier selections include `mastery_shard_14`, `titan_shard_14`, `capital_resource_shard_14` while the live board contains tier XV replacements. Consequently **`is_equipped:true` marks the selected saved template, not an exact snapshot of every current live Shard tier**. The helper's exported layout also used `btnLoadout9` format; the actual in-game `btnLoadout9` record differs from the helper example. Do not match by button number alone.

### Region and Dissonance evidence

- `completed_dissonance.antumbra_dissonance` has **6 Shard codes**, including `synth_shard_14`, `corruption_shard_14` and `titan_shard_15`.
- `completed_dissonance.penumbra_dissonance` has **6 Shard codes**, including `specimen_shard_15` but **not** `mastery_shard_15`; consistent with Mastery XV's incomplete Penumbra Dissonance at 811.294/2000.
- Both completion collections also have corresponding `*_all_time` snapshots and an empty `umbra_dissonance` list in this save.
- `inventory_data` stores Shard objects, including active/available resources in slots, and should not be conflated with the current `harmony_data` equip state.

**Implementation rule:** Parse `VoidDeviceArea` as **live board + inventory + progress**, parse `btnLoadout*` separately as **optional templates**. The Supabase player-state design should preserve these distinctions and calculate currently effective sources from the live board only. Pending: decode and verify each color-link activation rule for Mastery XV against the updated five specimen stat breakdowns; verify if Purple slot becomes available under future unlocks. No application code or SQL changed.


## White-slot Dissonance gain bonus and saved loadout update semantics (2026-12-06)

**Player clarification:** The **White slot has two separate benefits**:
1. It enables **all color/link bonuses** of the Shard placed there, independent of ordinary edge selection.
2. It grants an **additional bonus to Dissonance gain for the Shard placed there**. This is a *rate/gain modifier* affecting progression, not an automatic increase to accumulated Dissonance and not an additional stat multiplier. **Magnitude and calculation are not yet measured.**

The player confirms **Mastery Shard XV and Versatile Shard XIV have the same relevant link requirements in the discussed arrangement**, so swapping them between Orange and White can be intentional when seeking faster Dissonance progress. The helper screenshot and actual game export reflect different moments/configurations, rather than an import error. A swap changes which Shard receives White's **Dissonance gain bonus**, even if the desired active stat effects remain available through equivalent links. No claim is made that their entire effect sets are identical.

**Loadout templates:** Saved V-Device loadouts **normally update only when the player manually saves the layout**. An optional **Auto Update** checkbox can update a template automatically, but the player reports never enabling it. This explains why a template labeled equipped can differ in tier/placement from the actual live board. The initial calculator scope is **live `VoidDeviceArea` only**. Treat importing, saving, switching, auto-updating or editing loadout templates as **deferred optional functionality**, not a prerequisite for the Shards calculator. The parser may recognize `btnLoadout*` later, but these records must not overwrite the current board when importing.


## In-game Void Device Help page: authoritative mechanics (screenshot provided 2026-12-06)

The player supplied a screenshot of the game's **Void Device Help**. This is direct game text evidence and supersedes earlier uncertainty about progression and Key Shards.

### Ordinary Void Shards and links

- Ordinary Void Shards drop from enemies. Shards are compatible with particular slots, and give bonuses depending on their **Resonance level and slot**.
- **Higher tiers are strictly better than lower-tier versions** (game's qualitative statement; no general scaling equation supplied).
- A Shard Link permits bonuses associated with both the **occupied slot** and the **slot connected by the link**. Some Shards have an additional **link-specific** bonus. Preserve slot-native, neighboring-color and edge-specific effects as distinct activation conditions.
- Link capacity/actual graph shape (six active of ten possible normal color links) is supported by the player's layout screen/export, **not specified numerically in this Help text**.

### Key Shards, charging and permanent slots

- **Key Shards are a distinct special Shard type**, dropped by enemies pulled by the **Veil Piercer core utility**. A Key Shard **cannot be slotted** into an ordinary Shard slot.
- Once its **Resonance is maxed**, a Key Shard can be **consumed to start charging**.
- **While a Key Shard is charging, all Shard effects and Shard drops are disabled.** This is a *global subsystem-wide suppression state*. Do not merely disable the charging Key Shard's effects.
- After charging fully, a **Prestige Reset** unlocks a **permanent new slot**. The resulting **Key slot** is exclusive to **one specific Shard** and activates **all that Shard's effects**.
- **Key slots are permanent.** Their uniqueness and permanence are separate from the ordinary White slot, which accepts any Shard.

### Dissonance gain: exact eligibility wording

- Some, not all, Shards can gain **Dissonance** in **Antumbra or Penumbra**, improving a particular Shard stat.
- Dissonance increases when the Shard is **equipped during the destruction of an enemy Colossal** in its associated Veil region.
- The player must additionally be **at or above the sector in which the Shard drops**.
- The **higher the current sector**, the faster Dissonance is gained.
- Tooltip describes whether the Shard is actively charging Dissonance and explains why not. Separate **eligibility for new gain**, **gain rate**, **accrued progress**, and **currently applied effect**.

**Do not model Dissonance as passive time growth or growth from merely leveling Resonance.** Progress is tied to eligible Colossal kills; underlying event-to-rate conversion and smooth distance scaling remain unverified. **Later live Mastery XV tooltip confirms White-slot gain ×2.0 and shows a per-second display rate; see below.**

### White slot: explicit Help text

- **No connections** to other slots.
- **Any ordinary Shard** can occupy it, activating **all its bonuses, including link-only bonuses**.
- A Shard with Dissonance **charges faster** when placed in White. **A subsequent tooltip screenshot measures the White multiplier as ×2.0 for Mastery XV** (details below).

### Architecture implications

**Titan calculator scope:** Model ordinary Shards and their tier/resonance, live slots/edges, White-slot effects, and regional Colossal-driven Dissonance. **Key Shard acquisition, consumption, charging, temporary global disablement, Prestige Reset, and permanent Key-slot unlocking are pre-Titan systems and therefore fixed/completed prerequisites for Titan-era users; do not implement their progression or charging-state simulator.** Keep the Help mechanics above as historical game reference. Permanent Key-slot effects, if relevant to current calculated stats, may be represented as **already unlocked static baseline contributions** rather than dynamic unlock steps. An unlocked Key slot is not the universal White slot.


### Titan-era scope clarification (2026-12-06)

Player confirms **all Key Shards are pre-Titan-era progression**. They are outside the intended Titan calculator's actionable progression. Do not require player controls for Key charging, Prestige Reset or Key-slot unlocks, and do not model the historical charging interval as a possible current state for a Titan-entry player. Preserve the Key mechanics in this document only to explain how the permanent Key slots were originally earned and why their effects can form part of a Titan-entry baseline. Ordinary Shard layouts, resonance as applicable, linked bonuses and Antumbra/Penumbra Dissonance remain in scope.


## Measured Mastery Shard XV Dissonance rate: Penumbra sector 170 (2026-12-07)

**Evidence:** User's in-game tooltip screenshot at sector **170 Penumbra**, Mastery Shard XV placed in the **White** slot, tier 15, full resonance 1.00e11/1.00e11. The tooltip explicitly reports:

| Tooltip or derived quantity | Value | Evidence |
|---|---:|---|
| Penumbra Dissonance | 813.17 / 2000 | Displayed |
| Dissonance Per Second | 0.03635 | Displayed |
| Estimated completion | 9:04:09 | Displayed in parentheses |
| White slot bonus | ×2.0 gain | Displayed |
| Higher-sector gain scaling | ×1.4 **per sector above 170** | Displayed |
| Scaling interpolation | Smoothly based on distance | Explicit tooltip statement |
| Mastery Gain Multiplier from Dissonance | ×3.2198 | Displayed |
| Sector distance | **140612.79** | Player-confirmed value at screenshot capture; not displayed in tooltip |
| Remaining Dissonance | ≈1186.83 | Derived from rounded display |
| Remaining seconds at displayed rate | ≈32,650 sec (9:04:10) | Derived: (2000 − 813.17)/0.03635, agrees with UI to rounding |

**Model constraints:** The explicit White-slot Dissonance gain multiplier is **×2.0 in this screenshot**. The per-sector rule is **×1.4 per sector above 170**, but *the game says scaling is continuous/smooth with distance*, so an integer-sector-only step function is incorrect. The screenshot establishes a **displayed per-second rate at one moment**, but not the exact underlying base gain rate, distance interpolation or relation between Colossal defeats and the rate. Do not assert a global ×2.0 rule for every possible Shard/slot version without validation, though the text suggests it as a White-slot mechanic. **Do not infer the Mastery stat multiplier formula from the single data point.**

**Earlier Help page vs rate display:** Help describes Dissonance eligibility via equipping the Shard while destroying enemy Colossals in the matching region at/above the Shard's drop sector. The later tooltip also shows a per-second charging rate/countdown. Preserve both observations; the timing/event implementation needs verification before simulating accrual (especially offline behavior). This does **not** override the eligibility requirements.


## Second Mastery XV comparison: sector distance and gain scaling (2026-12-07)

**Evidence:** User's newer 170 Penumbra screenshot, captured at distance **140905.27**, and corresponding game export (v0.90.2.3; 3,258 records). First screenshot was also sector 170 Penumbra, distance **140612.79**, with Mastery XV in White. The newer save is a **later** snapshot than its accompanying screenshot, not simultaneous.

| Quantity | Earlier screenshot | Newer screenshot |
|---|---:|---:|
| Region / sector / slot | Penumbra / 170 / White | Penumbra / 170 / White |
| Sector distance | 140612.79 | 140905.27 |
| Dissonance shown | 813.17 / 2000 | 831.29 / 2000 |
| Dissonance gain per second | 0.03635 | 0.03816 |
| Time remaining | 9:04:09 | 8:30:25 |
| Mastery gain effect | ×3.2198 | ×3.2469 |
| White gain factor | ×2.0 | ×2.0 |
| Tooltip higher-sector scaling | ×1.4 per sector above 170, smoothly based on distance | Same |

**Serialized verification:** In the new game's `BattleArea`, `distance = 140905.267634824`, `sector_start_distance = 140000.0`, `sector_end_distance = 142000.0`, `sector_number = 170`. In `VoidDeviceArea.harmony_data.ShardSlotWhite`, `name = "mastery_shard_15"` and `penumbra_dissonance = 833.582233550078`, a **later** progress reading than the screenshot's 831.29. Current board slot occupancy should be evaluated from this newer save, not assumed from older live saves.

### Sector-distance rate formula: promising, not verified

The distance increment is **292.48** within a **2000-distance-unit sector**. New displayed Dissonance rate ÷ old rate = **0.03816 / 0.03635 ≈ 1.0497937**, a **4.98% increase**. Candidate smooth interpolation from the tooltip's ×1.4/sector factor:

```text
rate(d2) ≈ rate(d1) × 1.4 ^ ((d2 - d1) / 2000)
```

It predicts a new rate **≈0.03818336/sec** compared with observed **0.03816/sec**, about **0.06% relative difference**. These values are from rounded tooltip rates and non-simultaneous screenshots; also a secondary rate factor may have changed. **Do not mark the exact formula as verified.** Preserve the 2000-sector span from the save; do not mistakenly infer a hard integer-sector step function.

### Mastery XV earned-effect formula: two-point numerical fit

The **displayed Mastery Gain factor** appears to follow a simple affine relationship to accumulated Dissonance:

```text
Mastery Dissonance Effect ≈ 2 + 0.0015 × penumbra_dissonance
```

- At Dissonance **813.17**: predicts **×3.219755**, displays **×3.2198**.
- At Dissonance **831.29**: predicts **×3.246935**, displays **×3.2469**.
- At historical Dissonance **811.29**: predicts **×3.216935**, displays **×3.2169**.

This is **strong empirical support** for the Mastery XV factor, but not a direct game formula extract. It would predict **×5.0** at Dissonance 2000 if the linear relation persists to cap. Validate with further samples/actual maximum before promoting to fully verified formula.

**Modeling reminder:** This factor is the tooltip's Mastery Gain Multiplier from Penumbra Dissonance, not the Shard's five separate ×60 specimen link bonuses. Do not apply ×(2 + 0.0015D) to each specimen-specific stat absent targeted evidence.


### Controlled-variable clarification (2026-12-06)

The player confirms **there are no other Dissonance-related bonuses** affecting these observations. With the same Mastery Shard XV, White slot, Penumbra region and sector 170, this removes the previously suggested explanation of a different bonus changing between captures. The rate rose from **0.03635/s** at distance **140612.79** to **0.03816/s** at **140905.27**. The candidate `1.4 ^ (distance_delta / 2000)` gives **0.03818336/s**, approximately **0.00002336/s** above the newer tooltip. Five-decimal rate display rounding alone has error no more than roughly **0.000005/s at each display** (or about **0.0000103/s after propagating the first rounded rate**), so it cannot fully explain this difference. Thus the pure exponential 2000-unit interpolation is **not an exact fit to the reported observations**. Sector distance is the relevant changing input, but the precise interpolation/base rate or measurement timing remains unresolved. Do not invent an unreported Dissonance modifier or implement the candidate as verified.


## Third controlled Mastery XV sample at sector 170 (2026-12-07)

**Evidence:** Player screenshot + full game export `Pasted text(20261207-033203).txt`, version `0.90.2.3` (3,258 parsed JSON records; raw private save not committed). Both show Mastery Shard XV in **White**, sector **170 Penumbra**. Direct save fields: `BattleArea.distance = 141061.321972325`, `sector_start_distance = 140000`, `sector_end_distance = 142000`; `VoidDeviceArea.harmony_data.ShardSlotWhite.name = "mastery_shard_15"`, `penumbra_dissonance = 1219.17502944606`.

| Observation | Screenshot 1 | Screenshot 2 | Screenshot 3 |
|---|---:|---:|---:|
| Distance | 140612.79 | 140905.27 | 141061.32 |
| Dissonance/sec | 0.03635 | 0.03816 | 0.03920 |
| Dissonance progress | 813.17 | 831.29 | 1219.18 |
| Mastery Gain factor | ×3.2198 | ×3.2469 | ×3.8288 |
| White slot | ×2.0 | ×2.0 | ×2.0 |
| Displayed ETA | 9:04:09 | 8:30:25 | 5:32:00 |

**Exponential smooth-sector candidate gains support from third sample:** anchored to sample 1, `rate(d) = 0.03635 * pow(1.4, (d - 140612.79) / 2000)` predicts **0.03818336** at sample 2 (vs displayed 0.03816) and **0.03919908** at sample 3 (vs displayed 0.03920). Sample 3 matches to tooltip precision and spanning distance 448.53 gives stronger evidence for exponential 1.4-per-2000-unit interpolation. **Do not claim exact verified formula** because sample 2 discrepancy (~0.00002336/sec) exceeds five-decimal rounding and the true baseline calculation is not directly obtained. User confirms no other Dissonance-related bonuses; do not invent one. The displayed per-second rate may update on a different cadence than the distance UI; this is a hypothesis, not verified.

**Mastery effect candidate corroborated again:** `2 + 0.0015*D` with saved progress `D=1219.17502944606` gives **×3.82876254416909**, which displays as **×3.8288**. Previous D=813.17 and 831.29 also match the UI to 4 decimals. Candidate completion at 2000: ×5. Still an inferred equation, not independently extracted game logic.

**ETA check:** `(2000 - 1219.18)/0.03920 ≈ 19918.88 seconds ≈ 5:31:59`, near the displayed **5:32:00** given rounded inputs. The snapshot is a good candidate for future automated regression tests; preserve source save values rather than overwriting with rounded UI values.


## Sector 173: newly acquired Versatile Shard XV, Resonance Gain snapshot (2026-12-07)

**Evidence:** Player's private save `Pasted text(20261207-174252).txt` (game version **0.90.2.3**, 3,257 parsed JSON objects plus timestamp envelope); raw save is **not** committed. Save timestamp 2026-12-07 **17:42:46.637 UTC**. Player reports reaching Sector 173 and obtaining Versatile Shard XV, specifically captured during **Resonance Gain** rather than after completion.

**Live save state:**

| Field | Exact saved value | Interpretation |
|---|---|---|
| `VeilController.current_layer` | `0` | Surface region in this save |
| `VeilController.highest_sector` | `[173,170,170,169]` | Surface highest 173; other-region highs separately tracked |
| `VoidDeviceArea.harmony_data.ShardSlotOrange.name` | `versatile_shard_15` | **Shard installed in Orange slot** |
| `ShardSlotOrange.resonance` | `1521617755.91059` | **1.52161775591059%** of wiki max 1e11 |
| `ShardSlotOrange.antumbra_dissonance` | `0.0` | No Antumbra Dissonance earned |
| `ShardSlotOrange.penumbra_dissonance` | `0.0` | No Penumbra Dissonance earned |
| `completed_shards` / `completed_shards_all_time` | `versatile_shard_15` **absent** | Not yet completed |
| `link_data_load` | `Orange_Blue=true`, `Orange_Green=true`, `Orange_Pink=true`, `Red_Orange=true` | Orange linked to Blue/Green/Pink, with Red-to-Orange on |

**Current Resonance tracking:** The shard's current Resonance is stored directly at `harmony_data.ShardSlotOrange.resonance`; the Orange slot is unlocked (`locked_data_load.ShardSlotOrange.locked=false`). Do not involve legacy Key-slot charging fields in interpretation of Versatile XV.

**Wiki:** [V-Device, Versatile Shard XV](https://spaceidle.game-vault.net/wiki/V-Device) states drop sectors **173, 174, 175**, cap **1e11 Resonance**, Antumbra Dissonance cap **2000** for **Adaptation Speed ×1.5–×3** and full-tier slot/link effect ranges: Fixture Creation Speed **×3–×4.5**; Compute Throughput **×2–×3**; Base 7 Production Multiplier **×1–×1.25**; Overdrive Charge Speed **×6–×18**; Discipline Mastery Gain Multiplier **×20–×40**. These are wiki effect *ranges*, **not** the current effective stat values at 1.52% Resonance, nor a verified interpolation equation.

**Important for Synth Speed calculator:** Versatile Shard XV has **no direct regular Synth Speed effect documented**. Its effect targets are other systems; do not seed it as a regular Synth Speed multiplier. The Shard may indirectly affect resources or other mechanics without changing the direct Synth Speed bonus. Any current effective factor requires an explicit resonance-link/slot evaluation, not simply applying wiki max values on acquisition.

**Next verification:** paired UI tooltip screenshots at this Resonance and after more accumulation, including the live per-color values and any activation state. Compare Orange link choices and Dissonance separately to establish interpolation/activation rules. Respect snapshot timing; do not claim effective current multipliers from wiki range alone. This is a **new unlocked shard reference**, not a change to player save baseline, and does not authorize modifying the player's Supabase save.


## Key-slot progression boundary and current shard modeling (player correction, 2026-12-07)

**Player-confirmed:** the **last Key-slot unlock was for Fighter Shard XII**. The permanent Key-slot *charging/unlocking workflow* is a **completed earlier progression mechanic**, and is **not relevant** to the acquisition, Resonance Gain, Dissonance, or equipped state of Versatile Shard XV (sector 173). The [wiki V-Device Key Shards table](https://spaceidle.game-vault.net/wiki/V-Device) ends with **Key Shard - Fighter**, dropped in sector **149**. Distinguish the **Key Shard - Fighter** unlock item from the **Fighter Shard XII** that uses the unlocked permanent slot; they are not the same shard.

**Architecture consequence:** for current/post-Key shards, evaluate **`VoidDeviceArea.harmony_data.ShardSlot*.name`**, **`resonance`**, **`antumbra_dissonance`**, **`penumbra_dissonance`**, slot/link state and completed-shard lists. The historical save fields `charging_perma_slot` and `charging_progress` can be retained for backwards-compatible import/history, but must **not** gate, determine, or otherwise intrude on post-Key standard shard Resonance evaluation. Do not create future Key-slot tasks or require a Key charge to complete Versatile XV; it is simply a normal, slotted late-game shard. The older section immediately above mentioning legacy Key-slot charging is superseded by this clarification.


## Versatile Shard XV: second Resonance snapshot (2026-12-07)

Decoded private export `Pasted text(20261207-234332).txt`, v0.90.2.3, 3,258 JSON records (raw save not committed). Same `harmony_data.ShardSlotOrange.name=versatile_shard_15`; exact `resonance=64747196655.0031` versus prior `1521617755.91059`, or 64.7471966550031% versus 1.52161775591059% of 1e11. Increase 63225578899.09251, approximately 42.55155 times prior value. Both Dissonance fields remain zero; absent from both completed shard lists. Orange_Blue, Orange_Green, Orange_Pink, Red_Orange remain true. This confirms progress under the same Orange link configuration, not the effective bonus interpolation: no corresponding live per-color effect tooltip was supplied. Keep formula verification open. No player state or application code changed.


## Versatile Shard XV: observed Resonance effect interpolation (2026-12-07)

Player tooltip screenshot `image(20261207-234545).webp` displays Resonance 6.5240e10 / 1e11, approximate time to max 3:10:36, Antumbra Dissonance 0/2000, wrong region for Dissonance, Adaptation Speed x1.5. This screenshot is later than the preceding save, so use its own displayed Resonance rather than the save's 64.75%.

Let R = resonance / 1e11 (bounded 0–1 for interpolation). Candidate shared equation: min + (max - min) * R. At displayed R=0.6524:

| Colour | Stat | Minimum | Maximum | Calculated | Tooltip |
|---|---|---:|---:|---:|---:|
| Red | Fixture Creation Speed | 3 | 4.5 | 3.9786 | 3.9786 |
| Orange | Compute Throughput | 2 | 3 | 2.6524 | 2.6524 |
| Pink | Base 7 Production Multiplier | 1 | 1.25 | 1.1631 | 1.1631 |
| Blue | Overdrive Charge Speed | 6 | 18 | 13.8288 | 13.8288 |
| Green | Discipline Mastery Gain Multiplier | 20 | 40 | 33.048 | 33.048 |

All five match at displayed precision, giving strong empirical evidence for linear interpolation of the listed effect magnitudes. One nonzero Resonance tooltip does not independently establish the full curve; obtain another tooltip at a different Resonance or cap. Slot/link activation is a separate condition, not proven by this numerical fit. Dissonance Adaptation Speed x1.5 at zero supports the minimum; candidate interpolation 1.5 + 1.5 * D/2000 remains unverified until nonzero Dissonance is measured. ETA implies approximately 1823519 Resonance/sec if constant, not a verified rate formula. No direct Synth Speed effect. No SQL, player state, React or TypeScript changes.


### Versatile XV Dissonance verification constraint (2026-12-07)

Player reports Surface 173 is current end of content and Versatile XV requires Antumbra 173 to earn its Antumbra Dissonance. Reaching that sector in the shifted region may be impractical in the current update; it is not established to be impossible. Defer nonzero Dissonance tooltip validation until accessible progression or a future content update. This is not a blocker for Resonance or other V-Device implementation. Retain the observed zero-Dissonance minimum x1.5, documented cap 2000 and wiki maximum x3; linear Dissonance scaling remains an unverified candidate, not a verified runtime formula.


### Synth Shard XII–XV reference (2026-12-08)

Source: [V-Device wiki, Synth Shard](https://spaceidle.game-vault.net/wiki/V-Device#Synth_Shard), retrieved 2026-12-08. Include all four tiers as selectable Titan-era board state; XII originates before Titan, XV listed at sector 175 (beyond currently reported content limit 173). Numeric bounds are wiki reference values, not all independently tested.

| Tier | Drop sectors | Resonance cap | Antumbra Dissonance cap | Red Synth Speed min/max | Pink Fixture Creation Speed min/max | Blue Alien Synth Speed Multiplier min/max | Independent Dissonance Synth Speed min/max |
|---|---|---:|---:|---|---|---|---|
| XII | 144A, 144B, 145 | 1e8 | none | 2000 / 4000 | 24 / 48 | 1 / 1.1 | none |
| XIII | 156A, 157A, 158 | 1e9 | none | 4000 / 8000 | 48 / 96 | 1.1 / 1.2 | none |
| XIV | 166A, 167A, 168 | 1e10 | 1000 | 8000 / 16000 | 96 / 144 | 1.2 / 1.3 | 1 / 1.5 |
| XV | 175 | 1e11 | 2000 | 16000 / 32000 | 144 / 250 | 1.3 / 1.5 | 1.5 / 2.5 |

Color assignments use previously observed XIV tooltip; same colors across other tiers are inferred from consistent effect types, not directly verified by wiki text extraction. Candidate interpolation for each effect = min + (max-min)*clamp(progress/cap,0,1), supported by prior Versatile XV resonance and Mastery XV Dissonance observations but not independently verified at intermediate Synth Shard progress. Apply Red only when native slot or appropriate active direct link grants it (White grants all effects); Pink and Blue independently gated. Dissonance is a separate multiplier, not another shard or a color-link bonus. When Red and Dissonance are both applicable at cap, Synth Speed is 4000, 8000, 24000, 80000 for XII–XV respectively. XIV observed x24000 matches. Player confirms Dissonance activation requires an equipped shard and positive progress, independent of links; zero progress or unequipped yields no contribution (multiplicative identity 1). No SQL or application changes.


### Dissonance activation rule (2026-12-08)

Player confirms a shard's Dissonance bonus is active if and only if the shard is equipped and has gained some Dissonance for the relevant effect. No color link is required. For multiplicative Dissonance effects use 1 when unequipped or relevant Dissonance is zero; otherwise evaluate the effect formula at the relevant Dissonance progress. A minimum value displayed in a tooltip at zero progress (e.g. Versatile XV x1.5) is a reference bound, not evidence of an applied bonus. The candidate linear interpolation between minimum and maximum remains subject to per-shard validation. This clarification supersedes earlier unresolved activation statements; do not infer that colored effects share this gate.


### Specimen Shard XIV zero-Dissonance reference (2026-12-12 local)
Screenshot 050953 shows Specimen Shard XIV in Pink, full resonance1e10, Penumbra Dissonance0/1000, tooltip global Specimen Gain x1. Fully resonant colored effects each x402: Red Zephyrion, Orange Link Yttaldar, Pink Xyloquant, Blue Link Wraithtex, Green Verdanix. Dissonance rate .01679/s, ETA16:32:32, white slot x2, x1.4 per sector above161 with smooth distance scaling; listed sectors161/162/163. Zero-point evidence only; intermediate slope and cap effect not established by this screenshot. Do not infer activation of every colored effect from tooltip listing. No SQL/application changes.


### Specimen Shard XIV intermediate Dissonance evidence (2026-12-12 local)
Screenshot 051017 shows fully resonant Specimen XIV in White, Penumbra Dissonance0.43573/1000, global Specimen Gain x1.00022. Candidate linear effect 1+0.0005D predicts1.000217865, matching display rounding and earlier zero baseline. Predicted cap x1.5 remains unobserved; one small nonzero point does not uniquely establish the entire curve. White acquisition rate .03389/s, ETA8:11:32, compared with prior Pink .01679/s. Ratio approximately2.0185 consistent with white x2 and possible distance progression; exact distance change not captured. No SQL/application changes.


### Titan Shard XIV intermediate Dissonance reference (2026-12-12 local)
Screenshot 052438 shows Titan XIV equipped in Pink, resonance1e10/1e10, Orange Titan Damage and Max Shields each x4, Pink Array Capacity+1. Antumbra Dissonance4.37/1000 gives Damage and Max Shields each x1.00219, consistent with 1+0.0005D (prediction1.002185 using rounded progress). Earlier fully developed grouped Titan XIV Damage/Shields x6 is consistent with Orange x4 times capped Dissonance x1.5 when Orange effect active. Rate .01695/s, ETA16:19:12, white slot x2, x1.4 per sector above162 with smooth distance scaling, listed drop sectors162/163/164. Separate equipped-positive-dissonance gate and color/link activation apply. Exact acquisition interpolation remains unresolved. No SQL/application changes.


### Titan and Mastery XIV Dissonance observations in sector 164 (2026-12-12 local)
Screenshots 053212/053230, player confirms sector164. Titan XIV fully resonant, Antumbra D12.47/1000, Damage/Shields x1.00624 consistent with 1+0.0005D; rate .03359/s, ETA8:09:55, scaling reference sector162. Mastery XIV fully resonant1e10, native Orange/Blue, Red Link Zephyrion, Orange Yttaldar, Pink Link Xyloquant, Blue Wraithtex, Green Link Verdanix mastery each x29. Penumbra D3.39/1000, global Mastery x1.00339 matches candidate1+0.001D, predicted cap x2 not directly observed here. Rate .04799/s, ETA5:46:06, white x2, sector growth x1.4 above163, drop sectors163/164/165. Ratio .04799/.03359=1.42870 approximately2/1.4; Titan pictured Pink, Mastery White. Different shard/region/slot states and exact distances not isolated, so do not infer common acquisition baseline or exact interpolation from this ratio. No SQL/application changes.


### Capital Research XIV starting-sector acquisition observation (2026-12-12 local)
Screenshot 053315: fully resonant Capital Research XIV in White, Antumbra D0/1000, specimen research x1, rate .03428/s, ETA8:06:11, white x2, sector scaling x1.4 above164 smoothly by distance. Drop sectors164/165/166A/166B. Fully resonant Orange Link Zephyrion/Yttaldar/Xyloquant specimen research each474, Pink global specimen research33.3, Blue Applied/Fundamental Research each5069, Green Wraithtex/Verdanix specimen research each474. Earlier Mastery XIV White rate .04799/s with reference sector163; ratio .04799/.03428=1.39994, consistent with one sector factor1.4 assuming comparable distance and sector164 as previously reported. White-normalized rate .01714/s at screenshot distance, not proven sector-start base. Exact distance and region not independently captured; acquisition interpolation remains unresolved. Previously observed Capital Research effect1+.001D unchanged. No SQL/application changes.


### Sector 164 distance reference (2026-12-12 local)
Screenshot 053349 confirms sector164, Umbra, distance128306.46, shortly after Capital Research XIV White acquisition screenshot 053315 (.03428/s). Assuming sector boundaries128000/130000 (not independently verified here), fractional progress .15323 and candidate exponential interpolation imply normal-slot sector-start rate 0.016278696215951682/s. Captures not simultaneous; do not treat inferred rate as exact base constant. Umbra is confirmed for distance screenshot; earlier shard screenshots not independently region-verified. No SQL/application changes.


### Decoded sector 164 distance and Dissonance checkpoint
Save export Pasted text(20261213-053418).txt decoded 3258 records/304 unique top-level keys, embedded timestamp1797140054.718. sector_number164, sector_start_distance128000, sector_end_distance130000, distance128306.45980625, confirming previously assumed boundaries; fractional progress .153229903125. Active harmony_data: Orange versatile_shard_14 antumbra88.4440626032491, Pink titan_shard_14 antumbra16.1412788768003, White capital_research_shard_14 antumbra2.50168798000008. Inventory slot3 mastery_shard_14 penumbra5.12597285200008, slot4 specimen_shard_14 penumbra15.7665343440003. All five resonance1e10. Earlier White rate .03428/s at approximately this distance implies normal-slot base .0162787/s under exponential interpolation or .0161501/s under linear interpolation. Rate and distance captures not simultaneous; neither interpolation nor base constant verified. No SQL/application changes.


### Paired save acquisition test (053418 → 053731)
Both exports decoded directly: 3258 records, 304 unique keys. Timestamp delta 191.572 s; time_this_run and total_time delta 191 s. Sector 164 distance 128306.45980625 → 128743.17198125, fractional progress .153229903125 → .371585990625. Orange Versatile XIV D88.4440626032491 →103.108372117627; Pink Titan XIV D16.1412788768003 →23.6230694453606; White Capital Research XIV D2.50168798000008 →10.1361681520003. Wall-clock average rates respectively .07654724861845, .03905471868288, .03985175375804. Ratios exactly 1.96 and 2/1.96 within floating precision, consistent with shard starting sectors 160,162,164 and White ×2. Inventory Mastery XIV D5.12597285200008 and Specimen XIV D15.7665343440003 unchanged. Relative scaling supported; exact fractional interpolation, base rate and simulation time integration still unverified. Do not treat interval averages as instantaneous rates.


### Shard swap acquisition test (053731 → 054231)
Directly decoded both private saves (3258 records, 304 unique keys in latest). Sector164 distance128743.17198125→129263.82580625, progress .371585990625→.631912903125; game time +300s, timestamp +299.663s. Versatile XIV Orange→White D103.108372117627→141.897586715423; Titan XIV remains Pink D23.6230694453606→34.8222340496808; Capital Research XIV White→inventory slot3 D10.1361681520003→12.7973044760004; Mastery XIV inventory slot3→Orange D5.12597285200008→11.2625807140002; Specimen XIV inventory slot4 unchanged15.7665343440003. Progress preserved across slot changes. Let T=11.1991646043202 (Titan interval gain); normal-slot sector164-reference exposure B=T/1.96=5.71385949200010. Research's White-normalized fraction of B is deltaResearch/(2B)=.232866797628286; Mastery's fraction deltaMastery/(1.4B)=.767133202371719; Versatile's extra White exposure fraction deltaVersatile/(1.4^4*B)-1=.767133202371722. Complementary fractions match to floating precision, consistent with a single configuration swap and common acquisition scaling across Antumbra/Penumbra in Umbra. Fractions are weighted acquisition exposure, not measured duration or exact swap timing. Titan's game-time mean rate fell from .03917167836942565/s in prior interval to .03733054868106734/s despite increased endpoint distance; endpoint-only measurements do not establish actual distance trajectory or rate integration, so no exact base rate/interpolation claim. No SQL/application changes.


### No-pushback clarification and third acquisition interval (054231 → 054518)
Player explicitly confirms no combat pushbacks between saves, ruling out previous proposed explanation for the declining interval average. Directly decoded new private export (3258 records, 304 unique keys), embedded timestamp1797140710.101, time_this_run9758→9922 (+164s), wall +164.148s. Sector164 distance129263.82580625→129752.57163125; colossal_mastery_kill_distance129263→129752. Same endpoint equipped slots: White Versatile XIV D141.897586715423→170.598970102284, Pink Titan XIV D34.8222340496808→42.1440155259209, Orange Mastery XIV D11.2625807140002→16.4924246256003. Gain ratios Versatile/Titan=3.92 and Titan/Mastery=1.4 to floating precision; Titan average .04464500900146401/s, after .03917167836942565 and .03733054868106734/s in previous intervals. With monotonic distance and continuous acquisition, any nondecreasing distance-only rate would require nondecreasing successive interval averages. The earlier decrease therefore cannot be explained by linear vs exponential interpolation alone. At least one assumption about effective accrual time, rate inputs or integration is incomplete; no cause verified. Under constant movement and candidate exponential interpolation, inferred normal-slot starting-sector base rates .01829251, .01608236, .01766849/s respectively, not consistent; constant movement is not established. Next test: fixed position and unchanged shard loadout with tooltip rate, two timed exports and matching Dissonance progress; do not treat tooltip and interval average as equivalent until verified. No SQL/application changes.


### Fixed-distance paired export test (054752 → second pasted export)
Both private files directly decoded, 3258 records/304 unique keys each. BattleArea sector164, distance129752.57163125 exactly identical, boundaries128000/130000, current_layer3 Umbra, best Colossal kill distance129752. Timestamp1797140867.076→1797140927.493 (+60.417s), time_this_run10079→10140 and total_time +61s. Equipped names/slots and link_data_load unchanged at endpoints. White Versatile XIV antumbra194.453866024742→206.274362366797 (delta11.820496342055); Pink Titan XIV antumbra48.229448159201→51.2448808995211 (delta3.0154327403201); Orange Mastery XIV penumbra20.8391622208003→22.9930427496004 (delta2.1538805288001). Inventory Research12.7973044760004 and Specimen15.7665343440003 unchanged. Game-second rates .193778628558278, .049433323611805, .035309516865575 respectively; ratio3.92 and1.4. Reopened prior 054518 save directly: same distance and Titan Pink D42.1440155259209, time9922, timestamp1797140710.101. 054518→054752 mean Titan .0387607174094274/game second (157s), versus .0494333236118049/game second (61s), +27.53%; identical endpoint distances and prior no-pushback confirmation. If stationary throughout, distance-only rate with continuous accrual cannot explain both intervals. Wall-clock rates .0387668905 and .0499103355 likewise differ. No contemporaneous tooltip rate supplied in latest pair, so cannot determine whether displayed rate matches accrual or whether simulation/UI clock/other gate explains variance. Treat absolute model as unresolved, do not fit a correction factor. Relative shard-reference and slot multipliers remain supported. No SQL/app changes.


### Pushback uncertainty correction
Player clarifies that unnoticed combat pushbacks between exports are possible. This supersedes the earlier categorical no-pushback confirmation. Identical saved endpoint distances do not establish stationary movement throughout an interval. Consequently, the differing acquisition averages do not falsify the distance-only model without a controlled distance trajectory. Pushbacks are a possible explanation, not a verified cause. Relative shard and White slot ratios remain supported; absolute rate and interpolation remain unresolved. Prefer simultaneous live tooltip rates and exact position observations, or a genuinely stationary controlled test.


### Live distance/rate interpolation test (055522 and 055555, 2026-12-12 local)
Both screenshots directly show Umbra sector164, distance129752.57 (fraction .876285 with verified boundaries128000–130000). Player confirms at least20s between tooltips; same endpoint distance, not proof of stationary trajectory. Titan XIV in Pink: D66.88, Damage/Shields1.03344, rate .04285/s, reference162, ETA6:02:56. Versatile XIV in White: D279.66, Adaptation1.13983, rate .16797/s, reference160, ETA1:11:28. Both effect readings match 1+.0005D. Rate ratio3.91995332555 matches 2*1.4^2 within display rounding. Compare earlier Research XIV White .03428/s at approximately distance128306.46 (reference164, fraction .15323). Normalized sector-start R0 under exponential interpolation R=R0*W*1.4^(S-S0+f): Research .01627869621595, Titan .01627964570807, Versatile .01627945187045; under linear fractional interpolation R=R0*W*1.4^(S-S0)*(1+.4f): .01615012644965, .01618809201383, .01618790 approximately. Earlier Research rate predicts Titan .04284750082171 exponential (rounds .04285), .04274950486916 linear (rounds .04275). Strong support for exponential distance interpolation, provisional inferred base .01628/s for sampled XIV shards; earlier Research tooltip/distance not simultaneous and no direct source constant. Do not extrapolate below reference sector or other tiers without evidence. Prior save-interval mean .0494333/s at same endpoints exceeds current tooltip .04285/s; pushbacks alone cannot explain that if distance never exceeded current endpoint and other inputs/time equal. Actual trajectory and effective accrual time remain unresolved. No SQL/application changes.


### Near-end sector 164 live acquisition test (055940/060016/060048, 2026-12-13 UTC)
All three supplied screenshots show Umbra sector164 distance129984.01, fractional progress .992005 given verified boundaries128000/130000. Titan XIV Pink D79.3/1000, Damage/Shields1.03965, rate .04385/s, ETA5:49:56; Mastery XIV Orange D43.93/1000, Mastery1.04393, rate .0316/s, ETA8:24:12; Versatile XIV White D321.2/1000, Adaptation1.1606, rate .17344/s, ETA1:05:13. Effects match existing linear coefficients .0005/.001/.0005. Prior candidate R=.01628*W*1.4^(S-S0+f) predicts .04455230868/.03182307763/.17464505004 respectively; observed residuals about -1.58%/-0.70%/-0.69%. Implied reference-start R0 .01602336716/.01616587830/.01616766807; not consistent with earlier .01628 beyond display rounding. Mastery/Versatile relative ratio .17344/.0316=5.48860759 matches expected 2*1.4^3=5.488 within display rounding, but Versatile/Titan=3.95530217 vs expected3.92 and Titan/Mastery=1.38765823 vs expected1.4. Screenshots non-simultaneous; same displayed distance does not establish same internal rate sample or uninterrupted movement. Titan's rate change from .04285 at129752.57 to .04385 at129984.01 ratio1.02333722 vs exponential prediction1.03970453 and linear fractional prediction1.03427436. Neither prior interpolation model reproduces both readings using constant base; retain exponential as candidate only, not validated absolute formula. Possible tooltip update timing, hidden distance input or other factors unverified. Prior exact paired-save relative multipliers remain supported. No SQL/application changes.


### Near-boundary test condition correction
Player explicitly clarifies that they stopped just before the sector 164 boss and were not fighting the boss during the 055940/060016/060048 captures. Supersedes prior assistant inference of boss combat. The displayed distance is identical in all three captures; boss combat is not an explanation for these discrepancies. If position was constant throughout and all rate inputs unchanged, differing normalized Titan versus Mastery/Versatile rates suggest another input or sampling issue. Cause and exact absolute formula remain unverified. No SQL/application changes.


### Repeated stationary near-boundary tooltip test (060305/060324/060340, 2026-12-13 UTC)
Player supplied repeat captures following clarification they stopped before sector164 boss. All display Umbra164 distance129984.01, same equipped positions as preceding captures. Titan Pink D89.14/1000, Damage/Shields1.04457, rate .04424/s, ETA5:43:07; Versatile White D354.81/1000, Adaptation1.1774, rate .17344/s, ETA1:02:00; Mastery Orange D50.94/1000, Mastery1.05094, rate .0316/s, ETA8:20:30. Effects remain consistent with existing coefficients and rounding. Titan displayed rate rose from .04385 to .04424 (+.8894%) at identical displayed distance, while other two displayed rates unchanged. New ratios Titan/Mastery=1.4, Versatile/Titan=3.920433996, Versatile/Mastery=5.488607595, all consistent with expected 1.4,3.92,5.488 within display rounding. This resolves relative inconsistency in repeat sample, not its cause; tooltip timing/other internal inputs remain hypotheses, not established. Normalizing to sector164 reference and ordinary slot gives Titan .04424/1.96=.02257142857, Mastery .0316/1.4=.02257142857, Versatile .17344/(2*1.4^4)=.02257392753 approximately. Exponential model inferred R0 now ~.016166–.016168, lower than earlier ~.01628; exact absolute distance formula remains unresolved. No SQL/application changes.


### Pre-boss sector 164 baseline (060514 export)
Player labels save pre boss. Directly decoded 3258 records/304 unique keys; timestamp1797141909.392, time_this_run11121, current_layer3, sector_number164, distance129984.0090875, start128000/end130000, colossal_mastery_kill_distance129984, navigating_to_distance=-1. Sector164 absent from sectors_cleared_this_run in all four region lists; battle_done=true does not establish sector boss cleared. White versatile_shard_14 Antumbra D378.1303340319; Pink titan_shard_14 Antumbra D95.0856899977615; Orange mastery_shard_14 Penumbra D54.3079063912007. Compared with directly reopened previous export timestamp1797140927.493/time10140/distance129752.57163125: elapsed981 game seconds/981.899 wall seconds; gains171.85597166510303/43.840809098240406/31.314863641600304 respectively, ratios3.92 and1.4 to floating precision. Titan interval mean .044689917531335784/game second, slightly higher than last tooltip .04424 despite lower starting distance; continuous distance history and accrual clock not verified. Pre-boss checkpoint for next sector transition; absolute acquisition formula remains unresolved. No SQL/application changes.


### Sector 165 transition and Resource XIV observation (060622 export; 060644–060734 screenshots, 2026-12-13 UTC)
Directly decoded both 060514 and 060622 exports (new 3258 records/304 unique keys). New timestamp1797141977.841, time_this_run11190, current_layer3, sector165, distance130136.64898125, start130000/end132000, colossal_mastery_kill_distance130000; sector164 now in all four current-run clear lists. Elapsed69 game seconds/68.449 wall seconds. Same Titan Pink D96.7337363977615 (gain1.6480464), Mastery Orange D55.4850823912007 (gain1.177176), Versatile White D384.5906759199 (gain6.460341888). Relative gains 1.4 and3.92 to floating precision; interval mean Titan .02388473043/game sec is lower than endpoint tooltips .04424/.04555; no verified reason, cannot infer boss suspension or effective accrual time solely from endpoints. Save still has capital_resource_shard_13 in Red; Resource XIV equipped later in screenshots, not in this export.
All four subsequent tooltips show Umbra165 distance130136.65 (f=.068325). Titan Pink D98.04, damage/shields1.04902, rate .04555, ETA5:30:01; Versatile White D389.7, adaptation1.19485, rate .17855, ETA0:56:58; Mastery Orange D57.35, mastery1.05735, rate .03258, ETA8:02:12. Resource XIV Red, full resonance1e10, eligible Red/Orange/Blue; Red Veil Fragment Gain x4, Orange Antum Fragment Gain x4, Blue Penum Fragment Gain x4, Green Link Capital Resource Gain x4; Penumbra D .47698/1000, Veil Fragment Gain x1.00024 consistent with 1+.0005D (candidate cap1.5, not observed), rate .01662, ETA16:42:09, White x2, sector factor1.4 above165 smoothly by distance; drops165,166A,167A,166B,167B (tooltip order). Normalize ordinary slot and reference sector165: Titan .0165998542274, Versatile .0165992964241, Mastery .0166224489796, Resource .01662. Titan/Versatile pair and Mastery/Resource pair agree within rounding, pairs differ ~.13%; non-simultaneous observations. Candidate exponential model inferred R0 .01622259/.01622204/.01624467/.01624227, respectively; prior .01628 constant not exact. Titan rate growth ratio1.0296112 versus exponential distance-only prediction1.0260121 from last stationary reading; absolute rate remains provisional. No SQL/application changes.


### Sector 165 repeated stationary tooltip observations (061103/061119/061134/061150, 2026-12-13 UTC)
All four screenshots display Umbra165 distance130136.65, identical to preceding tooltip series, f=.068325. Same pictured slots: Titan Pink D109.26, Damage/Shields1.05463, rate .04561/s, ETA5:25:28; Versatile White D438.77, Adaptation1.21938, rate .1788/s, ETA0:52:18; Mastery Orange D65.36, Mastery1.06536, rate .03258/s, ETA7:58:07; Resource Red D5.02, Veil Fragment Gain1.00251, rate .01662/s, ETA16:37:36. All effect observations consistent with respective linear coefficients .0005/.0005/.001/.0005, allowing rounding of D. Resource predicted cap1.5 still not directly measured. Relative to previous same displayed distance observations Titan rate .04555→.04561 (+.1317%), Versatile .17855→.1788 (+.1400%); Mastery and Resource unchanged. Normalized ordinary-slot reference165 rates .01662172011661808/.01662253822811924/.016622448979591836/.01662 respectively, maximum spread ~.01527%, consistent with tooltip rounding. Ratios Versatile/Titan3.92019294, Titan/Mastery1.39993861, Mastery/Resource1.96028881. Candidate exponential R0 inferred .01624395461/.01624475412/.01624466690/.01624227358. These agree within displayed rounding but differ from prior distance checkpoints; absolute base and distance interpolation still provisional. Repeat convergence supports common relative acquisition scaling; delayed tooltip updates or other internal rate inputs remain hypotheses only. No new save attached to this screenshot series; no exact elapsed-time integration inferred. No SQL/application changes.


### Sector 165 additional distance checkpoint (063308/063326/063345/063403, 2026-12-13 UTC)
All four supplied screenshots show Umbra165 distance130452.10, fraction .22605 using previously decoded boundaries130000–132000. Titan XIV Pink D169.91/1000, Damage/Shields1.08495, rate .04845/s, ETA4:45:32; Versatile XIV White D678.44, Adaptation1.33922, rate .18993/s, ETA0:28:13; Mastery XIV Orange D109.03, Mastery1.10903, rate .03461/s, ETA7:09:03; Resource XIV Red D27.48, Veil Fragment Gain1.01374, rate .01766/s, ETA15:17:56. Effects consistent with prior coefficients allowing rounded D. Ordinary-slot reference165 normalized rates .01765670554/.01765726334/.01765816327/.01766 respectively (spread ~.019%, consistent with tooltip rounding). Versatile/Titan3.920123839, Titan/Mastery1.399884426, Mastery/Resource1.959796149. Relative scaling corroborated. Resource compared with prior same-slot .01662/s at130136.65 (f=.068325): observed rate ratio 1.0625752105896509; exponential fractional interpolation predicts ratio 1.0545035458511993 and rate 0.017525848932046933; linear fractional interpolation predicts ratio 1.0614116204140829 and rate 0.017640661131282057. Linear residual -0.1095%, exponential residual -0.7596%. Linear implied reference-start constants 0.016177859110509767 and 0.016195594358137232, closer than exponential implied .01624227 and .01636660. This pair favors linear over exponential, but neither reproduces both displayed rates within rounding alone. Prior same-distance tooltip fluctuations and unknown internal sampling prevent definitive formula. Retain both candidates, do not hardcode an exact base. No SQL/application changes.


### Player observation: Titan kill may trigger Dissonance updates (2026-12-12 local)
Player reports that after moving to a new distance, the displayed total does not update until a Titan is killed. This is a leading explanation for the previously observed mismatches between displayed distance and acquisition readings. Distinguish three hypotheses: (1) Dissonance is awarded on kills rather than continuously, (2) the acquisition rate is refreshed on kills using a sampled distance, (3) only the displayed total/rate refreshes on kills. These may coexist; the observation does not yet distinguish them. Earlier decoded post-boss save at ship distance130136.64898125 had colossal_mastery_kill_distance130000, establishing that this saved distance can differ from ship position, but its relationship to Dissonance is unverified. Next controlled test: unchanged shard/slot configuration, stop at a new distance, capture Dissonance amount and rate before and immediately after a normal Titan kill, ideally with corresponding save exports; repeat for another kill without moving. Compare actual D increments, tooltip rate and kill-distance field. Until verified, do not fit distance interpolation to stale or unsynchronized tooltip samples or assume kill-driven accrual is confirmed. Relative shard/slot multipliers and Dissonance effect coefficients unaffected. No SQL/application changes.


### Resource XIV single-shard move and delayed rate update test (063911/063950/064014/064044/064119, 2026-12-13 UTC)
Five screenshots show Resource XIV fully resonant in Red in Umbra165, same pictured loadout. Sequential (distance, Penumbra D, displayed rate/s, Veil Fragment multiplier): (130452.10,33.04,.01766,1.01652), (130756.24,33.54,.01766,1.01677), (130756.24,34.23,.0183,1.01711), (130756.24,34.93,.01863,1.01747), (130756.24,35.63,.01863,1.01781). All effect multipliers consistent with .0005 coefficient given D rounding. First reading after +304.14 distance retains prior rate; two subsequent increases at identical displayed distance, followed by stable rate. Supports delayed/event-dependent acquisition-rate refresh rather than instantaneous ship-position calculation. Player's prior observation suggests Titan kill trigger; exact kill count/timing not independently captured, so no proof of kill-triggered accrual vs rate sampling or display refresh. Visible game clocks for last four readings 3:39:42,3:40:09,3:40:39,3:41:15: interval D gains .69,.70,.70 over27,30,36s; apparent repeated ~.70 increments suggest possible discrete awards but screenshots alone do not resolve actual timing or number of kills. Using settled old/new readings and previously verified sector boundaries130000–132000, f .22605→.37812, observed rate increase 5.492638731596844%; linear prediction 0.01864514561361677/s (residual 0.08129690615550356%), exponential prediction 0.018587132276205332/s (residual -0.23010050346037314%). Neither exact; do not declare a final interpolation or base constant. Distinguish live ship distance and sampled effective distance, and keep observed rate separate from estimated actual accumulation. No SQL/application changes.


### Titan spawn-distance versus kill-distance hypothesis
Player proposes that advancing does not replace the currently spawned Titan. Killing that Titan at the new position may combine its original spawn-dependent properties with current kill distance; subsequent Titans spawn at the new position. This could explain Resource XIV's 063911–064119 two-stage displayed rate refresh .01766→.01830→.01863 at new stationary displayed distance130756.24 after moving from130452.10. Proposed sequence: existing Titan survives movement, original Titan killed at new position, replacement Titan spawned and killed at new position. This is a player-proposed interpretation, not a confirmed attribution of individual captures or proof of a two-distance formula; rolling rate estimation, kill cadence, and delayed display updates remain alternatives. For subsequent distance samples, prefer a single Resource XIV tooltip after at least two observed Titan kills at the new stationary position. If testing trigger mechanics, record spawn/kill sequence and compare actual D increments separately from displayed per-second estimates. The exact acquisition formula and relationship to colossal_mastery_kill_distance remain open. Relative shard scaling and effect formulas unchanged. No SQL/application changes.


### Combat configuration change: new stationary baseline (071301 export, 2026-12-13 UTC)
Player reports changing configuration to increase weapons/shields, without moving. Directly decoded export: 3258 records, 304 unique keys, version0.90.2.4 compat41, timestamp1797145976.776 (07:12:56.776 UTC), time_this_run15180. Umbra current_layer3, sector165, distance130756.24454375, boundaries130000–132000, colossal_mastery_kill_distance130756, traveling=false, auto_forward=false. White Versatile XIV Antumbra D1000 (listed in completed_dissonance.antumbra_dissonance), Pink Titan XIV Antumbra D294.68710815914, Orange Mastery XIV Penumbra D231.924120957763, Red Resource XIV (capital_resource_shard_14) Penumbra D71.6656610560007; all four resonance1e10. Blue Synth XIII and Green Corruption XIII unchanged by name from prior screenshots. Active modules: TitanDamageAmplifier T2L7, TitanShieldAmplifier T2L7, ComputeThroughputter T2L5, OverdriveBooster T2L2, PartsRefiner T2L2, SynthSpeeder T1L10. New baseline separates changed combat configuration from earlier distance tests. No contemporaneous acquisition-rate tooltip supplied; previous Resource rate .01863/s at same displayed distance is a comparison reference, not assumed current. Future same-position observations can test combat strength/kill cadence effects. Versatile capped, exclude from gain ratio tests. No SQL/application changes.


### Second single-shard movement test after combat changes (071522–071745, 2026-12-13 UTC)
Five screenshots show Resource XIV Red, full resonance, Umbra165. Sequential (run clock, displayed distance, D, rate/s, Veil Fragment multiplier): (4:15:15,130756.24,74.18,.01863,1.03709), (4:16:11,131038.12,75.19,.01863,1.0376), (4:16:37,131038.12,75.73,.01897,1.03787), (4:17:07,131038.12,76.25,.01953,1.03813), (4:17:37,131038.12,76.77,.01953,1.03838). First screenshot at old position repeats previous settled rate despite player-reported weapon/shield configuration change. Compared with documented 071301 baseline D71.6656610560007/time15180, first screenshot time15315: mean (74.18-71.6656610560007)/135=.0186247329185/s, agrees with .01863 within .0283%, consistent with rounding. No independent effect of combat strength on settled rate demonstrated; not a general proof of kill-frequency independence. New movement +281.88 distance repeats two-stage .01863→.01897→.01953 at fixed displayed endpoint. Colossal tooltip damage2.66e17 at old position, Armored damage3.88e17 at new position; enemy type differs, so cannot attribute damage difference solely to distance. Kill counts/times and exact sampling mechanism not verified. D gains across successive screenshots 1.01/.54/.52/.52 over56/26/30/30 game seconds; final two .0173333/s means below displayed rate, so continuous accrual not proven. Settled Resource Red checkpoints (distance, rate): (130136.65,.01662),(130452.10,.01766),(130756.24,.01863),(131038.12,.01953). For f=(distance-130000)/2000, implied linear base R/(1+.4f) respectively .01617785911,.01619559436,.01618243854,.01617225229; exponential R/1.4^f respectively .01624227358,.01636659956,.01640434605,.01640034655. Linear bases exhibit smaller overall spread, though last pair alone predicts .01954230115 linear vs .01953476271 exponential, observed .01953. Last two successive distance slopes .00000318932071 and .00000319284802/s per distance unit, nearly identical at tooltip precision. Linear fractional model with provisional R0~.01618 remains useful estimate, not exact verified constant; alternative models and effective sampled distance remain open. No SQL/application changes.


### Resource XIV sector 165 fifth distance checkpoint (075748 screenshot, 2026-12-13 UTC)
Screenshot shows Umbra165 distance131341.64, run4:57:40, Resource XIV in Red at full resonance, Penumbra D125.05/1000, Veil Fragment Gain1.06253, displayed rate .0205/s, ETA11:51:12. Effect matches 1+.0005D within rounding. Fraction .67082 using prior verified sector boundaries130000–132000. Previous settled Resource observations (distance,rate): (130136.65,.01662),(130452.10,.01766),(130756.24,.01863),(131038.12,.01953); new (131341.64,.02050). Latest interval slope3.19583553e-6/s/distance unit, prior two3.18932071e-6 and3.19284802e-6 (spread~.204%). Five-point ordinary least squares linear fit R=.0161932795+3.21460571e-6*(distance-130000), descriptive only, not exact game formula. From preceding point, fractional linear factor (1+.4f_new)/(1+.4f_old) predicts .0205117204, exponential 1.4^(f_new-f_old) predicts .0205531615; observed .02050, linear closer. Implied reference-start constant under linear model .01616301 (prior .01617225), still not exact constant at rounded precision. No explicit kill count or confirmation of settled rate for this screenshot; treat as likely settled checkpoint pending clarification. No new save or continuous distance trajectory, no precise accrual inference. Absolute base, internal distance input, and event/update mechanics remain provisional. No SQL/application changes.


### Cross-shard corroboration of fifth sector 165 checkpoint (075833/075852 screenshots, 2026-12-13 UTC)
Both screenshots show Umbra165 distance131341.64, matching 075748 Resource XIV Red checkpoint (D125.05, rate .0205/s). Titan XIV Pink, resonance1e10, Antumbra D442.84/1000, Damage/Shields x1.22142, rate .05626/s, ETA2:45:02, reference162. Mastery XIV Orange, resonance1e10, Penumbra D338.89/1000, Mastery x1.33889, rate .04019/s, ETA4:34:10, reference163. Both effects match established coefficients .0005 and .001 respectively. Normalizing to ordinary slot and reference165: Titan .05626/1.4^3=.02050291545, Mastery .04019/1.4^2=.02050510204, Resource .0205; spread ~.0249%, compatible with rounding of displayed rates. Relative scaling corroborated and strengthens confidence in treating fifth checkpoint as settled; exact kill sequence and underlying rate not directly verified. Same position, not a new independent distance point for regression. No SQL/application changes.


### Capital Research and Specimen XIV cross-shard checkpoint with distance decrease (081123/081141 screenshots, 2026-12-13 UTC)
Capital Research XIV fully resonant1e10 in Pink, Umbra165 distance131341.64, Antumbra D37.83/1000, Specimen Research x1.03783, rate .0287/s, ETA9:18:39, reference164. Specimen XIV fully resonant1e10 in White, Umbra165 distance131285.14, Penumbra D92.31/1000, Specimen Gain x1.04615, rate .15753/s, ETA1:36:01, reference161. Effects corroborate 1+.001D and 1+.0005D respectively allowing D rounding. Ordinary-slot reference165 normalized Research .0287/1.4=.0205, Specimen .15753/(2*1.4^4)=.02050317576, agree with preceding Resource .0205, Titan .02050291545, Mastery .02050510204 within displayed precision. Specimen screenshot shows distance56.50 lower than Research and preceding checkpoint; do not treat as same-position or independent settled distance sample. Using local linear slope3.19583553e-6 and prior normalized .0205, predicted Specimen White rate at lower displayed distance .15611828524 vs observed .15753; prior distance predicts .1575056. This supports possible retained/sampled effective distance rather than instantaneous displayed distance, but cause of position decrease, kill sequence and whether rate has settled remain unknown. Do not infer highest-distance retention rule from this alone. No SQL/application changes.


### Downward Dissonance rate refresh after probable pushback (081308/081328 screenshots, 2026-12-13 UTC)
Player clarifies preceding Specimen screenshot was taken without waiting for a Colossal kill, and suspects pushback after swapping out Titan Shard for Capital Research Shard. Cause of pushback not independently verified. Both corrected screenshots show Umbra165 distance131285.14. Research XIV Pink Antumbra D39.29/1000, effect1.03929, rate .02843/s, ETA9:23:08; Specimen XIV White Penumbra D108.38/1000, effect1.05419, rate .15604/s, ETA1:35:13. Previous respective rates .02870/.15753 decline .94077%/.94585%. Normalized reference165 rates .02843/1.4=.020307142857 and .15604/(2*1.4^4)=.020309246147, spread .01036%, within rounding. Previous Specimen normalized .02050317576 at same lower displayed distance was stale according to player's clarification; new readings support downward refresh following Colossal kills and argue against permanently retaining highest reached distance. Exact spawn/kill distance input and internal update mechanism still unverified. Local linear prediction from previous settled Specimen-normalized reference at131341.64 using slope3.19583553e-6 yields .02032261105 (White Specimen .15614268524), slightly above new observed .02030924615; small residual remains beyond some tooltip rounding, so exact base/interpolation still provisional. Use corrected readings as one lower-distance checkpoint, not two independent distance points. No SQL/application changes.


### Main-save Titan XV Dissonance checkpoint (183758 screenshot, 2026-12-13 UTC)
Umbra169 distance139678.30, run2d20:11:15, Titan XV equipped Pink, resonance1e11/1e11. Orange slot effects Titan Damage x9 and Max Shields x9; Pink Array Capacity +1. Antumbra D1312.55/2000, displayed rate .0216/s, ETA8:50:21, reference sector169, white slot x2 and x1.4 per sector above169 smoothly by distance; listed drops169/170/171. Damage and Max Shields Dissonance effects both x2.1563. Wiki V-Device (https://spaceidle.game-vault.net/wiki/V-Device, checked 2026-12-13) gives XV effect range1.5–2.5 and cap2000. Candidate linear effect 1.5+.0005D yields2.156275, matching display; same slope as XIV with higher intercept and cap. Keep established identity1 when inactive (unequipped or zero D); this screenshot does not test the activation discontinuity or cap directly. One positive XV sample corroborates wiki endpoints and linear interpolation. ETA (2000-1312.55)/.0216=31826.39s, close to shown31821s given rounded rate. New acquisition observation at reference169, separate from sector165 test run; settled status and exact effective distance not confirmed. No SQL/application changes.


#### Main-save Titan XV second positive Dissonance checkpoint (223045 screenshot, 2026-12-13 UTC)
Umbra169 distance139870.55, run3d00:03:02. Titan XV in Pink, fully resonant1e11; Orange damage/shields x9 each, Pink Array Capacity +1. Antumbra D1615.13/2000, both Damage/Shields x2.3076, rate .02225/s, ETA4:48:17, white slot x2, x1.4 per sector above169 smoothly by distance, drops169/170/171. Candidate 1.5+.0005D yields2.307565, rounds2.3076; previous positive sample D1312.55 x2.1563 independently corroborates same slope/intercept. Keep identity1 when inactive (zero D or unequipped) per established rules; cap x2.5 predicted and corroborated by documented XV range, not directly captured for Titan XV here. Remaining384.87/.02225=17297.53s, matches displayed ETA within rounding. Previous main-save screenshot distance139678.30, rate .0216/s; new distance +192.25, rate +.00065/s (~3.01%); descriptive comparison only, not isolated settled-rate evidence or exact acquisition interpolation. No new save, SQL or application changes.


#### Titan XV first U170 checkpoint (020042/020137 screenshot, 2026-12-14 UTC)
Umbra170 distance140131.09, run3d03:32:40, Titan XV Pink full resonance1e11, Antumbra D1898.67/2000, Damage/Shields each x2.4493, displayed rate .02325/s, ETA1:12:37. Candidate positive effect1.5+.0005D=2.449335, rounds to displayed value; third positive checkpoint. Remaining101.33/.02325=4358.28s consistent with ETA within rounding; predicted cap x2.5 would improve each stat ~2.07% relative to current contribution. Compared with prior U169 distance139870.55/rate.02225, rate +4.4944% across boundary. Assuming U169 bounds138000–140000 and verified U170 bounds140000–142000, fractional progress at three XV checkpoints .83915/.935275/.065545. Reference169 normal-slot inferred base under candidate piecewise linear R=R0*1.4^(S-169)*(1+.4f) is .01617178024/.01619229902/.01618286062; exponential candidate R=R0*1.4^(S-169+f) gives .01628659924/.01624277083/.01624489690. Linear bases more consistent across all three, and close to earlier XIV Resource linear estimates; latest pair alone favors exponential (linear predicts .02326356, exponential .02324696 vs observed .02325). Neither absolute curve established; effective sampled distance/settled status not verified, as prior Colossal kill refresh tests demonstrate. Do not infer full distance trajectory or actual gain from endpoints. No SQL/application changes.


#### Main-save Mastery XV U170 first positive checkpoint (020452 screenshot, 2026-12-14 UTC)
Umbra170 distance140131.09, run3d03:36:56, Mastery XV Orange, fully resonant1e11. Possible effects Zephyrion Red Link, Yttaldar Orange, Xyloquant Pink Link, Wraithtex Blue, Verdanix Green Link each x60; tooltip lists possible effects, not all active. Penumbra D4.02/2000, Mastery Gain x2.006, rate .01662/s, ETA1d09:21:14; white x2, per-sector x1.4 above170, drops170/171/172. Existing candidate positive effect 2+.0015D=2.00603 matches rounding; projected cap x5 remains unobserved in this capture. Compare earlier same-distance Titan XV Pink rate .02325/s, reference169: ratio 1.398916968 vs expected1.4; residual ~0.0774%, beyond five-decimal rounding alone, non-simultaneous captures and settled effective distance unknown. Mastery inferred reference170 normal-slot linear base 0.0161953893, exponential 0.0162574736; earlier Titan normalized linear base .01618286062, consistent to ~0.08% but not exact. No new save, SQL or application changes.


#### Titan XV completed Dissonance (031526 screenshot, 2026-12-14 UTC)
Direct tooltip evidence: Titan XV equipped Pink, resonance 1e11/1e11, Antumbra Dissonance 2000/2000, Titan Damage and Titan Max Shields each x2.5. Rate/ETA no longer displayed at cap. Confirms predicted cap and fourth positive checkpoint of M=1.5+0.0005D (previous D1312.55/1615.13/1898.67 gave x2.1563/x2.3076/x2.4493). Use neutral x1 when unequipped or D=0 under previously confirmed activation rule; positive D clamp to cap2000. Orange full resonance x9 each and Pink array capacity +1 remain separate slot effects; projected combined Orange x22.5 each, not directly measured in this screenshot. Wiki V-Device Titan XV table corroborates cap, range, resonance and drop sectors169–171. No sector/distance or exact completion instant visible; no new acquisition rate evidence. No SQL/application changes.


#### Mastery XV White-slot U170 checkpoint (031912 screenshot, 2026-12-14 UTC)
Direct tooltip: Umbra170 distance141572.65, run3d04:51:05, Mastery XV White full resonance1e11, Penumbra D114.72/2000, global Mastery Gain x2.1721, rate .04256/s, ETA12:18:17; links active5/6. Candidate positive effect 2+.0015D=2.17208 matches rounding, second directly captured positive point on main save; cap x5 still projected for this shard. Compare earlier Orange same shard distance140131.09 D4.02 rate.01662. Overall rate ratio2.560770156, divide White x2 to obtain .02128/s normal-equivalent and relative distance rate ratio1.280385078. For U170 bounds140000–142000, fractional progress .065545 and .786325. Linear interpolation candidate R=R0*W*1.4^(S-Sref)*(1+.4f) yields inferred bases .01619538928 and .01618829544 (relative difference -0.0438%); exponential candidate gives .01625747360 and .01633305769 (+0.4649%). This pair favors linear interpolation, consistent with earlier Titan XV evidence, but not exact proof: tooltip refresh following Colossal kills, effective distance and rounding remain relevant. Remaining1885.28/.04256=44296.99s matches ETA within display precision. White placement trades compatible color/link resonance effects for faster dissonance; global positive dissonance effect remains visible. No controlled same-distance slot swap or new save, SQL/application changes.
