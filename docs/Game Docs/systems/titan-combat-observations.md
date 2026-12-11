# Titan combat observations

## Umbra 167B (2026-12-11)
Observed UI values, rounded; not universal base enemy definitions. Regular enemy ranges may depend on progression or distance; exact scaling rule not verified.

| Enemy | Damage | Turrets | Fire rate | Range | Hull | Armour |
|---|---|---:|---:|---:|---|---|
| Hulk | 9.61e17–1.44e19 | 2 | 0.5 | 12000 | 2.56e19–3.84e20 | Not displayed |
| Armored Assailer | 4.81e16–7.21e17 | 1 | 1 | 10000 | Not displayed | 1.28e18–1.92e19 |

Third regular enemy not yet inspected. Both displayed stat ranges are approximately 15-fold; do not assume exact scaling law. Boss Colossal Layered Defense: damage6.41e20, one turret, charge time7, fire rate1, range14000. Sections: Defensive Plating armour/shield4.49e21 each; Turret Power hull/armour/shield4.27e21 each; Enhancement Field hull/armour/shield4.27e21 each; Shield Generator hull/shield3.20e21 each; second Shield Generator hull1.28e22. Nominal sum5.38e22; actual effects and targeting unverified. Player checkpoint Shockwave Cannon damage5.96e19 DPS2.98e19 range9000; Titan Laser damage4.11e20 DPS3.29e20 range12000; Titan Cannon damage3.29e20 DPS2.63e20 range12000; Array base damage4.55e21; shields5.27e21 regen2.5%. Combat model requires section effects, range, charge, targeting and mitigation. No SQL/application changes.


## Regular Colossal comparison and Titan Array sequence (2026-12-11)
Screenshots 200747–201057. Regular Colossal Layered Defense damage2.14e19–3.20e20; Defensive Plating armour/shield each1.50e20–2.24e21; Turret Power and Enhancement Field each hull/armour/shield1.42e20–2.14e21; first Shield Generator hull/shield1.07e20–1.60e21; second Shield Generator hull4.27e20–6.41e21. One turret, charge7, fire rate1, range14000, same as boss. All displayed stats consistent with maximum regular x15 minimum and boss x2 maximum (rounding); encounter-specific evidence, not universal scaling proof. Drops same displayed shard types/rates as boss.

Array screenshot: capacity27/30, displayed Damage1.48e22, Honing1.1 at snapshot; core panel Array base damage4.55e21. Ordered configuration: Shield Bolster (Ability cost3, Titan Shield Regen +0.05 for3s, one of each ability at a time); Damage Boost (Effect cost2 next shot damage x1.5); Shield Damage (Effect cost2 next shot shield damage x1.5); Laser Shot (Shot cost5 displayed damage6.83e21, armour x0.25, shield x1.5); Armor Damage (Effect cost2 next shot armour damage x1.5); Kinetic Shot (Shot cost5 displayed damage4.55e21, armour x1.5, shield x0.25); Vampiric Charge (Effect cost3 next shot if part destroyed instant Array charge15%); Honing Kinetic Shot (Shot cost5 displayed damage3.42e21, shield x0.25, this shot Honing +0.1, Honing +0.1, if part destroyed instant charge15%). Costs sum27. Displayed shot damage sum1.48e22 within rounding. Laser tooltip damage includes apparent preceding Damage Boost (4.55e21 x1.5); shield/armour effect application to tooltip multipliers not isolated; do not double count. Honing shot damage approximately0.75 base. Tooltips show contextual sequence effects; native versus applied modifiers, execution timing, targeting, charge rate, damage overflow, honing mechanics and regen units require verification. No SQL/application changes.
