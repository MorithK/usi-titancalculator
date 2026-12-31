# Titan Synth and Fixture planning — first implementation

## Scope
- Regular Titan Synth tiers 18–20 and Titan Fixtures Row 4; not Alien Synth or module queue simulation.
- Guest save imports parse recipes, saved inventory, explicit infinite flags, current XP/threshold, effective craft costs, output bonus, slot state and Fixture progress. Authenticated workspaces recover them from the same matched original archive as Core presets. No new database tables, write permissions or migration.
- If a cloud archive cannot uniquely be matched to the imported checkpoint, re-import an explicit save rather than guessing its inventory.
- Synth Speed and Fixture Creation Speed are separate manually entered in-game totals. They survive navigation in the current workspace and reset on a new import/account change. They are not a full dynamic stat resolver and do not automatically change with Core/crew/other simulations.

## Crafting assumptions
The planner consumes shared finite stock once, treats explicit infinite supply as non-consuming, uses base output 1 plus saved output bonus, and batches craft work at mastery boundaries. XP per craft = 1 for the documented regular recipes. The current saved recipe cost and next-level threshold are used exactly. The future XP curve (30 × 1.5^floor(level/5), rounded) and time/ingredient/output steps follow collected T18/T19 tooltip evidence and T20 save cross-checks. Only profiles matching the imported XP and output are extrapolated; new/unknown profiles stop at an unverified boundary. T20 later families and unlock paths need more observations. Combination and T18/T19 Super infinity transitions are included; T20 Super and Ultra transitions are not assumed.

The result is an optimistic workload estimate: direct work plus ingredient work divided by the same selected slot capacity and input speed. It is not an exact Smarter Crafting event schedule. Locked recipes are not auto-unlocked, and in-flight crafts/reserved inputs, cancellation, dynamic speed and module queue changes are not simulated. Progress and availability in the actual game remain authoritative. The planner never writes or consumes live game inventory.

## Fixtures
Row 4 cap50 and per-level effects use documented player-confirmed factors. C(L)=7e38*2^L, summed geometrically to the requested level, less saved current-level progress (active controller or stored progress, not their sum). Time assumes one Fixture at a time and progress units per second equal to the entered Fixture Creation Speed; the conversion requires a live tooltip comparison. No material costs. 

## Evidence
- [Synth](../Game%20Docs/systems/Synth/synth.md)
- [Titan Modules and recipe observations](../Game%20Docs/systems/Synth/titan-modules.md)
- [Fixtures](../Game%20Docs/systems/Synth/fixtures.md)
- Regression tests cover extracted save fields, material inventory sharing, explicit infinity, mastery transitions, locks, missing/circular dependency handling, and Fixture cost/progress.
