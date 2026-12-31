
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
    resourceType: string;
    resourceName: string;
    amount: string;
    perSecond: string | null;
  }

/**
 * Public definition of one physical Titan slot.
 *
 * This describes the ship layout, not the equipment
 * currently owned or installed by a player.
 *
 * Shared between guest and authenticated sessions.
 */
export interface TitanSlotReference {
  slot_number: number;
  slot_name: string;
  component_type: string;
  default_core_upgrade_id: number | null;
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
  corePlanning?: PlayerSnapshot["corePlanning"];
  appliedCoreLoadoutId?: string;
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
    snapshot: PlayerSnapshot,
    slotDefinitions: TitanSlotReference[]
  ): TitanPanelModel {
    const resources = snapshot.resources.map(resource => ({
      resourceTypeId: resource.resourceTypeId,
      resourceType: resource.resourceType,
      resourceName: resource.resourceName,
      amount: resource.amount,
      perSecond: resource.perSecond
    }));
  /**
   * Construct the physical Titan layout from shared
   * Supabase reference definitions.
   *
   * Imported equipment takes precedence.
   * An unequipped slot remains empty, even when its
   * reference definition specifies default equipment.
   *
   * Reference defaults are not evidence that a player
   * actually has a component equipped.
   */
  const slots: TitanPanelSlot[] = slotDefinitions
    .slice()
    .sort((a, b) => a.slot_number - b.slot_number)
    .map(config => {
  
      const equipped = snapshot.titanComponents.find(
        component =>
          component.slotNumber === config.slot_number
      );
  
      return {
        slotNumber: config.slot_number,
        coreUpgradeId: equipped?.coreUpgradeId ?? null,
        name: equipped?.name ?? "Empty",
        level: equipped?.level ?? 0
      };
    });
  
  return {
    resources,
    slots,
    corePlanning: snapshot.corePlanning,
    appliedCoreLoadoutId: snapshot.appliedCoreLoadoutId,
    farmingRegionId: snapshot.farmingRegionId
  };
}
