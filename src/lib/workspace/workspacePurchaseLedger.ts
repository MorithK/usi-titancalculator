
import Decimal from "decimal.js";

import type {
  PlayerSnapshot,
  PlayerWorkspace,
  WorkspacePurchaseTransaction
} from "@/types/playerWorkspace";

import type {
  PurchaseSimulation
} from "@/utils/purchaseMath";

import {
  applyWorkspacePurchase,
  type WorkspacePurchaseType
} from "./applyWorkspacePurchase";

/**
 * Applies and records a simulated purchase atomically.
 *
 * This is a pure function:
 * - No database access.
 * - No React state updates.
 * - No clock reads.
 * - No mutation of the supplied workspace.
 *
 * An outdated source snapshot causes a no-op.
 */
export function applyRecordedPurchase(
  workspace: PlayerWorkspace,
  expectedSource: PlayerSnapshot,
  purchaseType: WorkspacePurchaseType,
  preview: PurchaseSimulation,
  atMs: number
): PlayerWorkspace {

  // Reject a transaction based on an obsolete snapshot.
  if (workspace.simulatedState !== expectedSource) {
    return workspace;
  }

  if (!Number.isSafeInteger(atMs) || atMs < 0) {
    throw new Error("Invalid transaction timestamp.");
  }

  // Reuse the existing validated purchase engine.
  const updatedSnapshot = applyWorkspacePurchase(
    expectedSource,
    purchaseType,
    preview
  );

  // Record only actual, positive spending.
  const spent: Record<number, string> = {};

  for (const [key, amount] of Object.entries(preview.spent)) {
    const resourceId = Number(key);
    const value = new Decimal(amount);

    if (!Number.isSafeInteger(resourceId) || resourceId <= 0) {
      throw new Error("Invalid ledger resource ID.");
    }

    if (!value.isFinite() || value.isNegative()) {
      throw new Error("Invalid ledger spending amount.");
    }

    if (!value.isZero()) {
      spent[resourceId] = value.toString();
    }
  }

  const transaction: WorkspacePurchaseTransaction = {
    sequence: workspace.purchaseLedger.length + 1,
    purchaseType,
    atMs,

    upgrades: preview.items
      .filter(item => item.levelsBought > 0)
      .map(item => ({
        id: Number(item.id),
        name: item.name,
        upgradeId: item.expectedUpgradeId,
        beforeLevel: item.currentLevel,
        afterLevel: item.finalLevel,
        levelsBought: item.levelsBought
      })),

    spent
  };

  return {
    ...workspace,
    simulatedState: updatedSnapshot,
    purchaseLedger: [
      ...workspace.purchaseLedger,
      transaction
    ],
    hasUnsavedChanges: true
  };
}

/**
 * Totals recorded spending by resource ID.
 *
 * Decimal arithmetic preserves precision for
 * the game's extremely large resource values.
 */
export function summarizeRecordedSpending(
  ledger: readonly WorkspacePurchaseTransaction[]
): Record<number, string> {
  const totals = new Map<number, Decimal>();

  for (const transaction of ledger) {
    for (const [key, amount] of Object.entries(transaction.spent)) {
      const resourceId = Number(key);

      const previous = totals.get(resourceId) ??
        new Decimal(0);

      totals.set(
        resourceId,
        previous.plus(amount)
      );
    }
  }

  return Object.fromEntries(
    [...totals.entries()].map(([id, value]) => [
      id,
      value.toString()
    ])
  );
}
