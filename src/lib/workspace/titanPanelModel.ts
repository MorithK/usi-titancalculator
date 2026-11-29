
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
 * Represents one physical Titan equipment slot.
 *
 * The component ID is nullable because utility slots
 * may be unequipped in the imported game save.
 *
 * An empty slot has:
 * - coreUpgradeId = null
 * - name = "Empty"
 * - level = 0
 */
export interface TitanPanelSlot {
  slotNumber: number;
  coreUpgradeId: number | null;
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

  
  /**
   * Define the physical Titan slots for presentation.
   *
   * These slots are a view-model scaffold, not equipment
   * defaults. They do not create any components or alter
   * the imported snapshot.
   *
   * Future integration will load these slot definitions
   * from the shared Titan reference table.
   */
  const physicalSlots = [1, 2, 3, 4, 5, 6, 7];
  
  /**
   * Build a complete seven-slot presentation from the
   * equipped components stored in simulatedState.
   *
   * Missing utility components remain empty.
   * Never infer equipment from unlocks or purchased levels.
   */
  const slots: TitanPanelSlot[] = physicalSlots.map(
    slotNumber => {
  
      const equipped = snapshot.titanComponents.find(
        component => component.slotNumber === slotNumber
      );
  
      return {
        slotNumber,
        coreUpgradeId: equipped?.coreUpgradeId ?? null,
        name: equipped?.name ?? "Empty",
        level: equipped?.level ?? 0
      };
    }
  );
  
  return {
    resources,
    slots,
    farmingRegionId: snapshot.farmingRegionId
  };
}
