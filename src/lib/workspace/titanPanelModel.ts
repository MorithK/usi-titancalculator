
import type { PlayerSnapshot } from
  "@/types/playerWorkspace";

/**
 * Resource information required for displaying Titan
 * component costs and current balances.
 *
 * Values are taken from the simulated workspace,
 * never directly from Supabase.
 */
export interface TitanPanelResource {
  resourceTypeId: number;
  resourceName: string;
  amount: string;
  perSecond: string | null;
}

/**
 * One equipped Titan component.
 *
 * Slot numbers and upgrade IDs remain separate because
 * several weapon slots may equip the same component.
 */
export interface TitanPanelSlot {
  slotNumber: number;
  coreUpgradeId: number;
  name: string;
  level: number;
}

/**
 * Data consumed by the Titan interface.
 *
 * This is a view model, not another copy of player state.
 * It provides the presentation-ready information needed
 * to render the calculator.
 */
export interface TitanPanelModel {
  resources: TitanPanelResource[];
  slots: TitanPanelSlot[];
  farmingRegionId: number;
}

/**
 * Builds the Titan panel's view model from the current
 * simulated player snapshot.
 *
 * This function is pure:
 * - No Supabase access.
 * - No authentication.
 * - No mutation.
 * - No new game calculations.
 *
 * @param snapshot Current simulated workspace state.
 * @returns Data needed by the Titan Components interface.
 */
export function buildTitanPanelModel(
  snapshot: PlayerSnapshot
): TitanPanelModel {

  const resources = snapshot.resources.map(resource => ({
    resourceTypeId: resource.resourceTypeId,
    resourceName: resource.resourceName,
    amount: resource.amount,
    perSecond: resource.perSecond
  }));

  const slots = snapshot.titanComponents.map(component => ({
    slotNumber: component.slotNumber,
    coreUpgradeId: component.coreUpgradeId,
    name: component.name,
    level: component.level
  }));

  return {
    resources,
    slots,
    farmingRegionId: snapshot.farmingRegionId
  };
}
