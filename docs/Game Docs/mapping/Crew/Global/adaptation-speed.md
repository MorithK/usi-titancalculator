# adaptation speed

**Raw:** [Game bonus extract](../../../bonuses/Crew/Global/adaptation-speed.md). **Target domain:** Crew. **Verified formulas:** none asserted.

Base: 1; captured stat total: 3.19e14; visible entries: 12. Missing: not specified.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| Splicing Lab Core: Adaptation Speed | multiply | x5 | Splicing Lab Core | TBD | Unverified |
| Alien Synth: Alien Integration | multiply | x11 | Alien Synth | TBD | Unverified |
| Module: Adaptation Engine | multiply | x36 | Module | TBD | Unverified |
| Fixture 4: Adaptation Speed | multiply | x51.19 | Fixture 4 | TBD | Unverified |
| Shard: Versatile Shard XIV | multiply | x1.5 | Shard | TBD | Unverified |
| Shard: Corruption Shard XIV | multiply | x625 | Shard | TBD | Unverified |
| 3x Research: Adaptation Speed | multiply | x22.5 | Research | TBD | Unverified |
| Phonoi: Adaptation Speed | multiply | x5 | Phonoi | TBD | Unverified |
| Rumina: Adaptation Speed | multiply | x4.5 | Rumina | TBD | Unverified |
| 2x Splicing Corruption: Adaptation Support | multiply | x25 | Splicing Corruption | TBD | Unverified |
| 7x Achievement: Adaptation Levels | multiply | x1.07214 | Achievement | TBD | Unverified |
| 3x Fleet: Adaptation Speed | multiply | x247.5 | Fleet | TBD | Unverified |

## Source classification

**Era:** pre-Titan/Titan unverified per source. **Simulation:** static imported baseline vs mutable progression vs equipped/active conditional unverified. Prior-era sources can change between imports even if read-only within this calculator. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.


### Full global-to-member Adaptation Speed reconciliation (2026-12-12 local)
Player live global Adaptation Speed 1.65e14, base1. Factors: Splicing Lab Core5; Alien Integration11; Fixture4 190.05; Corruption Shard XIV625; Versatile Shard XIV1.5; 3x Research22.5; Phonoi5; Rumina4.5; 3x Corruption Adaptation Support125; 7x Achievement Adaptation Levels1.07214; 3x Fleet247.5. Product of rounded factors 164552161553311.16. Screenshots 010451 and 010558 show individual speed and summed resistance levels R385/E370/T348/P330. Existing workbook formula global*1.1925^(sum resistance-1) predicts 3.7698534962531274e+43, 2.6881200324230238e+42, 5.589386320089164e+40, 2.3502450618348166e+39 respectively, rounding to observed 3.77e43/2.69e42/5.59e40/2.35e39. Earlier assistant's 1.45e14 inferred global figure was arithmetic error; individual implied globals approximately1.64535e14–1.64667e14. This independently corroborates global stacking and member formula at current progression; screenshots not exactly simultaneous, individual grouped source definitions and unrounded factors not all resolved. No SQL or application changes.


### Fixture, Fleet and Alien Integration tooltip evidence (2026-12-12 local)
Player screenshots 011154–011544 confirm FixtureAdaptationSpeed L20/50, exponential 1.3^L, current x190.0496, next creation requirement7.34e44. Fleet Adaptation Speed upgrades: G8 (visible galaxy heading UNND-GLX-z52-8) +2 per level, G10 (player identifies +1.3) and G11 (player identifies x1.4 initial; tooltip +0.4 per level), each cap5. Linear effects at cap x11, x7.5, x3 multiply to x247.5. Tooltip explicitly requires application; purchased but unapplied levels do not grant effects. Displayed costs at cap G8 540, G10 150, G11 120; no cost curve inferred. Exact Galaxy node/save IDs and applied-state field not established in this pass. Alien Integration tooltip includes Adaptation Speed x11 directly; no evidence requiring decomposition into individual upgrade effects. Full tooltip also shows other Alien Synth progression effects; do not duplicate material-derived factors under Integration. No SQL/application changes.


### Achievement thresholds and Versatile XIV capped effect (2026-12-12 local)
Player confirms seven Adaptation Levels achievements at cumulative total adaptation upgrade levels 25,100,200,500,1000,2000,4000, each x1.01 Adaptation Speed. Product 1.01^7=1.07213535210701 matches live x1.07214. Screenshot 023636 shows 2.37e4/4000 progress and 90 AI Points for the 4000 threshold; other AI rewards unknown. Achievement counter must not be assumed equal to current adaptation level sum. Screenshot 023333 confirms Versatile XIV resonance cap1e10, Antumbra Dissonance1000/1000 gives Adaptation Speed x1.5, listed sectors160/161/162. Fully resonant color effects Red Fixture Creation x3, Orange Compute Throughput x2, Pink Base6 Production x4.9, Blue Overdrive Charge x6, Green Discipline Mastery x20. Candidate Dissonance interpolation 1+0.0005D assuming neutral minimum, not established from cap alone; prior intermediate x1.02585 lacks aligned D value here. Existing equipped-positive-dissonance gate applies. No SQL/application changes; achievement save keys and historical counter mapping outstanding.


### Versatile XIV intermediate Dissonance validation (2026-12-12 local)
Screenshots 045338/045404 show fully resonant Versatile Shard XIV at Antumbra Dissonance0.39113 in blue slot (Adaptation Speed1.0002) and0.74416 in white slot (1.00037). Linear formula1+0.0005D predicts1.000195565 and1.00037208, matching display rounding and previously observed cap1000 effect1.5. Promote linear effect model to verified against observed points. Dissonance rates blue0.0163/s, white0.0326/s; tooltip explicitly states white slot x2, x1.4 per sector above160 with smooth distance-based growth. Remaining ETAs17:02:08 and8:30:53. Exact base acquisition rate and distance interpolation not established. Existing equipped/positive-dissonance activation rule applies; no link required. No SQL/application changes.
