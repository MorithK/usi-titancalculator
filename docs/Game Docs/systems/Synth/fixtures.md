# Fixtures — Synth Subsystem

**Status:** Titan Row 4 effect catalog and level caps player-confirmed; shared creation cost curve and all seven save keys established; effective creation timing requires validation.

Fixtures are a **time-cost** upgrade system associated with Synth, but **not powered by regular Synth Speed**. Their timing uses the separate **Fixture Creation Speed** statistic. Fixture upgrades contribute multipliers to Titan damage/shields, Synth Speed, Reactor Speed, Strata Speed, Specimen Gain, Crew Adaptions and other targets depending on tier/progression.

## Source mechanics

According to the [wiki Synth / Fixtures section](https://spaceidle.game-vault.net/wiki/Fixtures):

- Fixtures unlock from **sector 76** in the general progression description.
- Early fixtures take **two hours at level zero**; the time cost **doubles for each level**.
- First-row fixtures cap at **level 35**. Later rows have different baseline times and caps.
- Fixtures are **not** accelerated by normal Synth Speed, and do **not** reset on ordinary prestige.
- This wiki description includes earlier progression and should **not** be taken as a complete Titan-era fixture catalog.

The player's current breakdown lists four Synth Speed Fixtures and other tiered fixture bonuses; obtain the correct base time/cap/effect for **each actual fixture** before calculating purchase durations.

## Independent modifiers

[Fixture Creation Speed snapshot](../bonuses/Synth/fixture-creation-speed.md):

- Base 1; recorded flat additions from `Recipes: Recipe Fixture Speed`.
- Multiplicative sources include Titan Synth, Synth upgrades, Titan Utilities, Powercells, Research, Warp, Residium, Crew Mastery, Splicing, Reinforcement, Fleet and Veil.
- Missing from the snapshot: `Module: Fixture Fixer` and `Spliced Materials Engineer: Fixture Discipline`.

This is a list of **observed contributions**, not all formulas or active conditions.

## Intended calculator

Inputs: fixture identity/tier, imported levels, remaining progress, current effective Fixture Creation Speed and source effects.

Outputs: time to next fixture level, time to max a fixture, resource/time implications and emitted modifiers.

**Do not subtract material inventory:** the relevant upgrade cost here is **time**, not a craftable ingredient.

## Related

- [Synth system](synth.md)
- [Alien Synth](alien-synth.md)
- [Synth Speed bonus](../bonuses/Synth/synth-speed.md)
- [Fixture Creation Speed](../bonuses/Synth/fixture-creation-speed.md)

**Last reviewed:** 2026-11-26.


## Titan-entry Synth completion terminology (2026-12-06)

**Player-confirmed Titan Task List prerequisite:** Complete regular Synth materials **through Tier 17 (T17)** to Infinite, **all Tier 1 (T1) Alien Synth materials**, and **Fixtures Rows 1–3**. Regular Synth materials are organized in **tiers**; Fixtures are organized in **rows**. Do not say “Fixtures through T17”, and do not imply Tier 2 Alien Synth is a prerequisite.

**Wiki cross-check:** [Synth](https://spaceidle.game-vault.net/wiki/Synth) separates regular recipes from Alien Synth recipes and identifies Fixture Rows 1–3 separately from Row 4. The wiki says Fixture Row 4 unlocks at sector 150 upon completing the second task list, consistent with Rows 1–3 being the relevant pre-Titan set. The exact Task List requirements above were supplied by the player, not independently transcribed from a Task List page.


## Titan Fixtures — Row 4 (2026-12-08)

Player confirms seven Titan Fixtures, all levels 0–50, with exponential multiplier `factor^level` and neutral factor 1 at level 0. Row 4 Synth Speed is independently verified against save `FixtureTitanSynthSpeed1.amount_purchased=33` and displayed ×410.19 (1.2^33). All seven save keys are now identified from recovery exports.

| Fixture | Target stat | Per-level factor | Maximum level | Maximum effect |
|---|---|---:|---:|---:|
| Titan Damage | Titan Damage | 1.2 | 50 | 9100.438150002134 |
| Titan Defense | Titan Max Shields | 1.2 | 50 | 9100.438150002134 |
| Synth Speed | Synth Speed | 1.2 | 50 | 9100.438150002134 |
| Overdrive Speed | Overdrive Charge Speed | 1.2 | 50 | 9100.438150002134 |
| Strata Expertise | Strata Expertise Gain | 1.05 | 50 | 11.4673997857537 |
| Specimen Gain | Specimen Gain Bonus | 1.2 | 50 | 9100.438150002134 |
| Adaptation Speed | Adaptation Speed | 1.3 | 50 | 497929.22297912795 |

All seven are Titan-era variable progression effects. Distinguish these output multipliers from Fixture Creation Speed, which controls time to create/upgrade fixtures. Do not assume Row 4 time costs from legacy rows. The recovery evidence below resolves the individual save keys and shared cost curve. No SQL or application changes.

### Row 4 creation requirements (2026-12-11 UTC)
All seven share player-confirmed C(L)=7e38*2^L for current level L=0..49. Total for n additional levels is 7e38*2^L*(2^n-1), with L+n<=50. Base derived from saved requirements at levels 4 and 7; level 8 requirement also matches. Keys in table order: FixtureTitanDamage1, FixtureTitanDefense1, FixtureTitanSynthSpeed1, FixtureTitanOverdrive1, FixtureStrataExpertise, FixtureSpecimenGain, FixtureAdaptationSpeed. Use amount_purchased for observed upgrade levels. See [creation speed mapping](../../mapping/Synth/fixture-creation-speed.md). Effective creation rate remains to be validated; requirements are not elapsed seconds. No SQL/application changes.


### Paused Fixture creation progress (2026-12-11 UTC)
Compared post-resplice Pasted text (2)(4).txt with 054119 export after player reset for Synth. Fixture controller selected_upgrade FixtureTitanDamage1 -> empty, progress 2.47767854859806e41 -> 0, progress_needed 7.168e41 -> 1. Individual FixtureTitanDamage1.progress 0 -> 2.477682266650248e41, purchased/have remain 10. This directly establishes storage of interrupted creation progress on individual upgrade records, rather than discarding it. Preserve per-upgrade stored progress separately from active controller progress; avoid double-counting. Resume transfer not yet observed. All seven Titan Fixture levels remain 10. FixturePoint balance 283846500 -> 285846500. No SQL or application changes.


### U170 mixed run fixture checkpoint (025400 save, 2026-12-14 UTC)
Paired 015917→025400 saves (3272.873s): all seven row4 fixtures amount_have/amount_purchased20→25. Under established C(L)=7e38*2^L model gross completed requirements total1.592786944e47 across35 levels. FixtureTitanDamage1 stored progress8.717545453529128e43→3.230911779539504e45; all six others zero. Controller selected_upgrade empty at both endpoints, use_queue=true, auto_cheapest=true, stop_synth=false, queue list empty. Not a controlled fixture timing interval; no inference of isolated creation speed or exact completion cap.
