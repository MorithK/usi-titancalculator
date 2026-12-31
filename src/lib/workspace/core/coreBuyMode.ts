import Decimal from "decimal.js";
import {
  AFFORDABLE_LEVEL_LIMIT,
  calculateCostToLevel,
  calculateNextMilestone
} from "@/utils/upgradeMath";

const D = Decimal.clone({ precision: 50 });

export type CoreBuyMode = 1 | 10 | 100 | -1 | -2;
export const CORE_BUY_OPTIONS: { value: CoreBuyMode; label: string }[] = [
  {value: 1, label: "1x"}, {value: 10, label: "10x"},
  {value: 100, label: "100x"}, {value: -2, label: "Smart"},
  {value: -1, label: "Max"}
];
export const isCoreBuyMode = (value: number): value is CoreBuyMode =>
  CORE_BUY_OPTIONS.some(option => option.value === value);

export interface CoreCostDefinition {
  base_cost: string | number;
  scale: string | number;
  milestone_levels?: number[] | null;
}

export function nextCoreMilestone(definition: CoreCostDefinition, level: number): number | null {
  return calculateNextMilestone(level, [...(definition.milestone_levels ?? [])]
    .filter(n => Number.isSafeInteger(n) && n > 0).sort((a,b) => a-b));
}

/** One full purchase, except Max which retains the existing simulation safety limit. */
export function coreBatchSize(definition: CoreCostDefinition, level: number, mode: CoreBuyMode): number {
  const next = mode === -2 ? nextCoreMilestone(definition, level) : null;
  return Math.min(2147483647 - level, mode === -1 ? AFFORDABLE_LEVEL_LIMIT : mode === -2 ? (next === null ? 1 : next - level) : mode);
}

function cost(definition: CoreCostDefinition, from: number, to: number): string {
  return calculateCostToLevel(String(definition.base_cost), String(definition.scale), from, to);
}

/**
 * Estimate the first not-yet-affordable purchase after virtually spending the
 * current balance on complete batches. No resources or equipped levels change.
 * The milestone column also starts from the projected level and balance.
 */
export function projectCoreTarget(
  definition: CoreCostDefinition,
  level: number,
  balance: string,
  mode: CoreBuyMode
) {
  let projectedLevel = level;
  let projectedBalance = new D(balance);
  let limitReached = false;
  while (projectedLevel < 2147483647) {
    const size = coreBatchSize(definition, projectedLevel, mode === -1 ? 1 : mode);
    if (size <= 0 || projectedLevel - level + size > AFFORDABLE_LEVEL_LIMIT) {
      limitReached = true;
      break;
    }
    const batchCost = new D(cost(definition, projectedLevel, projectedLevel + size));
    if (!batchCost.isFinite() || batchCost.lte(0) || projectedBalance.lt(batchCost)) break;
    projectedBalance = projectedBalance.minus(batchCost);
    projectedLevel += size;
  }

  const nextSize = coreBatchSize(definition, projectedLevel, mode === -1 ? 1 : mode);
  const targetLevel = limitReached || nextSize <= 0 ? null : projectedLevel + nextSize;
  const milestoneLevel = limitReached ? null : nextCoreMilestone(definition, projectedLevel);
  // A milestone reached in a fixed-size purchase may be crossed rather than
  // landed on. Show the cost of the actual batch required for that milestone.
  const milestonePurchaseLevel = milestoneLevel === null ? null :
    mode === 10 || mode === 100
      ? Math.min(2147483647, projectedLevel + Math.ceil((milestoneLevel-projectedLevel)/mode)*mode)
      : milestoneLevel;

  return {
    projectedLevel,
    projectedBalance: projectedBalance.toString(),
    targetLevel,
    nextCost: targetLevel === null ? null : cost(definition, projectedLevel, targetLevel),
    milestoneLevel,
    milestonePurchaseLevel,
    milestoneCost: milestonePurchaseLevel === null ? null : cost(definition, projectedLevel, milestonePurchaseLevel),
    limitReached
  };
}
