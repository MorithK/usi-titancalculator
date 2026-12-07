# Synth Speed: first formula and activation verification

**Date:** 2026-12-07. **Scope:** Titan Synth Enhancer, Compute Strata Synth Speed Growth, Synth Speeder module, Synth Shard XIV.

This audit uses the [current Synth Speed stat breakdown](../../bonuses/Synth/synth-speed.md), the earlier [source/save crosswalk](./synth-speed-save-crosswalk.md), user-supplied Shard tooltip/screenshots (documented in [V-Device](../../systems/void-device.md)), and locally decoded v0.90.2.3 game exports. **Game snapshot and stat screenshot are not guaranteed timestamp-aligned.** Consequently this audit identifies candidate formulas and conditional rules, not a full independently reproduced final stat.

## 1. Titan Synth Enhancer: flat modifier

- Latest save: `CoreTitanSynthEnhancer5.amount_purchased = 44`.
- Breakdown label: `Synth Enhancer Core: S. Speed + 0.04`; observed contribution **+1.76**.
- Candidate relation: `flat_bonus = 0.04 × purchased_levels`. At level 44: **+1.76**, matching the breakdown's rounded value.
- Additional core multipliers appear as **`2x Synth Enhancer Core: Synth Speed = ×4`**. Save `selected_nodes` contains milestone IDs `TitanSynthEnhancerMile11` at 20 and `TitanSynthEnhancerMile21` at 40. **Possible** that two ×2 milestone bonuses combine to ×4, but their individual numeric effects have not been observed; do not implement ×2 as verified.
- Existing owner reference: `core_upgrade_cost_reference.core_upgrade_id = 8`, `game_upgrade_prefix = CoreTitanSynthEnhancer`.
- **Status:** Flat linear formula **strong candidate**; milestone multiplier **observed group, individual formula unverified**.

## 2. Compute Strata: Synth Growth

- Later save: `TitanComputeController.strata_growths.SGSynthSpeed = {level:15360,highest_level_reached:15360,active:false,hidden:false,unlocked:true,progress:0}`.
- Earlier observed breakdown displays `Compute Strata: Growth Upgrades ×20.2`.
- **Critical activation pitfall:** The `SGSynthSpeed.active = false` flag is **not proven** to mean the accumulated stat bonus is inactive. It can represent the currently selected Growth focus rather than whether a completed Growth still contributes. Do not use `active` directly as a universal bonus enable/disable gate.
- Only one observed level-and-effect context is available and its timestamps are not aligned. There is no safe formula derivation from `15360` and `×20.2`.
- **Status:** Stable source identified, contribution observed separately, **formula and exact activation semantics unverified**.

## 3. Synth Speeder module

- Later save: `Modules.modules_load.SynthSpeeder = {active:true,level:10,tier:2,locked:false,removed:false}`.
- Earlier bonus breakdown: `Module: Synth Speeder ×9`.
- Other imported saves show **tier 2, level 6**, sometimes with `active:false`; newer saves have **level 10, active:true**.
- `×9` at level 10 is insufficient to identify whether the formula is additive, multiplicative, tier-based, or nonlinear. Do not back-solve an arbitrary coefficient and label it a game rule.
- Module **active/equipped** state matters. Compare the same save state's module tooltip against the breakdown when collecting more formula measurements.
- **Status:** State path and conditional activation identified; **numeric formula unverified**.

## 4. Synth Shard XIV: separately activated contributions

Direct in-game tooltip at full resonance states:
- Red **Synth Speed ×1.60e4**.
- Antumbra Dissonance **1000/1000**, Synth Speed **×1.5**.
- Screenshot/breakdown groups the combined same-Shard contributions as `2x Shard: Synth Shard XIV ×2.400e4`.

Verification of combination:

```text
16,000 × 1.5 = 24,000
```

The saved/live board places Synth Shard XIV in **Blue**, with `link_data_load.Red_Blue = true`. The Red bonus therefore applies via its connected color. Its Pink-link Fixture Creation Speed bonus does not apply when `Pink_Blue = false`. The earned Antumbra Dissonance is a distinct effect from the colored-link effect. Moving the Shard to White makes all color and link bonuses available without active ordinary edges.

- **Status:** **Combined full-resonance/full-Dissonance value confirmed**, Red link activation observed; **partial-resonance and partial-Dissonance scaling formulas unverified**.
- Supabase stores *one Shard source with two target-specific Synth Speed effect rows*, rather than treating `2x Shard` as two independent Shards.

## Regression evidence seeded in Supabase

Six evidence rows were inserted into `game_bonus_evidence_reference`: Titan Enhancer flat (+1.76, candidate), milestone x4 (observed), Compute Growth x20.2 (observed), Synth Speeder x9 (observed), Synth Shard XIV Red x1.60e4 (observed) and Synth Shard XIV completed Dissonance x1.5 (observed).

All referenced formula keys remain **NULL**; no incomplete candidate has been promoted as a verified computation. The full Synth Speed calculation is still incomplete and must not be displayed as an authoritative total.

## Best next verification tests

1. **Core Synth Enhancer:** capture the same-save core level and flat bonus before/after one purchase. Also measure the exact Synth Speed bonuses granted by milestone 20 and milestone 40 (if a replay/older save permits).
2. **Compute Growth:** capture same-save `SGSynthSpeed.level`, stat contribution and Growth UI, then increase the level and compare; leave any `active` false state unchanged where possible to test whether it controls only focus.
3. **Synth Speeder:** compare module tooltip and game stat breakdown at two known levels within **the same tier** and active state. Compare active vs inactive only if the action is reversible.
4. **Shard XIV:** an earlier save with incomplete Antumbra Dissonance would let us test its scaling independently of Red bonus. Full-completion ×1.5 and grouping at ×24,000 are already observed.

The snapshot screenshots and exports can be kept as regression provenance **without** including private raw game saves in GitHub. No user-facing TS/React application code has been changed.
