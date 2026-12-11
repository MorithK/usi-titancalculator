# Titan combat observations

## Umbra 167B (2026-12-11)
Observed UI values, rounded; not universal base enemy definitions. Regular enemy ranges may depend on progression or distance; exact scaling rule not verified.

| Enemy | Damage | Turrets | Fire rate | Range | Hull | Armour |
|---|---|---:|---:|---:|---|---|
| Hulk | 9.61e17–1.44e19 | 2 | 0.5 | 12000 | 2.56e19–3.84e20 | Not displayed |
| Armored Assailer | 4.81e16–7.21e17 | 1 | 1 | 10000 | Not displayed | 1.28e18–1.92e19 |

Third regular enemy not yet inspected. Both displayed stat ranges are approximately 15-fold; do not assume exact scaling law. Boss Colossal Layered Defense: damage6.41e20, one turret, charge time7, fire rate1, range14000. Sections: Defensive Plating armour/shield4.49e21 each; Turret Power hull/armour/shield4.27e21 each; Enhancement Field hull/armour/shield4.27e21 each; Shield Generator hull/shield3.20e21 each; second Shield Generator hull1.28e22. Nominal sum5.38e22; actual effects and targeting unverified. Player checkpoint Shockwave Cannon damage5.96e19 DPS2.98e19 range9000; Titan Laser damage4.11e20 DPS3.29e20 range12000; Titan Cannon damage3.29e20 DPS2.63e20 range12000; Array base damage4.55e21; shields5.27e21 regen2.5%. Combat model requires section effects, range, charge, targeting and mitigation. No SQL/application changes.
