# Core and Titan Components

**Status:** Core purchase and import functions implemented; authenticated and guest import/purchase workflows manually tested. Cross-system effective-stat modelling remains to be done.

## Confirmed implementation principles

- Titan component slots and purchase progression are imported from the saved game.
- **Unlocked** is not the same as **equipped**.
- **Historical highest sector** is not evidence that a component is available after reintegration.
- The calculation engine should expose effective Titan damage and shield effects from actually installed components and all active external modifiers.

## Titan slot and import contract

The calculator models seven physical Titan slots: three Weapons (1–3), one Array (4), one Shield (5), and two interchangeable Utilities (6–7). The first five must have valid components in a supported Titan-phase save. Either or both utility slots may be unequipped.

**Observed evidence:** The [Titan-entry baseline](../reference-saves/titan-entry.md) contains five equipped components (three Titan Lasers, Titan Array and Titan Shield). The [Sector 151–155 checkpoints](../reference-saves/sectors-151-155.md) document five equipped components at Surface 151–154 and six at Surface 155 and the supplied shifted-region checkpoints. These observations establish that a newly reached Titan phase must not be treated as a seven-component loadout.

### Representation across layers

| Layer | Equipped utility | Empty utility |
|---|---|---|
| Decoded game equipment | A component in the equipped loadout | No corresponding equipped component in the observed loadout |
| Titan extractor/import payload | A record with slot number, component ID and purchased level | No component record for that utility slot |
| Supabase player state | `player_titan_components.core_upgrade_id` is a valid component ID | A row with `core_upgrade_id = NULL`, or no row after an authoritative snapshot import |
| Editable Titan panel | Selected utility component | **Empty**, with level 0 |
| Guest workspace | Included in the equipped-component array | Absent from the equipped-component array |

**Import rule:** An omitted utility component in a complete, validated Titan snapshot represents an **unequipped** slot. Do not invent a default utility, copy the prior database selection, or interpret the absence as an extractor failure. A zero purchased level is **not** evidence of unequipped status: equipment selection and upgrade progression are distinct game facts.

The extractor validates all five mandatory slots, component/slot compatibility, integer levels, distinct utility choices and the five-to-seven equipped-component count. Both authenticated and guest imports consume the same extracted representation.

For authenticated imports, the Supabase `import_player_snapshot` function treats incoming Titan equipment as an authoritative snapshot. It replaces the prior player Titan rows, so a utility absent from the new import cannot remain equipped merely because it was saved previously. The import preview must include changes to emptied slots rather than showing only incoming components.

For interactive edits in the authenticated Titan panel, the database reference table `titan_slot_reference` defines slot labels, supported types and defaults. Optional utility defaults are `NULL`. An explicitly saved `NULL` must be preserved, not replaced via a fallback default. Applying purchases first persists the current layout; the purchase RPC then validates component IDs and levels and deducts resources.

**Transaction boundary:** An interactive layout save followed by the purchase RPC is presently two database operations, not an atomic transaction. If purchasing fails, the layout may still have been saved. The authoritative game-snapshot import itself is transactional.

### Verification and outstanding tests

**Reported successful manual tests (28 November 2026):**

- Authenticated and guest imports both complete successfully with the updated extractor.
- Both imported modes can preview and apply available component purchases.
- Authenticated Titan panel can save an empty utility and preserve it after refresh.
- Utilities can be equipped interchangeably without allowing duplicates.
- Changing layout and applying purchases persists the current configuration without a separate manual Save action.

**Not yet established by these tests:** Exhaustive regression coverage across every reference checkpoint, and the failure/rollback behaviour of an interactive purchase after the layout has saved. Maintain those as separate tests; do not describe the two-step interactive purchase as atomic.

## Current and future boundaries

The Core calculator currently handles affordability and resources. Full battle-stat composition is a separate effort; never silently replace purchased item state with a speculative computed loadout.

## Reference

