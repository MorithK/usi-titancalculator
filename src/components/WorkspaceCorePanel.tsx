
import { useEffect, useMemo, useState } from "react";
import { usePlayerWorkspace } from "@/hooks/usePlayerWorkspace";
import type { PlayerSnapshot } from "@/types/playerWorkspace";
import { formatScientific } from "@/utils/resourceMath";
import type { PurchaseSimulation } from "@/utils/purchaseMath";
import { loadPublicPurchaseDefinitions, type WorkspacePurchaseDefinitions } from "@/lib/workspace/workspacePurchasePreview";
import { prepareWorkspacePurchasePreview } from "@/lib/workspace/timedPurchasePreview";
import { applyWorkspacePurchase } from "@/lib/workspace/applyWorkspacePurchase";
import { buildTitanPanelModel } from "@/lib/workspace/titanPanelModel";
import TitanComponentsPanel from "@/components/TitanComponentsPanel";
import { getResourceImageSrc } from '../utils/resourceImages'
import { setTitanComponentLevel, setTitanEquipment } from "@/lib/workspace/titanActions";
import { setFarmingRegion } from "@/lib/workspace/regionActions";
import WorkspaceCrewPanel from "@/components/WorkspaceCrewPanel";
import { settleResourceCheckpoint } from "@/lib/workspace/resourceCheckpointActions";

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
export default function WorkspaceCorePanel() {

  const {
    workspace,
    applySimulation
  } = usePlayerWorkspace();
  
  /**
  * Changes the active farming region for guest simulations.
  *
  * Only simulatedState changes. The imported baseline,
  * progression history and equipment remain untouched.
  */
  function handleFarmingRegionChange(
    regionId: number,
    changedAtMs: number
  ) {    if (
      !workspace ||
      !Number.isInteger(regionId) ||
      regionId < 1 ||
      regionId > 4 ||
      workspace.simulatedState.farmingRegionId === regionId
    ) {
      return;
    }
  
    setPurchasePreview(null);
    setPendingPurchase(null);
    setError(null);
    setMessage(null);
  
    applySimulation(current =>
      setFarmingRegion(current, regionId, changedAtMs)
    );
  }
  
  // Public reference definitions used for purchase costs.
  const [definitions, setDefinitions] =
    useState<WorkspacePurchaseDefinitions | null>(null);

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
  const [observedSnapshot, setObservedSnapshot] = useState<PlayerSnapshot | null>(snapshot);

  // A display-only clock. It never changes PlayerWorkspace.
  const [displayNowMs, setDisplayNowMs] = useState(
    () => Date.now()
  );

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setDisplayNowMs(Date.now());
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  /**
   * Project balances for display without moving the
   * workspace checkpoint or invalidating purchase previews.
   */
  const displaySnapshot = useMemo(() => {
    if (!snapshot) return null;

    const asOfMs = snapshot.resourcesAsOfMs;

    if (asOfMs === null || asOfMs === undefined) {
      return snapshot;
    }

    return settleResourceCheckpoint(
      snapshot,
      Math.max(displayNowMs, asOfMs)
    );
  }, [snapshot, displayNowMs]);

  /**
   * The guest Titan model combines:
   * - Equipment and resources from simulatedState.
   * - Physical slot definitions from public reference data.
   *
   * No private player tables are queried.
   */
  const titanModel =
    displaySnapshot  && definitions
      ? buildTitanPanelModel(
          displaySnapshot,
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

    setPurchasePreview(null);
    setPendingPurchase(null);
    setError(null);
    setMessage(null);

    applySimulation(current =>
      setTitanComponentLevel(current, slotNumber, level)
    );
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
  
    setPurchasePreview(null);
    setPendingPurchase(null);
    setError(null);
    setMessage(null);
  
    applySimulation(current =>
      setTitanEquipment(
        current,
        slotNumber,
        componentId,
        definitions
      )
    );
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
  
  if (snapshot !== observedSnapshot) {
    setObservedSnapshot(snapshot);

    if (
      pendingPurchase &&
      snapshot === pendingPurchase.target
    ) {
      setMessage(
        `${pendingPurchase.levelsBought} Titan level(s) ` +
        "simulated successfully. No database changes made."
      );
      setPendingPurchase(null);
    } else if (
      pendingPurchase &&
      snapshot !== pendingPurchase.source
    ) {
      setError(
        "The workspace changed before the purchase was applied. " +
        "Generate a new purchase preview."
      );
      setPendingPurchase(null);
    }
  }
  
  /**
  * Derive purchase feedback from the observed workspace.
  *
  * Never report success merely because an update was
  * requested. Success requires the expected snapshot
  * to have become the active simulated state.
  */
  const workspaceStatusMessage =
    pendingPurchase && purchaseStatus === "pending"
      ? "Applying simulated purchase..."
      : pendingPurchase && purchaseStatus === "accepted"
        ? `${pendingPurchase.levelsBought} Titan level(s) simulated successfully. No database changes made.`
        : message;

  const workspaceErrorMessage =
    pendingPurchase && purchaseStatus === "rejected"
      ? "The workspace changed before the purchase was applied. Generate a new purchase preview."
      : error; 
        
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
    selectedSlotNumbers: number[],
    atMs: number
  ) {
    if (!snapshot || !definitions) return;
  
    setPurchasePreview(null);
    setPendingPurchase(null);
    setError(null);
    setMessage(null);
  
    try {
      const prepared = prepareWorkspacePurchasePreview(
        snapshot,
        definitions,
        "titan",
        selectedSlotNumbers,
        atMs,
        1000
      );
  
      /**
       * Update the workspace to the exact checkpoint
       * used to calculate the purchase preview.
       *
       * Reject the update if another operation has
       * already changed the simulated snapshot.
       */
      applySimulation(current =>
        current === snapshot
          ? prepared.snapshot
          : current
      );
  
      /**
       * Save the preview against the prepared snapshot,
       * NOT the original snapshot.
       *
       * activePreview will become valid only when
       * React exposes the matching workspace state.
       */
      setPurchasePreview({
        source: prepared.snapshot,
        result: prepared.preview
      });
  
      if (prepared.preview.totalLevelsBought === 0) {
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
      
      {/* Active farming region for the guest calculator. */}
      <div className="rounded-xl border border-slate-800
        bg-[#111827] p-4">

        <label
          htmlFor="guest-farming-region"
          className="mb-2 block text-sm font-medium text-white"
        >
          Active Farming Region
        </label>

        <select
          id="guest-farming-region"
          value={snapshot.farmingRegionId}          
          onChange={event => {
            handleFarmingRegionChange(
              Number(event.target.value),
              Date.now()
            );
          }}
                    className="w-full rounded-md border border-slate-700
            bg-slate-900 px-3 py-2 text-white"
        >
          <option value={1}>Surface</option>
          <option value={2}>Antumbra</option>
          <option value={3}>Penumbra</option>
          <option value={4}>Umbra</option>
        </select>

        <p className="mt-2 text-xs text-slate-400">
          Changes calculator calculations only.
          Your imported progression remains unchanged.
        </p>
      </div>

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

          const resources = (displaySnapshot?.resources ?? []).filter(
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
          workspaceStatusMessage={workspaceStatusMessage}
          workspaceErrorMessage={workspaceErrorMessage}
          onWorkspaceSelectionChange={handleWorkspaceClosePreview}
        />
      )}
      <WorkspaceCrewPanel 
        definitions={definitions}
        displaySnapshot={displaySnapshot ?? snapshot}
       />
      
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
