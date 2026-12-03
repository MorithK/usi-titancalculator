# Splicing and Crew Extensions

**Documentation status:** Initial source-grounded outline. **Formula verification:** Incomplete.

**Primary reference:** [Unnamed Space Idle Wiki — Splicing and Crew Extensions](https://spaceidle.game-vault.net/wiki/Splice). Additional observations come from the player's saved-game and bonus snapshots.

## Scope

Splicing, Humanity and Corruption upgrades contribute cross-system effects but must remain distinct from basic Crew XP and specialist levels.

## Observed effects

The in-game breakdowns show sources including `Splicing Humanity: Synth Support`, `Splicing Corruption: Warp Discharge Support`, `Spliced Materials Engineer: Enhanced Synthing`, and `Spliced Researcher: Research Discipline`. Preserve exact source names until mapped to save keys.

## Architecture

Build Crew/splicing progression as an independent state model. Export modifiers based on currently purchased, active and applicable upgrades. Avoid applying all Humanity and Corruption modifiers unconditionally; source presence is not proof of activation.

## Verification

The [Crew wiki](https://spaceidle.game-vault.net/wiki/Crew) includes upgrade and point mechanics, but Titan-era progression may add conditions. Verify current game source before implementing point costs and cross-system formulas.


## Next steps

Map saved keys and numeric formulas, verify against at least one game snapshot, then link the implemented calculation and its tests.

**Last reviewed:** 2026-11-26.


## Adaptation tiers: evidence from game saves (2026-12-02)

The historical save `savegames/preTitanSave.txt` (game v0.90.0.8, compatibility 41) has `Splice.adaptation_tier = 1`. It already contains both `AAlienpotency` and `AAlienpotency2` for each of the four Crew members, with levels:

| Crew | `AAlienpotency` | `AAlienpotency2` |
| --- | ---: | ---: |
| Researcher | 18 | 0 |
| Engineer | 18 | 0 |
| Technician | 18 | 0 |
| Phenomenologist | 17 | 0 |

The later `savegames/usi_spliced_crew_full.json` has `Splice.adaptation_tier = 2` and the following levels:

| Crew | `AAlienpotency` | `AAlienpotency2` |
| --- | ---: | ---: |
| Researcher | 18 | 10 |
| Engineer | 18 | 10 |
| Technician | 18 | 9 |
| Phenomenologist | 18 | 8 |

**Interpretation (strong hypothesis, not yet mechanically verified):** the unsuffixed Adaptation is Tier 1 and the suffixed `2` Adaptation is Tier 2. Both must be retained in imports. The active Adaptation shown by the UI is not proof that the other tier no longer contributes a bonus. The older save predates Titan progression, but its game version alone cannot prove when Splicing was introduced.

## Alien Potency bonus composition

Documented Crew bonus breakdowns under `bonuses/Crew/` show two global multipliers:

- Rumina (pre-Titan Warp): `×1.05`
- Splicing Corruption Alien Potency Support (save identifier `Corruption8AlienPotency`, row 8 of 13): `×1.075`
- Documented global product: `1.05 × 1.075 = 1.12875`

Crew-specific breakdowns show Tiberinus (`×1.1` for each Crew member) and an aggregate labelled `2x Splicing: Alien Potency`:

| Crew | Documented Splicing multiplier | Documented Crew multiplier (incl. Tiberinus) |
| --- | ---: | ---: |
| Researcher | 1.4824 | 1.63064 |
| Engineer | 1.4688 | 1.61568 |
| Technician | 1.4552 | 1.60072 |
| Phenomenologist | 1.4416 | 1.58576 |

An exact arithmetic pattern exists: the Splicing factors are `1.36 × 1.09`, `1.36 × 1.08`, `1.36 × 1.07`, `1.36 × 1.06`, respectively. **This is a numerical observation, not yet proof of the two individual upgrade formulas.** The documented modifiers were captured at a different time from the later Tier-2 save, so its Potency levels (10/10/9/8) must not be substituted into those historical breakdowns (which imply 9/8/7/6 under this factorization).

**Open verification:** find the Tier 1 and Tier 2 base formulas and whether the global and Crew-specific multipliers act on Alien Aspect rank-point coefficients, Aspect-level coefficients, or both. Do not treat earlier spreadsheet `LevelBonus` coefficients as unmodified base values. Store verified static definitions in Supabase, not Google Sheets. Reference table `public.crew_alien_aspect_upgrade_reference` stores observed coefficients separately from unknown base coefficients.