- [Wiki: Core](https://spaceidle.game-vault.net/wiki/Core)
- [Titan-entry baseline](../reference-saves/titan-entry.md)
- [Sector 151–155 checkpoints](../reference-saves/sectors-151-155.md)
- [Titan Array capacity snapshot](../bonuses/Titan%20Array/titan-array-capacity.md)

**Reviewed:** 2026-11-28.

## Buy modes, Core planning and saved presets (31 December 2026)

Five controlled saves (game version 0.91.0.4, compatibility 41) with unchanged
component levels confirm these values on `CoreController.buy_amount`:

| Value | Buy mode | Behavior |
| --- | --- | --- |
| 1 | 1x | One level |
| 10 | 10x | Ten additional levels |
| 100 | 100x | One hundred additional levels |
| -2 | Smart | A complete purchase to the next milestone; 1x after the final milestone |
| -1 | Max | Every affordable level; display the next single level if none are affordable |

The other controllers use the same ordinary values: `Crew`,
`ReactorController`, `ComputeController` and `BasesController`. Smart is Core-only.
The controlled saves also confirm 1.5 per-level cost scaling for Titan Shield,
Splicing Lab and Compute Enhancer. Example at Splicing Lab level 80:

| Buy | Target | Displayed cost |
| --- | --- | --- |
| 1x | 81 | 2.45e16 |
| 10x | 90 | 2.77e18 |
| 100x | 180 | 1.99e34 |
| Smart | 100 | 1.63e20 |
| Max | 93 | 9.47e18 |

### Calculator contract

- Equipped view remains the default. Planning mode includes every utility
  definition, explicitly separates installed and uninstalled utilities, and
  calculates an uninstalled utility from level zero. A hypothetical replacement
  can include the outgoing utility's cumulative refund for the same resource;
  otherwise the estimate uses unspent balances only. These individual estimates
  are alternatives, not simultaneous purchases.
- Leave the real level and independently affordable-level count unchanged.
  Next Level and Next Milestone display the target after virtually buying
  complete affordable batches and subtracting their cumulative cost.
  Fixed 10x/100x milestones reached inside a batch display the actual purchase
  level needed to cross the milestone. Actual manual previews buy one selected
  batch per item (or all available single levels in Max), with shared balances
  allocated cheapest-first. No automatic background purchases are simulated.
- Inactive resources continue to accrue zero. A dimmed affordability estimate
  uses the last known positive rate; if none is known, show a dash rather than
  an invented duration.
- Equipment removals reset the removed levels and refund the cumulative
  purchase cost to the resource pool. Newly installed components start at zero.
  Settle resource production before applying the refund. Apply multi-slot
  changes atomically in memory; confirm all slot types, unlocks and distinct
  utilities first. The game reportedly runs Core Auto Upgrade on a roughly
  five-second tick, but the exact cadence/reset behavior is not yet measured.
- The combat presets are nested under the record named
  `ActiveTitanElementList`, with `loadout_names.btnLoadout1` through
  `btnLoadout6` and matching `loadouts` entries. Each `cores` map groups
  entries by game component ID; `order` is zero-based slot position.
  Combat presets preserve both equipped utilities.
- Main presets are separate records named `btnLoadoutN`, with
  `display_name`, `use_core`, and `loadout_core`. Only complete Titan
  configurations with Core enabled are offered; empty/disabled or pre-Titan
  configurations are not treated as instructions to unequip the ship.
- The calculator imports saved milestone selections, targeting/settings and
  Titan Array element lists as preset metadata. It applies equipment and
  records the selected preset identity for planning, but does not yet recompute
  effective battle/array stats from these choices or apply non-Core systems
  from main loadouts. Preset selection and Buy overrides are calculator-session
  settings; saving Core persists the existing equipment/levels/resource fields.
  On cloud load, recover imported settings from the matching archived game save
  when one can be identified unambiguously, or re-import the game save.

Existing purchase safety limits apply: at most 1,000 virtual/preview levels per
item; refunds above 10,000 levels require a more efficient cumulative-cost
implementation rather than an unbounded calculation.
