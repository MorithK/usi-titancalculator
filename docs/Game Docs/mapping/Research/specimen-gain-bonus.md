# specimen gain bonus

**Raw:** [Game bonus extract](../../bonuses/Research/specimen-gain-bonus.md). **Target domain:** Research. **Verified formulas:** none asserted.

Base: Base 7 Upgrade: x2.09; captured stat total: 1.52e27; visible entries: 18. Missing: Missing:.

## Bonus effect inventory

| In-game label | Stage | Snapshot amount | Producer candidate | JSON mapping | Formula verification |
|---|---|---:|---|---|---|
| Alien Synth: Alien Integration | multiply | x11 | Alien Synth | TBD | Unverified |
| Alien Synth: Penum Oil | multiply | x1.61051 | Alien Synth | TBD | Unverified |
| Synth: Synth Specimen Gain | multiply | x3.5 | Synth | TBD | Unverified |
| Fixture 4: Specimen Gain | multiply | x15.41 | Fixture 4 | TBD | Unverified |
| Base: Base 7 Upgrade | multiply | x2.09 | Base | TBD | Unverified |
| 2x Powercell: Specimen Gain | multiply | x25.61 | Powercell | TBD | Unverified |
| Research: Specimen Gain Tech | multiply | x4.91e9 | Research | TBD | Unverified |
| Warp: Specimen Gain Bonus | multiply | x117.39 | Warp | TBD | Unverified |
| 3x Residuum: Specimen Gain | multiply | x15.42 | Residuum | TBD | Unverified |
| Oizys: Specimen Gain | multiply | x2 | Oizys | TBD | Unverified |
| Phonoi: Veil Piercer Amp | multiply | x6 | Phonoi | TBD | Unverified |
| Rumina: Specimen Gain | multiply | x2.5 | Rumina | TBD | Unverified |
| 3x Splicing Corruption: Specimen Support | multiply | x15.63 | Splicing Corruption | TBD | Unverified |
| 3x Reinforce: Specimen | multiply | x120 | Reinforce | TBD | Unverified |
| Reintegration: Specimen Gain | multiply | x4 | Reintegration | TBD | Unverified |
| Fleet Unstable: Unstable Specimen Gain | multiply | x37.56 | Fleet Unstable | TBD | Unverified |
| 2x Fleet: Specimen Gain Bonus | multiply | x6 | Fleet | TBD | Unverified |
| 4x Fleet: Specimen Gain | multiply | x66.13 | Fleet | TBD | Unverified |

## Source classification

**Era:** pre-Titan/Titan unverified per source. **Simulation:** static imported baseline vs mutable progression vs equipped/active conditional unverified. Prior-era sources can change between imports even if read-only within this calculator. **Ownership:** source's producing system is separate from the calculator consuming this stat. Record provenance, activation and grouped bonuses; do not treat a snapshot amount as a formula. Store reference source/stat/effect relations in Supabase and player progression in workspace. Confirm at two aligned snapshots before verifying a formula. Preserve additive, flat and multiplicative ordering, negative values and incomplete lists.


## Specimen Shard XV capped Dissonance (2026-12-12)
Victoria tooltip 192619: tier15, native slots Red/Pink/Green, resonance1e11/1e11, Red Zephyrion x800, Orange Link Yttaldar x800, Pink Xyloquant x800, Blue Link Wraithtex x800, Green Verdanix x800. Penumbra Dissonance2000/2000 grants general Specimen Gain x2.5; listed sectors168/169/170. Player confirms Dissonance accumulated during overnight specimen gathering, so production multiplier was not constant. Candidate linear effect 1+0.00075D matches capped endpoint assuming neutral zero; intermediate scaling unverified. Do not reuse Research XIV coefficient 0.001 universally. Simulator must account for evolving shard bonus, stopping growth at cap. Exact initial Dissonance, cap time and contribution to overnight balances not established by this tooltip. No SQL/application changes.
