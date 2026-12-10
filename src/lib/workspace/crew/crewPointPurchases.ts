import Decimal from "decimal.js";

import type {
  PlayerSnapshot
} from "@/types/playerWorkspace";

import type {
  CrewPointTrack,
  CrewPointUpgradeDefinition
} from "@/lib/saveImport/extractors/crewPointUpgrades";

export interface CrewPointPurchasePreview {
  upgradeId: number;
  name: string;
  track: CrewPointTrack;
  resourceTypeId: number;
  cost: string;
  balanceBefore: string;
  balanceAfter: string;
  canPurchase: boolean;
  reason: string | null;
}

/**
 * Determines the affordability and eligibility of
 * one permanent Humanity or Corruption purchase.
 *
 * Uses current simulated state, not the imported
 * baseline or authenticated database balances.
 */
export function previewCrewPointPurchase(
  snapshot: PlayerSnapshot,
  definitions: CrewPointUpgradeDefinition[],
  upgradeId: number
): CrewPointPurchasePreview {

  const state = snapshot.crewPoints;

  if (!state) {
    throw new Error("Crew point progression is unavailable.");
  }

  // Resolve the requested upgrade from reference data.
  const definition = definitions.find(
    item => item.crew_upgrade_id === upgradeId
  );

  if (!definition) {
    throw new Error(`Unknown Crew point upgrade: ${upgradeId}`);
  }

  const upgrade = state.upgrades.find(
    item => item.crewUpgradeId === upgradeId
  );

  if (
    !upgrade ||
    upgrade.saveKey !== definition.game_save_key ||
    upgrade.track !== definition.upgrade_group ||
    upgrade.row !== definition.upgrade_row
  ) {
    throw new Error("Crew point upgrade mapping is inconsistent.");
  }

  // Permanent upgrades may only be purchased once.
  if (
    definition.max_purchases !== 1 ||
    !Number.isSafeInteger(definition.point_cost) ||
    definition.point_cost <= 0
  ) {
    throw new Error("Invalid Crew point purchase definition.");
  }

  // Resolve the correct currency by its game save key,
  // avoiding hard-coded database resource IDs.
  const currencyKey = `${upgrade.track}Point`;

  const currency = snapshot.resources.find(
    resource => resource.gameResourceKey === currencyKey
  );

  if (!currency) {
    throw new Error(`Missing Crew point currency: ${currencyKey}`);
  }

  const balance = new Decimal(currency.amount);
  const cost = new Decimal(definition.point_cost);

  if (
    !balance.isFinite() ||
    !balance.isInteger() ||
    balance.isNegative()
  ) {
    throw new Error("Invalid Crew point balance.");
  }

  let reason: string | null = null;

  if (upgrade.purchased) {
    reason = "Already purchased.";
  } else if (!upgrade.unlocked) {
    reason = "Upgrade is locked.";
  } else if (
    definition.prerequisite_rule_key ===
      "previous_track_row_complete"
  ) {
    // Resolve the previous row from the reference catalog.
    const previousRow = definitions.filter(
      item =>
        item.upgrade_group === upgrade.track &&
        item.upgrade_row === upgrade.row - 1
    );

    // Every upgrade in that row must be purchased.
    const complete =
      previousRow.length > 0 &&
      previousRow.every(item =>
        state.upgrades.some(
          playerUpgrade =>
            playerUpgrade.crewUpgradeId ===
              item.crew_upgrade_id &&
            playerUpgrade.purchased
        )
      );

    if (!complete) {
      reason = "Complete the previous row first.";
    }

  } else if (
    definition.prerequisite_rule_key !== null
  ) {
    // Unknown rules must not silently permit purchases.
    reason = "Unsupported prerequisite rule.";
  }

  if (reason === null && balance.lt(cost)) {
    reason = `Insufficient ${upgrade.track} points.`;
  }

  return {
    upgradeId,
    name: definition.crew_upgrade_name,
    track: upgrade.track,
    resourceTypeId: currency.resourceTypeId,
    cost: cost.toString(),
    balanceBefore: balance.toString(),
    balanceAfter: reason === null
      ? balance.minus(cost).toString()
      : balance.toString(),
    canPurchase: reason === null,
    reason
  };
}

/**
 * Applies a previously previewed Crew point purchase.
 *
 * Revalidates the purchase against the current snapshot
 * and reference definitions before deducting currency.
 *
 * Does not modify the original snapshot or Supabase.
 */
export function applyCrewPointPurchase(
  snapshot: PlayerSnapshot,
  definitions: CrewPointUpgradeDefinition[],
  preview: CrewPointPurchasePreview
): PlayerSnapshot {

  const state = snapshot.crewPoints;

  if (!state || !preview.canPurchase) {
    throw new Error("Crew point purchase is unavailable.");
  }

  // Recalculate rather than trusting an old preview.
  const current = previewCrewPointPurchase(
    snapshot,
    definitions,
    preview.upgradeId
  );

  if (!current.canPurchase) {
    throw new Error(
      current.reason ?? "Crew point purchase failed."
    );
  }

  // Reject changes that occurred after preview generation.
  if (
    current.resourceTypeId !== preview.resourceTypeId ||
    current.track !== preview.track ||
    current.cost !== preview.cost ||
    current.balanceBefore !== preview.balanceBefore ||
    current.balanceAfter !== preview.balanceAfter
  ) {
    throw new Error(
      "Crew point purchase has changed. Refresh the preview."
    );
  }

  return {
    ...snapshot,

    // Deduct only the currency used by this upgrade.
    resources: snapshot.resources.map(resource =>
      resource.resourceTypeId === current.resourceTypeId
        ? {
            ...resource,
            amount: current.balanceAfter
          }
        : resource
    ),

    crewPoints: {
      ...state,

      // Preserve all unrelated permanent purchases.
      upgrades: state.upgrades.map(upgrade =>
        upgrade.crewUpgradeId === current.upgradeId
          ? {
              ...upgrade,
              purchased: true
            }
          : upgrade
      )
    }
  };
}