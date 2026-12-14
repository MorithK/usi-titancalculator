
import { useEffect, useState } from 'react'
import { supabase } from '../../utils/supabase'
import { formatScientific, calculateCurrentAmountExact, getEffectiveGainRate } from '../../utils/resourceMath'
import { calculateNextLevelCost, calculateAffordableLevels, AFFORDABLE_LEVEL_LIMIT,  calculateNextMilestone,  calculateCostToLevel } from '../../utils/upgradeMath'
import { type usePlayerResources } from '../../hooks/usePlayerResources'
import { calculateTimeToAfford, formatTimeToAfford } from '../../utils/timeToAfford'
import AffordabilityProgress from '../AffordabilityProgress'
import { simulatePurchases, type PurchaseItem, type PurchaseSimulation } from '../../utils/purchaseMath'
import PurchasePreview from './PurchasePreview'
import BuySelectionToggle from './BuySelectionToggle'
import { type WriteGuard } from '../../utils/writeGuard'
import { getResourceImageSrc } from '../../utils/resourceImages'
import { type ApplyPurchases } from '../../utils/purchaseApi'
import type { TitanPanelModel } from "@/lib/workspace/core/titanPanelModel";
import { buildWorkspaceCoreResources, type CoreResourceRow } from "@/lib/workspace/core/coreResourceModel";

  type UpgradeDefinition = {
    core_upgrade_id: number
    core_upgrade_name: string
    base_cost: string | number
    scale: string | number
    resource_type_id: number
    sector_unlock: number
    component_type: string
    milestone_levels: number[]
  }

  /**
  * Represents the player's equipped component state.
  *
  * A NULL core_upgrade_id means the slot is empty.
  * Empty utility slots must have current_level = 0.
  */
  type ComponentSlot = {
    slot_number: number
    core_upgrade_id: number | null
    current_level: number
  }

  /**
  * Defines the physical Titan component slots.
  *
  * Slot configuration is loaded from titan_slot_reference.
  * The default component may be NULL for slots that are
  * initially unequipped, such as utility slots.
  */
  type TitanSlotDefinition = {
    slot_number: number
    slot_name: string
    component_type: string
    default_core_upgrade_id: number | null
  }

  /**
  * Supports two data sources:
  *
  * Authenticated mode:
  * - Player resources and equipment from Supabase.
  * - Server-side purchase and save actions.
  *
  * Guest mode:
  * - Equipment and resources from PlayerWorkspace.
  * - Public reference data only.
  * - Read-only until simulated actions are wired.
  */
  export default function TitanComponentsPanel({
    userId,
    highestSector,
    resourceState,
    resourceRevision = 0,
    writeGuard,
    onApplyPurchases,
    workspaceModel,
    onWorkspaceLevelChange,
    onWorkspaceEquipmentChange,
    onWorkspacePreviewPurchases,
    workspacePurchasePreview,
    onWorkspaceApplyPurchase,
    onWorkspaceClosePreview,
    onWorkspaceSelectionChange,
    workspaceStatusMessage,
    workspaceErrorMessage,
  }: {
    userId?: string
    highestSector: number
    resourceState?: ReturnType<typeof usePlayerResources>
    resourceRevision?: number
    writeGuard?: WriteGuard
    onApplyPurchases?: ApplyPurchases
    workspaceModel?: TitanPanelModel

    /**
    * Allows guest mode to edit simulated component levels.
    *
    * The shared panel reports the requested change.
    * The workspace owner decides how to apply it.
    */
    onWorkspaceLevelChange?: (
      slotNumber: number, 
      level: number
    ) => void

    /**
    * Requests an equipment change in the guest workspace.
    *
    * null means that an optional utility slot is empty.
    * This callback never saves directly to Supabase.
    */
    onWorkspaceEquipmentChange?: (
      slotNumber: number,
      componentId: number | null
    ) => void

    /**
    * Requests a guest purchase preview for selected slots.
    *
    * The shared Titan panel controls selection.
    * The workspace owner calculates affordability using
    * the current simulated snapshot.
    *
    * This callback performs no database writes.
    */
    onWorkspacePreviewPurchases?: (
      selectedSlotNumbers: number[],
      atMs: number
    ) => void

    /**
    * Guest purchase results calculated by the workspace owner.
    *
    * The shared panel displays the results but does not
    * perform resource deductions itself.
    */
    workspacePurchasePreview?: PurchaseSimulation | null

    /** Apply the currently valid guest purchase preview. */
    onWorkspaceApplyPurchase?: () => void

    /** Close and invalidate the current guest preview. */
    onWorkspaceClosePreview?: () => void
    
    /**
     * Invalidates the current workspace purchase preview
     * when the selected Titan components change.
     */
    onWorkspaceSelectionChange?: () => void
    workspaceStatusMessage?: string | null
    workspaceErrorMessage?: string | null

  }) {

  /**
  * Guest resources are converted into the existing
  * Resource structure used by the Titan calculations.
  *
  * No player-specific Supabase query is involved.
  *
  * last_update is NULL because workspace balances are
  * already the current simulated amounts. This prevents
  * the authenticated resource ticker from adding income
  * a second time.
  */
  const resources: CoreResourceRow[] = workspaceModel
    ? buildWorkspaceCoreResources(workspaceModel)
    : resourceState?.resources ?? [];

    
  /**
  * Authenticated resources retain their live timestamp.
  * Guest snapshots use fixed balances at the time of the
  * current simulation, so no elapsed-time adjustment applies.
  */
  const nowMs = resourceState?.nowMs ?? 0
  const resourcesLoading = resourceState?.loading ?? false
  const resourcesError = resourceState?.loadError ?? ''
  
  /**
   * Database-defined slot configuration.
   * Defines slot names, compatible types and default equipment.
   */
  const [slotDefinitions, setSlotDefinitions] =
    useState<TitanSlotDefinition[]>([])
  
  /**
   * Available Titan components, including costs and unlock rules.
   */
  const [definitions, setDefinitions] =
    useState<UpgradeDefinition[]>([])
  
  /**
   * Current editable component configuration for the player.
   * This can include unequipped utility slots.
   */
  const [slots, setSlots] = useState<ComponentSlot[]>([])

  /**
   * Resolves Titan component slots for display.
   *
   * During migration, the panel can receive slots
   * from PlayerWorkspace without changing the
   * authenticated database-loading workflow.
   *
   * Workspace data is converted to the existing
   * component's internal slot structure.
   */
  const displaySlots: ComponentSlot[] = workspaceModel
    ? workspaceModel.slots.map(slot => ({
        slot_number: slot.slotNumber,
        core_upgrade_id: slot.coreUpgradeId,
        current_level: slot.level
      }))
    : slots;

  /**
   * Workspace mode initially supports display only.
   *
   * Component editing and purchases remain disabled
   * until their actions are connected to PlayerWorkspace.
   *
   * The authenticated interface retains its existing
   * controls and Supabase persistence.
   */
  const workspaceReadOnly = workspaceModel !== undefined;

  const [selection, setSelection] = useState<{
    revision: number
    farmingRegionId: number | null
    overrides: Partial<Record<number, boolean>>
  }>({
    revision: resourceRevision,
    farmingRegionId: workspaceModel?.farmingRegionId ?? null,
    overrides: {}
  })

  const [purchasePreview, setPurchasePreview] = useState<PurchaseSimulation | null>(null)
  const [previewRevision, setPreviewRevision] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [savingSlot, setSavingSlot] = useState<number | null>(null)
  
  /**
   * Determines which Titan components are selected for purchasing.
   *
   * A component is eligible when:
   * - It exists and meets the unlock requirement.
   * - Its level is a valid non-negative integer.
   * - Its associated resource is available.
   *
   * Empty utility slots have no component definition and are
   * automatically excluded.
   *
   * Manual selections remain valid only for the resource revision
   * in which they were made.
   */
  const eligibleSlots = displaySlots
    .filter(slot => {
      const definition = definitions.find(
        item => item.core_upgrade_id === slot.core_upgrade_id
      )
  
      if (
        !definition ||
        highestSector < definition.sector_unlock ||
        !Number.isSafeInteger(slot.current_level) ||
        slot.current_level < 0 ||
        slot.current_level >= 2147483647
      ) {
        return false
      }
  
      const resource = resources.find(
        item =>
          item.resource_type_id === definition.resource_type_id
      )
  
      return resource !== undefined
    })
    .map(slot => slot.slot_number)

  const selectedSlots = eligibleSlots.filter(slotNumber => {
      const slot = displaySlots.find(item => item.slot_number === slotNumber)!
      const definition = definitions.find(item => item.core_upgrade_id === slot.core_upgrade_id)!
      const resource = resources.find(item => item.resource_type_id === definition.resource_type_id)!
      const override =
        selection.revision === resourceRevision &&
        (
          !workspaceReadOnly ||
          selection.farmingRegionId ===
            workspaceModel?.farmingRegionId
        )
          ? selection.overrides[slot.slot_number]
          : undefined
  
        // Authenticated mode retains automatic selection based
        // on active resource generation.
        //
        // Guest mode starts with no purchase selections.
        // The player explicitly chooses what to simulate.
      return override ?? resource.gain_active;
    })

    function toggleAllSlots() {
      const selectAll = selectedSlots.length !== eligibleSlots.length;
      setSelection({
        revision: resourceRevision,
        farmingRegionId: workspaceModel?.farmingRegionId ?? null,
        overrides: Object.fromEntries(displaySlots.map(slot => [slot.slot_number, selectAll && eligibleSlots.includes(slot.slot_number)]))
      });
      setPurchasePreview(null);
      if (workspaceReadOnly) onWorkspaceSelectionChange?.();
    }
  
    function toggleSlot(slotNumber: number) {
      setSelection(previous => {
        const sameRevision =
          previous.revision === resourceRevision;

        const sameRegion =
          !workspaceReadOnly ||
          previous.farmingRegionId ===
            workspaceModel?.farmingRegionId;

        return {
          revision: resourceRevision,
          farmingRegionId:
            workspaceModel?.farmingRegionId ?? null,

          overrides: {
            ...(sameRevision && sameRegion
              ? previous.overrides
              : {}),

            [slotNumber]: !selectedSlots.includes(slotNumber)
          }
        };
      });

      setPurchasePreview(null);
      if (workspaceReadOnly) {
        onWorkspaceSelectionChange?.();
      }
    }
      
    /**
     * Loads the Titan slot configuration, available component definitions,
     * and the authenticated player's saved Titan components.
     *
     * The database provides two separate types of information:
     * - titan_slot_reference defines the physical slots, their supported
     *   component types, and their default equipment.
     * - core_upgrade_cost_reference defines the available components,
     *   including their costs and unlock requirements.
     *
     * Player equipment takes precedence over slot defaults. An explicitly
     * saved NULL represents an empty slot and must remain NULL.
     *
     * The effect reloads when the authenticated user changes.
     * The cancellation flag prevents stale requests from updating state
     * after the component unmounts or the user changes.
     */
    useEffect(() => {
      let cancelled = false
    
      async function loadTitanComponents() {
        setLoading(true)
        setError('')
    
        try {

          /**
          * GUEST MODE
          *
          * Load only public configuration.
          *
          * Equipment and resources already exist in workspaceModel.
          * Never request player_titan_components without a signed-in
          * account.
          */
          if (workspaceReadOnly) {

            const [slotResult, referenceResult] = await Promise.all([
              supabase
                .from('titan_slot_reference')
                .select('*')
                .order('slot_number'),

              supabase
                .from('core_upgrade_cost_reference')
                .select('*')
                .order('core_upgrade_id')
            ])

            if (cancelled) return

            if (slotResult.error || referenceResult.error) {
              throw (
                slotResult.error ??
                referenceResult.error ??
                new Error('Unable to load Titan definitions.')
              )
            }

            const publicSlots =
              (slotResult.data ?? []) as TitanSlotDefinition[]

            const publicUpgrades =
              (referenceResult.data ?? []) as UpgradeDefinition[]

            /**
            * Require a complete reference configuration.
            * Do not replace missing definitions with hardcoded values.
            */
            if (
              publicSlots.length !== 7 ||
              publicUpgrades.length === 0
            ) {
              throw new Error(
                'Incomplete public Titan configuration.'
              )
            }

            setSlotDefinitions(publicSlots)
            setDefinitions(publicUpgrades)

            /**
            * Guest equipment is read directly from workspaceModel
            * through displaySlots. There is no local database state
            * to initialize and no write operation.
            */
            return
          }

          /**
          * AUTHENTICATED MODE
          *
          * The existing three-query initialization below remains
          * unchanged.
          */
          if (!userId) {
            throw new Error('Authenticated Titan user ID is missing.')
          }

          /**
           * Load all three datasets concurrently because the requests
           * are independent. Process the results together to ensure
           * the displayed slots use matching reference definitions.
           */
          const [
            slotResult,
            referenceResult,
            playerResult
          ] = await Promise.all([
            supabase
              .from('titan_slot_reference')
              .select('*')
              .order('slot_number'),
    
            supabase
              .from('core_upgrade_cost_reference')
              .select('*')
              .order('core_upgrade_id'),
    
            supabase
              .from('player_titan_components')
              .select('slot_number, core_upgrade_id, current_level')
              .eq('user_id', userId)
          ])
    
          if (cancelled) return
    
          /**
           * Stop initialization if any required dataset fails.
           * Partial configuration could produce incorrect equipment,
           * misleading costs, or invalid purchase calculations.
           */
          const loadError =
            slotResult.error ??
            referenceResult.error ??
            playerResult.error
    
          if (loadError) {
            throw loadError
          }
    
          const slotReferenceData =
            (slotResult.data ?? []) as TitanSlotDefinition[]
    
          const upgradeReferenceData =
            (referenceResult.data ?? []) as UpgradeDefinition[]
    
          /**
           * Build a lookup of saved components by their physical slot.
           * This avoids repeatedly searching the player data while
           * constructing the panel's seven component slots.
           */
          const savedSlots = new Map(
            (playerResult.data ?? []).map(row => [
              row.slot_number,
              row
            ])
          )
    
          /**
           * Initialize each slot from its saved state when present.
           *
           * An existing row containing core_upgrade_id = NULL means
           * the player intentionally left that slot empty.
           *
           * Only slots without a saved row use their database default.
           */
          const initialSlots: ComponentSlot[] =
            slotReferenceData.map(config => {
              const saved = savedSlots.get(config.slot_number)
    
              return {
                slot_number: config.slot_number,
                core_upgrade_id: saved
                  ? saved.core_upgrade_id
                  : config.default_core_upgrade_id,
                current_level: saved?.current_level ?? 0
              }
            })
    
          setSlotDefinitions(slotReferenceData)
          setDefinitions(upgradeReferenceData)
          setSlots(initialSlots)
    
        } catch (err) {
          if (cancelled) return
    
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load Titan components.'
          )
    
        } finally {
          if (!cancelled) {
            setLoading(false)
          }
        }
      }
    
      void loadTitanComponents()
    
      return () => {
        cancelled = true
      }
    }, [userId, workspaceReadOnly])

  function updateSlot(
    slotNumber: number,
    changes: Partial<ComponentSlot>
  ) {
    setPurchasePreview(null)
    setSlots(current =>
      current.map(slot =>
        slot.slot_number === slotNumber
          ? { ...slot, ...changes }
          : slot
      )
    )
    setMessage('')
  }

  async function saveSlot(slot: ComponentSlot) {
    // Guest mode never saves directly to player tables.
    if (
      workspaceReadOnly ||
      !userId ||
      !writeGuard ||
      savingSlot !== null
    ) {
      return
    }   
    /**
     * Resolve the slot's configuration and currently selected component.
     *
     * Slot rules come from titan_slot_reference rather than
     * relying on hard-coded slot numbers.
     */
    const config = slotDefinitions.find(
      item => item.slot_number === slot.slot_number
    )
    
    const definition = definitions.find(
      item => item.core_upgrade_id === slot.core_upgrade_id
    )
    
    /**
     * Utility slots may legitimately be empty.
     *
     * The player can leave utilities unequipped before unlocking them
     * or deliberately remove an equipped utility later.
     *
     * Empty slots must have level 0 and are exempt from the normal
     * component compatibility and unlock checks.
     */
    const isEmptyUtility =
      config?.component_type === 'Utility' &&
      slot.core_upgrade_id === null
    
    /**
     * Reject invalid component configurations before writing to Supabase.
     *
     * Equipped components must:
     * - Match the physical slot's supported component type.
     * - Meet the required sector unlock.
     * - Have a valid non-negative integer level.
     *
     * Empty utility slots are permitted only at level 0.
     */

    if (
      !config ||
      !Number.isSafeInteger(slot.current_level) ||
      slot.current_level < 0 ||
      slot.current_level > 2147483647 ||
      (isEmptyUtility && slot.current_level !== 0) ||
      (!isEmptyUtility && (
        !definition ||
        highestSector < definition.sector_unlock ||
        definition.component_type !== config.component_type
      ))
    ) {
      setMessage('Invalid component configuration or level.')
      return
    }
    
    /**
     * Each utility component may only be equipped once.
     *
     * Both utility slots are interchangeable, but the player cannot
     * equip two copies of the same utility.
     *
     * Empty slots are ignored because multiple empty utility slots
     * are valid.
     *
     * Determine utility slots from their reference definitions rather
     * than assuming they always occupy slots 6 and 7.
     */
    if (
      config.component_type === 'Utility' &&
      slot.core_upgrade_id !== null &&
      slots.some(other =>
        other.slot_number !== slot.slot_number &&
        slotDefinitions.some(otherConfig =>
          otherConfig.slot_number === other.slot_number &&
          otherConfig.component_type === 'Utility'
        ) &&
        other.core_upgrade_id === slot.core_upgrade_id
      )
    ) {
      setMessage('Utilities must be unique.')
      return
    }
    

    if (!writeGuard.begin()) {
      setMessage('Another save is in progress.')
      return
    }

    setSavingSlot(slot.slot_number)
    setMessage('')

    try {
      const { error } = await supabase.rpc(
        "save_player_titan_layout_with_revision",
        {
          p_slots: [
            {
              slot_number: slot.slot_number,
              core_upgrade_id: slot.core_upgrade_id,
              current_level: slot.current_level
            }
          ]
        }
      );
      setMessage(
        error
          ? `Save failed: ${error.message}`
          : `${config.slot_name} saved.`
      )
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : 'Save failed.'
      )
    } finally {
      setSavingSlot(null)
      writeGuard.end()
    }
  }
  
  function previewPurchases() {
    setMessage('')
    setPurchasePreview(null)
  
    if (
      selectedSlots.length === 0 ||
      resourcesLoading ||
      resourcesError
    ) {
      return
    }
  
    try {
      // Capture a single point in time for all balances.
      const snapshotTime = nowMs
  
      const balances: Record<number, string> = {}
  
      for (const resource of resources) {
        const amount = calculateCurrentAmountExact(
          resource.resource_amt,
          getEffectiveGainRate(resource),
          resource.last_update,
          snapshotTime
        )
  
        if (amount === null) {
          throw new Error(
            `Invalid balance: ${resource.resource_name}`
          )
        }
  
        balances[resource.resource_type_id] = amount
      }
  
      const items: PurchaseItem[] = []
  
      for (const slot of slots) {
        if (!selectedSlots.includes(slot.slot_number)) {
          continue
        }
  
        const definition = definitions.find(
          item => item.core_upgrade_id === slot.core_upgrade_id
        )
  
        // Empty slots cannot participate in purchase simulations.
        // Equipped components must also exist and be unlocked.
        if (
          slot.core_upgrade_id === null ||
          !definition ||
          highestSector < definition.sector_unlock
        ) {
          throw new Error(
            `Invalid or locked component in slot ${slot.slot_number}`
          )
        }
        
  
        items.push({
          id: String(slot.slot_number),
          expectedUpgradeId: slot.core_upgrade_id,
          name: `${definition.core_upgrade_name} (Slot ${slot.slot_number})`,
          currentLevel: slot.current_level,
          baseCost: String(definition.base_cost),
          scale: String(definition.scale),
          resourceIds: [definition.resource_type_id],
          requestedLevels: AFFORDABLE_LEVEL_LIMIT
        })
      }
  
      const result = simulatePurchases(items, balances)
  
      setPurchasePreview(result)
      setPreviewRevision(resourceRevision)
  
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to simulate purchases.'
      )
    }
  }
  
  async function applyPreview() {
    // Guest purchases will use applySimulation in a later stage.
    // Do not invoke authenticated purchase RPCs for guests.
    if (workspaceReadOnly || !onApplyPurchases) {
      return
    }
    if (
      purchasePreview === null ||
      purchasePreview.totalLevelsBought === 0 ||
      previewRevision !== resourceRevision ||
      resourcesLoading ||
      resourcesError
    ) {
      return
    }
  
    setMessage('')
  
    try {

      /**
       * Apply purchases using the same Titan configuration
       * from which the preview was generated.
       *
       * The application saves all component slots before executing
       * the purchase, including empty utilities represented by NULL.
       *
       * A copied layout prevents later local state mutations from
       * modifying the submitted configuration.
       */
      const titanLayout = slots.map(slot => ({
        slot_number: slot.slot_number,
        core_upgrade_id: slot.core_upgrade_id,
        current_level: slot.current_level
      }))

      const result = await onApplyPurchases(
        'titan',
        purchasePreview,
        titanLayout
      )
  
      setSlots(previous =>
        previous.map(slot => ({
          ...slot,
          current_level:
            result.levels[String(slot.slot_number)] ??
            slot.current_level
        }))
      )
  
      setPurchasePreview(null)
  
      setMessage(
        `${result.total_levels_bought} levels purchased successfully.`
      )
  
    } catch (error) {
      setMessage(
        error instanceof Error
          ? `Purchase failed: ${error.message}`
          : 'Purchase failed.'
      )
    }
  }
  
  
  if (loading) return <p>Loading Titan components...</p>

  if (error) {
    return <p role="alert" className="text-red-400">{error}</p>
  }


  return (
    <section className="rounded-xl border border-slate-800
      bg-[#111827] p-6">

      <h3 className="mb-2 text-lg font-semibold text-white">
        Titan Cores & Utilities
      </h3>

      <p className="mb-5 text-sm text-slate-400">
        Configure component levels and weapon slots.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-300 text-left text-sm">
          <thead className="border-b border-slate-700 text-slate-400">
            <tr>
              <th colSpan={4}></th>

              <th colSpan={3}
                className="pb-2 text-center text-cyan-400">
                Next Level
              </th>

              <th colSpan={4}
                className="pb-2 text-center text-cyan-400
                  border-l border-slate-600">
                Next Milestone
              </th>

              <th></th>
            </tr>

            <tr>
              <th className="pb-3 pr-4 text-center">
                <BuySelectionToggle
                  panelName="Titan"
                  eligibleCount={eligibleSlots.length}
                  selectedCount={selectedSlots.length}
                  disabled={savingSlot !== null || (workspaceReadOnly && !onWorkspacePreviewPurchases)}
                  onToggle={toggleAllSlots}
                />
              </th>
              <th className="pb-3">Slot</th>
              <th className="pb-3">Component</th>
              <th className="pb-3">Level</th>

              <th className="pb-3 text-right">Cost</th>
              <th className="pb-3 text-right">Remaining</th>
              <th className="pb-3 pr-4 text-right">Time to Afford</th>

              <th className="pb-3 text-right border-l border-slate-600">Level</th>
              <th className="pb-3 text-right">Total Cost</th>
              <th className="pb-3 text-right">Remaining</th>
              <th className="pb-3 text-right">Time to Afford</th>

              <th className="pb-3"></th>
            </tr>
          </thead>       

          <tbody>
            {displaySlots.map(slot => {
              const config = slotDefinitions.find(
                item => item.slot_number === slot.slot_number
              )!
 
              /**
               * Determine which components can be selected for this slot.
               *
               * A component must match the slot's supported type and meet
               * its sector unlock requirement.
               *
               * Utility slots are interchangeable, but a utility already
               * equipped in another slot cannot be selected again.
               *
               * The current slot's selection is not considered a duplicate.
               * This ensures an existing selection remains available.
               */
              const availableComponents = definitions.filter(item =>
                item.component_type === config.component_type &&
                highestSector >= item.sector_unlock &&
                (
                  config.component_type !== 'Utility' ||
                  !displaySlots.some(other =>
                    other.slot_number !== slot.slot_number &&
                    slotDefinitions.some(otherConfig =>
                      otherConfig.slot_number === other.slot_number &&
                      otherConfig.component_type === 'Utility'
                    ) &&
                    other.core_upgrade_id === item.core_upgrade_id
                  )
                )
              )
            
              const configurable =
                config.component_type === 'Weapon' ||
                config.component_type === 'Utility'

              const definition = definitions.find(
                item =>
                  item.core_upgrade_id === slot.core_upgrade_id
              )

              const locked = definition
                ? highestSector < definition.sector_unlock
                : false

                
                const validLevel =
                  Number.isSafeInteger(slot.current_level) &&
                  slot.current_level >= 0 &&
                  slot.current_level <= 2147483647
                
                const nextCost = definition && !locked && validLevel
                  ? calculateNextLevelCost(
                      String(definition.base_cost),
                      String(definition.scale),
                      slot.current_level
                    )
                  : null
                
                const resource = resources.find(
                  item => item.resource_type_id === definition?.resource_type_id
                )
                
                const currentAmount = resource
                  ? calculateCurrentAmountExact(
                      resource.resource_amt,
                      getEffectiveGainRate(resource),
                      resource.last_update,
                      nowMs
                    )
                  : null
                                 
                const affordableLevels =
                  definition &&
                  !locked &&
                  validLevel &&
                  currentAmount !== null
                    ? calculateAffordableLevels(
                        String(definition.base_cost),
                        String(definition.scale),
                        slot.current_level,
                        currentAmount
                        )
                    : null
                      
                const affordability = resource && nextCost !== null
                  ? calculateTimeToAfford(
                      currentAmount,
                      getEffectiveGainRate(resource),
                      nextCost
                    )
                  : null
                
                const nextMilestone =
                  definition &&
                  !locked &&
                  validLevel &&
                  Array.isArray(definition.milestone_levels)
                    ? calculateNextMilestone(
                        slot.current_level,
                        definition.milestone_levels
                      )
                    : null

                const milestoneMaxed =
                  definition &&
                  !locked &&
                  validLevel &&
                  Array.isArray(definition.milestone_levels) &&
                  nextMilestone === null

                const milestoneCost =
                  definition && nextMilestone !== null
                    ? calculateCostToLevel(
                        String(definition.base_cost),
                        String(definition.scale),
                        slot.current_level,
                        nextMilestone
                      )
                    : null

                const milestoneAffordability =
                  resource && milestoneCost !== null
                    ? calculateTimeToAfford(
                        currentAmount,
                        getEffectiveGainRate(resource),
                        milestoneCost
                      )
                    : null
  
              return (
                <tr key={slot.slot_number}
                  className="border-b border-slate-800">

              {/* Purchase Selection */}
                <td className="py-3 pr-4 text-center">
                  <input
                    type="checkbox"
                    checked={selectedSlots.includes(slot.slot_number)}
                    disabled={
                      // Guest selection requires the workspace callback.
                      (workspaceReadOnly &&
                        !onWorkspacePreviewPurchases) ||

                      // Empty utilities cannot purchase upgrades.
                      !eligibleSlots.includes(slot.slot_number) ||

                      // Only valid, unlocked components are eligible.
                      locked ||
                      !validLevel ||
                      savingSlot !== null
                    }
                    onChange={() => toggleSlot(slot.slot_number)}
                    aria-label={`Select ${config.slot_name} for purchase`}
                    className="h-4 w-4 cursor-pointer
                      accent-cyan-500 disabled:opacity-40"
                  />
                </td>

              {/* Slot Name  */}       
                  <td className="py-3 pr-4 text-slate-400">
                    {config.slot_name}
                  </td>
              
              {/* Component Dropdown */}       
                    <td className="py-3 pr-4">
                    {configurable ? (

                    <select
                      /**
                       * React select values use strings.
                       * An empty string represents a NULL component ID.
                       */
                      value={slot.core_upgrade_id ?? ''}
                      disabled={
                        savingSlot !== null ||
                        (workspaceReadOnly && !onWorkspaceEquipmentChange)
                      }                      
                      onChange={event => {
                        const value = event.target.value;

                        // An empty selection represents an unequipped utility.
                        const componentId =
                          value === "" ? null : Number(value);

                        if (workspaceReadOnly) {
                          /**
                          * Guest equipment is managed by PlayerWorkspace.
                          *
                          * The parent validates the requested selection
                          * and produces an updated simulated snapshot.
                          */
                          onWorkspaceEquipmentChange?.(
                            slot.slot_number,
                            componentId
                          );
                        } else {
                          /**
                          * Preserve the existing authenticated behaviour.
                          */
                          updateSlot(slot.slot_number, {
                            core_upgrade_id: componentId,
                            current_level:
                              componentId === null ? 0 : slot.current_level
                          });
                        }
                      }}
                      className="rounded-md border border-slate-700
                        bg-slate-900 px-3 py-2 text-white"
                    >
                      {/* Utility slots can be left unequipped. */}
                      {config.component_type === 'Utility' && (
                        <option value="">Empty</option>
                      )}

                      {/* Only compatible, unlocked components are offered. */}
                      {availableComponents.map(component => (
                        <option
                          key={component.core_upgrade_id}
                          value={component.core_upgrade_id}
                        >
                          {component.core_upgrade_name}
                        </option>
                      ))}
                    </select>
                    ) : (
                      <span className="text-white">
                        {/* Show the component name or an empty-slot placeholder. */}
                        {definition?.core_upgrade_name ?? 'Empty'}
                      </span>
                    )}
                  </td>
              
              {/* Current Level  */}       
                    <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={slot.current_level}
                        disabled={
                          // Empty slots cannot have component levels.
                          slot.core_upgrade_id === null ||

                          // Prevent edits during an authenticated save.
                          savingSlot !== null ||

                          // Locked components cannot be edited.
                          locked ||

                          // Guest editing requires the workspace callback.
                          (workspaceReadOnly && !onWorkspaceLevelChange)
                        }
                        onFocus={e => e.currentTarget.select()}
                        onChange={event => {
                          const level = Number(event.target.value)

                          /**
                          * Reject invalid levels before changing state.
                          * Match the existing database level bounds.
                          */
                          if (
                            !Number.isSafeInteger(level) ||
                            level < 0 ||
                            level > 2147483647
                          ) {
                            return
                          }

                          if (workspaceReadOnly) {
                            /**
                            * Guest mode updates the simulated workspace.
                            * No Supabase persistence is involved.
                            */
                            onWorkspaceLevelChange?.(
                              slot.slot_number,
                              level
                            )
                          } else {
                            /**
                            * Authenticated mode retains its existing local
                            * editing behaviour.
                            */
                            updateSlot(slot.slot_number, {
                              current_level: level
                            })
                          }
                        }}
                        className="w-24 rounded-md border
                          border-slate-700 bg-slate-900 px-3 py-2
                          text-white"
                      />
              
              {/* Available Levels */}
                      {affordableLevels !== null && (
                        <span
                          className={`min-w-10 font-mono text-sm ${
                            affordableLevels > 0
                              ? 'text-green-400'
                              : 'text-slate-500'
                          }`}
                          title="Additional levels currently affordable"
                        >
                          {affordableLevels >= AFFORDABLE_LEVEL_LIMIT
                            ? `${AFFORDABLE_LEVEL_LIMIT}+`
                            : `+${affordableLevels}`}
                        </span>
                      )}
                    </div>
                  </td>

                {/* Next Level Cost */}           
                  <td className="py-3 text-right font-mono text-cyan-400">
                    {locked
                      ? `Unlocks at sector ${definition?.sector_unlock}`
                      : !validLevel
                        ? 'Invalid level'
                        : nextCost !== null
                          ? (
                            <>
                              <span className="inline-flex items-center justify-end gap-2">
                                {formatScientific(nextCost)}

                                {resource?.resource_name &&
                                getResourceImageSrc(resource.resource_name) && (
                                  <img
                                    src={getResourceImageSrc(resource.resource_name)}
                                    alt={resource.resource_name}
                                    className="h-5 w-5 shrink-0 object-contain"
                                  />
                              )}
                              </span>                           
                            </>
                          )
                          : 'Unavailable'}
                  </td>

                {/* Remaining */}  
                    <td className="py-3 pl-4 text-right">
                      <AffordabilityProgress
                        currentAmount={currentAmount}
                        targetCost={nextCost}
                        resourceName={resource?.resource_name}
                        gainActive={resource?.gain_active}
                      />
                    </td>
                
                {/* Time to Afford */}      
                    <td className={`py-3 pl-4 pr-4 text-right font-mono ${
                    affordability?.status === 'ready'
                      ? 'text-green-400'
                      : 'text-slate-300'
                  }`}>
                    {locked
                      ? 'Locked'
                      : resourcesLoading
                        ? 'Loading...'
                        : resourcesError
                          ? 'Resource error'
                          : affordability
                            ? formatTimeToAfford(affordability)
                            : 'Unavailable'}
                  </td>
                
                {/* MIILESTONE - Next Level  */}      
                  <td className="py-3 pl-4 text-right font-mono text-white
                    border-l border-slate-600">
                    {milestoneMaxed
                      ? 'Maxed'
                      : nextMilestone ?? '—'}
                  </td>
                
                {/* MIILESTONE - Level Cost  */}  
                  <td className="py-3 pl-4 text-right font-mono text-cyan-400">
                    {milestoneCost !== null
                      ? formatScientific(milestoneCost)
                      : '—'}
                  </td>
                
                {/* MIILESTONE - Remaining */}  
                  <td className="py-3 pl-4 text-right">
                    <AffordabilityProgress
                      currentAmount={currentAmount}
                      targetCost={milestoneCost}
                      resourceName={resource?.resource_name}
                      gainActive={resource?.gain_active}
                    />
                  </td>
                
                {/* MIILESTONE - Time to Afford  */}  
                  <td className={`py-3 pl-4 text-right font-mono ${
                    milestoneAffordability?.status === 'ready'
                      ? 'text-green-400'
                      : 'text-slate-300'
                  }`}>
                    {milestoneAffordability
                      ? formatTimeToAfford(milestoneAffordability)
                      : '—'}
                  </td>
                
                {/* Save Button */}  
                  <td className="py-3 pl-4 text-right">
                    <button
                      type="button"
                      disabled={
                        workspaceReadOnly ||
                        savingSlot !== null || 
                        locked}
                      onClick={() => void saveSlot(slot)}
                      className="rounded-md bg-cyan-500 px-4 py-2
                        font-medium text-slate-950
                        hover:bg-cyan-400 disabled:opacity-50"
                    >
                      {savingSlot === slot.slot_number
                        ? 'Saving...'
                        : 'Save'}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      
      <div className="mt-5 flex items-center gap-4">
        <button
          type="button"
          disabled={
            selectedSlots.length === 0 ||
            resourcesLoading ||
            !!resourcesError ||
            savingSlot !== null ||
            (workspaceReadOnly &&
              !onWorkspacePreviewPurchases)
          }
          onClick={() => {
            if (workspaceReadOnly) {
              // Guest previews use the simulated workspace.
              onWorkspacePreviewPurchases?.(
                selectedSlots,
                Date.now()
              );
              } else {
              // Preserve existing authenticated calculations.
              previewPurchases();
            }
          }}
          className="rounded-md bg-cyan-500 px-4 py-2
            font-medium text-slate-950
            hover:bg-cyan-400 disabled:opacity-50"
        >
          Preview Max Purchases
        </button>
        
        {!workspaceReadOnly &&
          purchasePreview !== null &&
          previewRevision === resourceRevision && (
            <PurchasePreview
              preview={purchasePreview}
              resources={resources}
              onClose={() => setPurchasePreview(null)}
              onApply={() => void applyPreview()}
            />
        )}

        {/*
        * Guest purchase preview.
        *
        * Calculation and application are owned by PlayerWorkspace.
        * This component only presents the results and forwards
        * the user's Apply or Close action.
        */}
        {workspaceReadOnly &&
          workspacePurchasePreview !== null &&
          workspacePurchasePreview !== undefined && (
            <PurchasePreview
              preview={workspacePurchasePreview}
              resources={resources}
              onClose={() => onWorkspaceClosePreview?.()}
              onApply={() => onWorkspaceApplyPurchase?.()}
            />
        )}

        <span className="text-sm text-slate-400">
          {selectedSlots.length} selected
        </span>
      </div>

      <p role="status" className="mt-4 text-sm text-slate-400">
        {message}
      </p>

      {/* Guest simulation feedback, owned by PlayerWorkspace. */}
      {workspaceReadOnly && workspaceStatusMessage && (
        <p role="status" className="mt-3 text-sm text-green-400">
          {workspaceStatusMessage}
        </p>
      )}

      {workspaceReadOnly && workspaceErrorMessage && (
        <p role="alert" className="mt-3 text-sm text-red-400">
          {workspaceErrorMessage}
        </p>
      )}

    </section>
  )
}
