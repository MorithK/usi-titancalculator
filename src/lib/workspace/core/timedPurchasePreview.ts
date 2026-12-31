
import type { CoreBuyMode } from "./coreBuyMode";
import type { PlayerSnapshot } from
  "@/types/playerWorkspace";

import type { PurchaseSimulation } from
  "@/utils/purchaseMath";

import {
  buildWorkspacePurchasePreview,
  type WorkspacePurchaseDefinitions,
  type WorkspacePurchaseType
} from "@/lib/workspace/core/workspacePurchasePreview";

import { settleResourceCheckpoint } from
  "@/lib/workspace/core/resourceCheckpointActions";

/**
 * A purchase preview calculated from a specific
 * simulated resource checkpoint.
 */
export interface PreparedPurchasePreview {
  snapshot: PlayerSnapshot;
  preview: PurchaseSimulation;
}

/**
 * Prepares a purchase preview at a specific time.
 *
 * Settles resource production before calculating
 * affordability.
 *
 * Does not modify the supplied snapshot or
 * write anything to Supabase.
 */
export function prepareWorkspacePurchasePreview(
  snapshot: PlayerSnapshot,
  definitions: WorkspacePurchaseDefinitions,
  purchaseType: WorkspacePurchaseType,
  selectedIds: number[],
  atMs: number,
  requestedLevels = 1,
  coreBuyMode?: CoreBuyMode
): PreparedPurchasePreview {

  // Settle production at the preview timestamp.
  const settled = settleResourceCheckpoint(
    snapshot,
    atMs
  );

  // Calculate affordability using settled balances.
  const preview = buildWorkspacePurchasePreview(
    settled,
    definitions,
    purchaseType,
    selectedIds,
    requestedLevels,
    coreBuyMode
  );

  return {
    snapshot: settled,
    preview
  };
}
