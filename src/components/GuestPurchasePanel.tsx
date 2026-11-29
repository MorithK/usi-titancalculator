
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { usePlayerWorkspace } from "@/hooks/usePlayerWorkspace";
import type { PlayerSnapshot } from "@/types/playerWorkspace";
import { formatScientific } from "@/utils/resourceMath";

import type { PurchaseSimulation } from
  "@/utils/purchaseMath";

import {
  loadPublicPurchaseDefinitions,
  buildWorkspacePurchasePreview,
  type WorkspacePurchaseDefinitions
} from "@/lib/workspace/workspacePurchasePreview";

import { applyWorkspacePurchase } from "@/lib/workspace/applyWorkspacePurchase";
import { buildTitanPanelModel } from "@/lib/workspace/titanPanelModel";
import TitanComponentsPanel from "@/components/TitanComponentsPanel";
import { getResourceImageSrc } from '../utils/resourceImages'

/**
 * Records the preview and the exact simulated snapshot
 * from which the preview was calculated.
 *
 * The snapshot reference lets us detect when an earlier
 * preview is no longer valid.
 */
interface GuestPurchasePreview {
  source: PlayerSnapshot;
  result: PurchaseSimulation;
}

/**
 * A purchase submitted to the workspace.
 *
 * The target is the exact snapshot that should become
 * active after React processes the simulation update.
 *
 * We only report success when the current simulated
 * snapshot is this target object.
 */
interface PendingGuestPurchase {
  source: PlayerSnapshot;
  target: PlayerSnapshot;
  levelsBought: number;
}

/**
 * Provides a temporary guest-only purchase interface.
 *
 * All prices come from public reference definitions.
 * All player balances and levels come from PlayerWorkspace.
 *
 * No authenticated data or database writes are used.
 */
