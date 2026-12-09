# Titan Synth Modules — effect scaling

**Evidence date:** 2026-12-08. Player-provided in-game observations. Formulas are fits, not independent confirmation of every level. Active module gate applies; inactive effect is x1. `Modules.modules_load` is the owning save collection. Previously verified keys: `SynthSpeeder`, `FixtureFixer`; do not guess the other exact keys.

## Observations and candidate formulas

Values are multipliers; L is the current tier level (observed 1–10). T1 intercept x1 assumed. Most transitions retain the preceding tier maximum, with an additive increment per current tier level. Do not exponentiate the increments. Single-sample fits and extrapolations need additional validation.

| Module | Target(s) | Observed tier/level = multiplier | T1 candidate | T2 candidate | T3 candidate |
|---|---|---|---|---|---|
| Titan Damage Amplifier | Titan Damage | T1: 10=6; T2: 1=9, 2=12, 3=15, 4=18, 5=21, 6=24, 7=27, 8=30; T3: 9=198, 10=216 | 1+0.5L | 6+3L | 36+18L |
| Titan Shield Amplifier | Titan Max Shields | T1: 10=6; T2: 1=9; T3: 8=180, 9=198, 10=216 | 1+0.5L | 6+3L | 36+18L |
| Compute Throughputter | Compute Throughput | T2: 8=30, 9=33, 10=36; T3: 1=54, 8=180, 9=198, 10=216 | 1+0.5L (inferred) | 6+3L | 36+18L |
| Overdrive Booster | Overdrive Charge Speed | T1: 10=6; T2: 1=8, 10=26; T3: 1=34, 9=98, 10=106 | 1+0.5L | 6+2L | 26+8L |
| Parts Refiner | Capital Resource Gain | T1: 10=8.5; T2: 1=13.5, 10=58.5; T3: 1=88.5, 8=298.5, 9=328.5 | 1+0.75L | 8.5+5L | 58.5+30L |
| Synth Speeder | Synth Speed | T1: 10=3; T2: 1=3.6, 10=9; T3: 1=10.8 | 1+0.2L | 3+0.6L | 9+1.8L (single sample) |
| Fixture Fixer | Fixture Creation Speed | T2: 9=3.5, 10=3.5; T3: 1=4, 8=7.5, 9=8, 10=8.5 | Unknown | Unknown; duplicate L9/L10 observations | 3.5+0.5L |
| Research Assister | Bonus to Applied Research; Bonus to Fundamental Research | T1: 10=11; T2: 1=21, 10=111; T3: 1=201, 2=301 | 1+L | 11+10L | Conflicting: T3 L1=201, L2=301 implies 101+100L, not 111+100L |
| Specimen Examiner | Bonus to Specimen Research | T1: 10=11; T2: 1=15 | 1+L | 11+4L (single sample) | Unknown |
| Adaption Engine | Adaption Speed | T1: 10=6; T2: 1=9, 10=36; T3: 1=54 | 1+0.5L | 6+3L | 36+18L (single sample) |
| Mastery Imbuer | Mastery Gain Multiplier | T1: 10=3; T2: 1=3.6 | 1+0.2L | 3+0.6L (single sample) | Unknown |

## Exceptions and verification gaps

- Fixture Fixer T2 L9 and L10 both reported x3.5; preserve both, do not silently correct. T3 fits 3.5+0.5L at all four measured points. T1 and T2 need additional samples.
- Research Assister T3 L1 x201 and L2 x301 fit slope100, intercept101, whereas previous max111 would predict x211 and x311. Preserve exact observations; do not treat carryover as universal or silently correct these values. More samples needed.
- Specimen Examiner T2 and Mastery Imbuer T2 slopes inferred from transition only; T3 unobserved. Synth Speeder and Adaption Engine T3 slopes likewise transition-only; all earlier samples fit proposed formulas.
- No SQL or application changes. Formula references should eventually store explicit tier intercept and slope, with verification status, rather than force universal geometric tier growth. A single module can emit several stat effects with one activation gate.
