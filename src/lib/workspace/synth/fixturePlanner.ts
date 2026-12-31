import Decimal from "decimal.js";
import type { TitanFixture } from "./types";

const D = Decimal.clone({ precision: 50 });

/** Player-confirmed Row 4 keys, per-level multipliers and shared cost curve. */
export const TITAN_FIXTURES = [
  { id: "FixtureTitanDamage1", name: "Titan Damage", factor: "1.2" },
  { id: "FixtureTitanDefense1", name: "Titan Defense", factor: "1.2" },
  { id: "FixtureTitanSynthSpeed1", name: "Synth Speed", factor: "1.2" },
  { id: "FixtureTitanOverdrive1", name: "Overdrive Speed", factor: "1.2" },
  { id: "FixtureStrataExpertise", name: "Strata Expertise", factor: "1.05" },
  { id: "FixtureSpecimenGain", name: "Specimen Gain", factor: "1.2" },
  { id: "FixtureAdaptationSpeed", name: "Adaptation Speed", factor: "1.3" }
] as const;
export const FIXTURE_LEVEL_CAP = 50;

export function fixtureCost(level: number): Decimal {
  if (!Number.isInteger(level) || level < 0 || level >= FIXTURE_LEVEL_CAP) throw Error("Invalid Fixture level.");
  return new D("7e38").times(new D(2).pow(level));
}

export function fixturePlan(fixture: TitanFixture, target: number) {
  const level = fixture.level;
  if (!Number.isInteger(target) || target < level || target > FIXTURE_LEVEL_CAP) throw Error("Invalid Fixture target.");
  const currentEffect = new D(fixture.factor).pow(level);
  const targetEffect = new D(fixture.factor).pow(target);
  const nextCost = level < FIXTURE_LEVEL_CAP ? fixtureCost(level) : new D(0);
  const credited = D.min(nextCost, D.max(0, new D(fixture.progress)));
  const nextRemaining = nextCost.minus(credited);
  const total = target === level ? new D(0) : nextCost.times(new D(2).pow(target-level).minus(1));
  const remaining = target === level ? new D(0) : D.max(0, total.minus(credited));
  return { currentEffect, targetEffect, nextCost, nextRemaining, remaining, total, credited };
}