export default function GuestPurchasePanel() {

  const {
    workspace,
    applySimulation
  } = usePlayerWorkspace();

  // Public reference definitions used for purchase costs.
  const [definitions, setDefinitions] =
    useState<WorkspacePurchaseDefinitions | null>(null);

  // Titan slot selected for the next purchase.
  const [selectedSlot, setSelectedSlot] = useState(1);

  // The currently calculated purchase preview.
  const [purchasePreview, setPurchasePreview] =
    useState<GuestPurchasePreview | null>(null);
    
  // Tracks a submitted purchase until its result is visible.
  const [pendingPurchase, setPendingPurchase] =
    useState<PendingGuestPurchase | null>(null);
    
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  /**
   * Load the public upgrade definitions once.
   *
   * The cancellation guard prevents updating state
   * after the component has been unmounted.
   */
  useEffect(() => {

    let cancelled = false;

    void loadPublicPurchaseDefinitions()
      .then(result => {

        if (cancelled) return;

        setDefinitions(result);
        setLoading(false);
      })
      .catch(err => {

        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load upgrade definitions."
        );

        setLoading(false);
      });

    return () => {
      cancelled = true;
    };

  }, []);

  // Read the current simulated snapshot.
  const snapshot = workspace?.simulatedState ?? null;

  /**
   * The guest Titan model combines:
   * - Equipment and resources from simulatedState.
   * - Physical slot definitions from public reference data.
   *
   * No private player tables are queried.
   */
  const titanModel =
    snapshot && definitions
      ? buildTitanPanelModel(
          snapshot,
          definitions.titanSlots
        )
      : null;
  
  /**
  * Applies a manual Titan level edit to the guest workspace.
  *
  * The imported baseline is never modified.
  * Resource balances are not deducted by manual edits:
  * this is a simulation adjustment, not a purchase.
  *
  * The functional updater ensures the operation uses the
  * latest simulated snapshot.
  */
  function handleWorkspaceLevelChange(
    slotNumber: number,
    level: number
  ) {
    if (
      !Number.isSafeInteger(level) ||
      level < 0 ||
      level > 2147483647
    ) {
      return;
    }

      // An existing purchase preview is now potentially stale.
      setPurchasePreview(null);
      setPendingPurchase(null);
      setError(null);
      setMessage(null);

      applySimulation(current => {
        const component = current.titanComponents.find(
          item => item.slotNumber === slotNumber
        );

        // Do not create equipment in an empty utility slot.
        if (!component || component.level === level) {
          return current;
        }

        return {
          ...current,
          titanComponents: current.titanComponents.map(item =>
            item.slotNumber === slotNumber
              ? { ...item, level }
              : item
          )
        };
      });
    }

  /**
  * Changes equipment in the simulated Titan loadout.
  *
  * This operation:
  * - Does not modify the imported baseline.
  * - Does not read or write private Supabase data.
  * - Validates physical slot compatibility.
  * - Enforces current-run unlock requirements.
  * - Prevents duplicate utilities.
  * - Resets a newly selected component to level zero.
  */
  function handleWorkspaceEquipmentChange(
    slotNumber: number,
    componentId: number | null
  ) {
    if (!definitions) return;

    const slotDefinition = definitions.titanSlots.find(
      slot => slot.slot_number === slotNumber
    );

    if (!slotDefinition) return;

    /**
    * An empty selection is permitted for utility slots only.
    */
    if (
      componentId === null &&
      slotDefinition.component_type !== "Utility"
    ) {
      return;
    }

    /**
    * Resolve the selected component using public reference data.
    */
    const selectedDefinition =
      componentId === null
        ? null
        : definitions.titan.find(
            item => item.core_upgrade_id === componentId
          );

    if (componentId !== null && !selectedDefinition) {
      return;
    }

    /**
    * Verify compatibility with the physical slot.
    */
    if (
      selectedDefinition &&
      selectedDefinition.component_type !==
        slotDefinition.component_type
    ) {
      return;
    }

    // Clear previews tied to the previous equipment layout.
    setPurchasePreview(null);
    setPendingPurchase(null);
    setError(null);
    setMessage(null);

    applySimulation(current => {

      /**
      * Unlock eligibility is determined by this run's
      * Surface progression, not historical progress.
      */
      const surface = current.progression.regions.find(
        region => region.regionId === 1
      );

      if (
        !surface ||
        (selectedDefinition &&
          surface.currentRunHighest <
            selectedDefinition.sector_unlock)
      ) {
        return current;
      }

      const existing = current.titanComponents.find(
        item => item.slotNumber === slotNumber
      );

      // An unchanged selection is not a simulation change.
      if (
        (existing?.coreUpgradeId ?? null) === componentId
      ) {
        return current;
      }

      /**
      * A utility can appear in only one physical slot.
      */
      if (
        componentId !== null &&
        slotDefinition.component_type === "Utility" &&
        current.titanComponents.some(
          item =>
            item.slotNumber !== slotNumber &&
            item.coreUpgradeId === componentId
        )
      ) {
        return current;
      }

      /**
      * Remove the previous component from this slot.
      *
      * An empty utility is represented by the absence
      * of an equipped-component record.
      */
      const remaining = current.titanComponents.filter(
        item => item.slotNumber !== slotNumber
      );

      if (componentId === null) {
        return {
          ...current,
          titanComponents: remaining
        };
      }

      if (
        !selectedDefinition?.game_upgrade_prefix ||
        !selectedDefinition.game_component_id
      ) {
        return current;
      }

      /**
      * Game save keys use zero-based physical slot indices.
      *
      * The component's reference prefix identifies the
      * upgrade, and slotNumber - 1 identifies its position.
      */
      const gameSaveKey =
        selectedDefinition.game_upgrade_prefix +
        String(slotNumber - 1);

      return {
        ...current,
        titanComponents: [
          ...remaining,
          {
            slotNumber,
            coreUpgradeId: componentId,
            name: selectedDefinition.core_upgrade_name,
            level: 0,
            gameSaveKey
          }
        ].sort(
          (a, b) => a.slotNumber - b.slotNumber
        )
      };
    });
  }

  /**
   * A preview is valid only while the exact simulated
   * snapshot that produced it is still active.
   *
   * Region changes, purchases, resets and new imports
   * replace the simulated snapshot object.
   *
   * A stale preview therefore becomes unavailable
   * without needing to modify state in an effect.
   */
  const activePreview =
    snapshot !== null &&
    purchasePreview?.source === snapshot
      ? purchasePreview.result
      : null;
      
  /*
  * Determine what happened to the submitted purchase.
  *
  * Accepted:
  * The workspace now contains our calculated target.
  *
  * Pending:
  * React still exposes the original source snapshot.
  *
  * Rejected:
  * Some other snapshot became active instead.
  *
  * This is derived from actual workspace state, not
  * from a promise that React has scheduled an update.
  */
  const purchaseStatus =
    pendingPurchase === null
      ? null
      : snapshot === pendingPurchase.target
        ? "accepted"
        : snapshot === pendingPurchase.source
          ? "pending"
          : "rejected";
      
  /**
   * Generate a purchase preview using real game costs.
   *
   * Initially, we request one level in one Titan slot.
   */
  function handlePreview() {

    if (!snapshot || !definitions) return;
    // A new preview clears the previous purchase confirmation.
    setPendingPurchase(null);
    setError(null);
    setMessage(null);
    setPurchasePreview(null);

    try {

      const result = buildWorkspacePurchasePreview(
        snapshot,
        definitions,
        "titan",
        [selectedSlot],
        1
      );

      setPurchasePreview({
        source: snapshot,
        result
      });

      if (result.totalLevelsBought === 0) {
        setMessage(
          "Insufficient resources to purchase this level."
        );
      }

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "Unable to preview purchase."
      );
    }
  }
  
  /**
  * Calculates maximum affordable Titan purchases for
  * the slots selected in the shared Titan panel.
  *
  * Costs, balances and upgrade levels are taken from
  * the current simulated workspace and public game
  * definitions.
  *
  * No resources are deducted during preview.
  */
  function handleWorkspacePurchasePreview(
    selectedSlotNumbers: number[]
  ) {
    if (!snapshot || !definitions) return;

    setPurchasePreview(null);
    setPendingPurchase(null);
    setError(null);
    setMessage(null);

    try {
      /**
      * Request up to the maximum supported number of
      * levels for every selected component.
      *
      * The existing simulator determines how many are
      * actually affordable.
      */
      const result = buildWorkspacePurchasePreview(
        snapshot,
        definitions,
        "titan",
        selectedSlotNumbers,
        1000
      );

      /**
      * Store the exact snapshot used to calculate
      * the result, allowing stale previews to be
      * rejected after another workspace operation.
      */
      setPurchasePreview({
        source: snapshot,
        result
      });

      if (result.totalLevelsBought === 0) {
        setMessage(
          "Insufficient resources for the selected upgrades."
        );
      }

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to preview Titan purchases."
      );
    }
  }

  /**
   * Requests a simulated Titan purchase.
   *
   * The existing purchase calculator validates costs,
   * balances, equipment IDs and upgrade levels.
   *
   * The workspace update is conditional: it is accepted
   * only if the source snapshot is still current.
   *
   * Success is NOT reported here. The UI confirms
   * acceptance after observing the resulting snapshot.
   */
  function handleApply() {
  
    if (
      !workspace ||
      !activePreview ||
      !purchasePreview ||
      activePreview.totalLevelsBought === 0 ||
      pendingPurchase !== null
    ) {
      return;
    }
  
    setError(null);
    setMessage(null);
  
    try {
  
      // Calculate and validate the purchase result.
      const updatedSnapshot = applyWorkspacePurchase(
        workspace.simulatedState,
        "titan",
        activePreview
      );
  
      // Remember exactly which state was used.
      const sourceSnapshot = purchasePreview.source;
  
      /*
       * Record the intended result before asking React
       * to update the shared workspace.
       *
       * This lets the UI confirm the actual outcome.
       */
      setPendingPurchase({
        source: sourceSnapshot,
        target: updatedSnapshot,
        levelsBought: activePreview.totalLevelsBought
      });
  
      /*
       * Apply only if the active snapshot still matches
       * the snapshot used to calculate this preview.
       *
       * If not, return the current snapshot unchanged.
       * updateSimulation() now treats that as a no-op.
       */
      applySimulation(current =>
        current === sourceSnapshot
          ? updatedSnapshot
          : current
      );
  
      // The submitted preview can no longer be reused.
      setPurchasePreview(null);
  
    } catch (err) {
  
      setError(
        err instanceof Error
          ? err.message
          : "Unable to apply simulated purchase."
      );
    }
  }
  
  if (!snapshot) return null;

  if (loading) {
    return (
      <p className="text-sm text-slate-400">
        Loading purchase definitions...
      </p>
    );
  }

  if (!definitions) {
    return (
      <p role="alert" className="text-sm text-red-400">
        {error ?? "Purchase definitions are unavailable."}
      </p>
    );
  }

  // Find the component selected by the player.
  const selectedComponent = snapshot.titanComponents.find(
    component => component.slotNumber === selectedSlot
  );

  // Find its actual price definition.
  const selectedDefinition = definitions.titan.find(
    definition =>
      definition.core_upgrade_id ===
      selectedComponent?.coreUpgradeId
  );

  // Identify the resource that this component consumes.
  const selectedResource = snapshot.resources.find(
    resource =>
      resource.resourceTypeId ===
      selectedDefinition?.resource_type_id
  );

  /**
  * Closes the guest purchase preview.
  *
  * No simulated purchase is applied.
  * The preview must be regenerated before it can be used.
  */
  function handleWorkspaceClosePreview() {
    setPurchasePreview(null);
    setMessage(null);
    setError(null);
  }

  return (
    <section className="space-y-4 rounded-lg border
      border-slate-700 p-4">

    {/*
    * Guest resource overview.
    *
    * All balances come from the current simulated workspace.
    * Purchases update this same snapshot, so displayed
    * balances change automatically without reloading data.
    *
    * This is intentionally read-only. Resource editing will
    * be connected to workspace actions separately.
    */}
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {(["Fragment", "Specimen"] as const).map(resourceType => {

        const resources = snapshot.resources.filter(
          resource =>
            resource.resourceType === resourceType &&
            resource.resourceTypeId !== 10
        );

        return (
          <section
            key={resourceType}
            className="rounded-xl border border-slate-800
              bg-[#111827] p-4"
          >
            <h3 className="mb-3 font-semibold text-white">
              {resourceType === "Fragment"
                ? "Fragments"
                : "Specimens"}
            </h3>

            <div className="space-y-2">
              {resources.map(resource => (
                <div
                  key={resource.resourceTypeId}
                  className="flex items-center justify-between
                    gap-4 border-b border-slate-800 py-2"
                >
                  <td className="py-2 pr-4 font-medium text-white">
                    <div className="flex items-center gap-2 ">
                
                      {getResourceImageSrc(resource.resourceName) && (
                        <img
                          src={getResourceImageSrc(resource.resourceName)}
                          alt=""
                          aria-hidden="true"
                          className={`h-6 w-6 shrink-0 object-contain ${
                            resourceType === 'Specimen' ? 'brightness-0 invert' : ''
                          }`}
                          />
                        )}
                
                      <span>{resource.resourceName}</span>
                
                    </div>
                  </td>

                  <div className="text-right font-mono text-sm">
                    <div className="text-cyan-400">
                      {formatScientific(resource.amount)}
                    </div>

                    <div className="text-xs text-slate-500">
                      {resource.perSecond === null
                        ? "Rate unavailable"
                        : `${formatScientific(resource.perSecond)}/s`}
                    </div>
                  </div>
                </div>
              ))}

              {resources.length === 0 && (
                <p className="text-sm text-slate-500">
                  No imported {resourceType.toLowerCase()} resources.
                </p>
              )}
            </div>
          </section>
        );
      })}
    </div>

    {/*
    * Shared Titan interface, currently read-only.
    *
    * Uses the simulated workspace for player data and
    * public reference definitions for game configuration.
    *
    * The temporary guest purchase simulator remains below
    * until simulated purchases are wired into this panel.
    */}
    
    {titanModel && (
      <TitanComponentsPanel
        workspaceModel={titanModel}
        highestSector={
          snapshot.progression.regions.find(
            region => region.regionId === 1
          )?.currentRunHighest ?? 0
        }
        onWorkspaceLevelChange={handleWorkspaceLevelChange}
        onWorkspaceEquipmentChange={handleWorkspaceEquipmentChange}
        onWorkspacePreviewPurchases={handleWorkspacePurchasePreview}
        workspacePurchasePreview={activePreview}
        onWorkspaceApplyPurchase={handleApply}
        onWorkspaceClosePreview={handleWorkspaceClosePreview}
      />
    )}
    
    <div>

      <h3 className="font-semibold">
        Guest Titan Purchase Simulator
      </h3>

      <p className="text-xs text-slate-400">
        Experimental in-memory simulation.
        Purchases do not modify your game or Supabase.
      </p>
    </div>

    {/* Select an equipped Titan component slot. */}
    <div className="space-y-2">
      <label
        htmlFor="guest-titan-slot"
        className="block text-sm font-medium"
      >
        Titan Component
      </label>

      <select
        id="guest-titan-slot"
        value={selectedSlot}
        onChange={event => {
          // A new preview clears the previous purchase confirmation.
          setPendingPurchase(null);        
          setSelectedSlot(Number(event.target.value));
          setPurchasePreview(null);
          setError(null);
          setMessage(null);
        }}
        className="w-full rounded-lg border border-slate-700
          bg-slate-900 px-3 py-2 text-white"
      >
        {snapshot.titanComponents.map(component => (
          <option
            key={component.slotNumber}
            value={component.slotNumber}
          >
            Slot {component.slotNumber}: {component.name}
          </option>
        ))}
      </select>
    </div>

    {/* Show current state before purchasing. */}
    {selectedComponent && (
      <div className="space-y-1 text-sm">
        <p>
          Current level: {selectedComponent.level}
        </p>
        <p className="break-all">
          Available {selectedResource?.resourceName ?? "resource"}:
          {" "}{selectedResource?.amount ?? "Unavailable"}
        </p>
      </div>
    )}

    <Button
      variant="outline"
      disabled={!selectedComponent || !selectedDefinition}
      onClick={handlePreview}
    >
      Preview 1 Level
    </Button>

    {/* Display the real calculated purchase result. */}
    {activePreview && (
      <div className="space-y-3 rounded-lg border
        border-slate-700 bg-slate-900 p-3">
        <h4 className="font-medium text-cyan-400">
          Purchase Preview
        </h4>

        {activePreview.items.map(item => (
          <div key={item.id} className="space-y-1 text-sm">
            <p>{item.name}</p>
            <p>
              Current level: {item.currentLevel}
            </p>

            <p>
              Levels purchased: +{item.levelsBought}
            </p>

            <p>
              Final level: {item.finalLevel}
            </p>

          </div>
        ))}

        <div className="space-y-2 border-t
          border-slate-700 pt-3">

          {Object.entries(activePreview.spent)
            .filter(([, amount]) => amount !== "0")
            .map(([resourceId, amount]) => {

              const resource = snapshot.resources.find(
                item =>
                  item.resourceTypeId === Number(resourceId)
              );

              return (
                <div
                  key={resourceId}
                  className="space-y-1 text-sm"
                >
                  <p>
                    {resource?.resourceName ?? resourceId}
                  </p>

                  <p className="break-all">
                    Cost: {amount}
                  </p>

                  <p className="break-all">
                    Remaining: {
                      activePreview.remainingBalances[
                        Number(resourceId)
                      ]
                    }
                  </p>
                </div>
              );
            })}
        </div>

        <Button
          disabled={
              activePreview.totalLevelsBought === 0 ||
              pendingPurchase !== null
            }
          onClick={handleApply}
        >
          Apply Simulated Purchase
        </Button>
      </div>
    )}

    {/* Confirm simulated purchases from observed workspace state. */}
    {pendingPurchase && purchaseStatus === "pending" && (
    <p role="status" className="text-sm text-slate-400">
        Applying simulated purchase...
    </p>
    )}

    {pendingPurchase && purchaseStatus === "accepted" && (
    <p role="status" className="text-sm text-green-400">
        {pendingPurchase.levelsBought} Titan level(s)
        simulated successfully. No database changes made.
    </p>
    )}

    {pendingPurchase && purchaseStatus === "rejected" && (
    <p role="alert" className="text-sm text-amber-400">
        The workspace changed before the purchase was
        applied. Generate a new purchase preview.
    </p>
    )}

      {message && (
        <p role="status" className="text-sm text-green-400">
          {message}
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
    </section>
  );
}
