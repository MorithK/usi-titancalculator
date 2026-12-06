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
