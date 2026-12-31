
import { useEffect, useMemo, useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { persistCoreWorkspace } from "@/lib/workspace/core/saveCoreWorkspace";
import type { WriteGuard } from "@/utils/writeGuard";
import { usePlayerWorkspace } from "@/hooks/usePlayerWorkspace";
import type { PlayerSnapshot } from "@/types/playerWorkspace";
import WorkspaceResourceRow from "@/components/core/WorkspaceResourceRow";
import { editWorkspaceResource, type ResourceEdit } from "@/lib/workspace/core/resourceEditActions";
import { isResourceActive } from "@/lib/workspace/core/resourceActivity";
import type { PurchaseSimulation } from "@/utils/purchaseMath";
import { loadPublicPurchaseDefinitions, type WorkspacePurchaseDefinitions } from "@/lib/workspace/core/workspacePurchasePreview";
import { prepareWorkspacePurchasePreview } from "@/lib/workspace/core/timedPurchasePreview";
import { buildTitanPanelModel } from "@/lib/workspace/core/titanPanelModel";
import TitanComponentsPanel from "@/components/core/TitanComponentsPanel";
import { setTitanComponentLevel, setTitanEquipment, applyTitanLoadout } from "@/lib/workspace/core/titanActions";
import type { CoreBuyMode } from "@/lib/workspace/core/coreBuyMode";
import { setFarmingRegion } from "@/lib/workspace/core/regionActions";
import WorkspaceCrewPanel from "@/components/core/WorkspaceCrewPanel";
import { settleResourceCheckpoint } from "@/lib/workspace/core/resourceCheckpointActions";
import WorkspaceChangesPanel from "@/components/core/WorkspaceChangesPanel";
import { applyRecordedPurchase } from "@/lib/workspace/core/workspacePurchaseLedger";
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
export default function WorkspaceCorePanel({ userId, writeGuard, writing = false, onSaved }: { userId?: string; writeGuard?: WriteGuard; writing?: boolean; onSaved?: (regionId:number) => void } = {}) {

  const {
    workspace,
    applySimulation,
    commitPreparedPurchase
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
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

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
  
    if (!snapshot) return;
    try {
      const updated = setTitanEquipment(snapshot, slotNumber, componentId, definitions, Date.now());
      applySimulation(current => current === snapshot ? updated : current);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to change equipment.");
    }
  }
  
  function handleWorkspaceLoadoutChange(id: string) {
    if (!snapshot || !definitions) return;
    const preset = snapshot.corePlanning?.loadouts.find(l => l.id === id);
    if (!preset) return;
    setPurchasePreview(null);
    setPendingPurchase(null);
    setError(null);
    setMessage(null);
    try {
      const updated = applyTitanLoadout(snapshot, preset, definitions, Date.now());
      applySimulation(current => current === snapshot ? updated : current);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to apply loadout.");
    }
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
  function handleResourceEdit(resourceId: number, edit: ResourceEdit) {
    if (!snapshot) throw new Error("No workspace loaded.");
    const updated = editWorkspaceResource(snapshot, resourceId, edit, Date.now());
    if (updated === snapshot) return;
    setPurchasePreview(null);
    setPendingPurchase(null);
    setError(null);
    setMessage(null);
    applySimulation(current => current === snapshot ? updated : current);
  }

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
    atMs: number,
    mode: CoreBuyMode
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
        1000,
        mode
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
      const sourceWorkspace = workspace;
      const sourceSnapshot = purchasePreview.source;
    
      // Prepare the purchase AND its ledger entry together.
      const preparedWorkspace = applyRecordedPurchase(
        sourceWorkspace,
        sourceSnapshot,
        "titan",
        activePreview,
        Date.now()
      );
    
      if (preparedWorkspace === sourceWorkspace) {
        throw new Error(
          "The workspace changed. Generate a new purchase preview."
        );
      }
    
      // This exact object becomes our expected result.
      const targetSnapshot = preparedWorkspace.simulatedState;
    
      setPendingPurchase({
        source: sourceSnapshot,
        target: targetSnapshot,
        levelsBought: activePreview.totalLevelsBought
      });
    
      // Commit both the purchase and ledger entry atomically.
      // Reject if another operation has modified the workspace.
      commitPreparedPurchase(
        sourceWorkspace,
        preparedWorkspace
      );
    
      setPurchasePreview(null);
    
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to apply simulated purchase."
      );
    }     
  }
  
  async function handleSaveCore() {
    if (!userId || !workspace || !writeGuard || writing || !writeGuard.begin()) return;
    setSaveError(null);
    setSaveMessage(null);
    try {
      const saved = await persistCoreWorkspace(workspace, userId);
      commitPreparedPurchase(workspace, saved);
      setPurchasePreview(null);
      setPendingPurchase(null);
      onSaved?.(saved.simulatedState.farmingRegionId);
      setSaveMessage('Core workspace saved to your account.');
    } catch (cause) {
      setSaveError(cause instanceof Error ? cause.message : 'Unable to save Core workspace.');
    } finally { writeGuard.end(); }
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

  const canSave = workspace?.importedBaseline.cloudCheckpoint?.userId === userId;
  const saveControl = userId ? (
    <Button type="button" disabled={writing || !canSave || pendingPurchase !== null}
      title={canSave ? 'Save all Core levels, equipment, resources and farming region' : 'Load or import your cloud workspace first'}
      onClick={() => void handleSaveCore()} className="bg-cyan-500 text-slate-950 hover:bg-cyan-400">
      <Save className="size-4" aria-hidden="true" /> {writing ? 'Saving…' : 'Save'}
    </Button>
  ) : null;

  return (
    <fieldset disabled={writing} className="min-w-0 space-y-4 rounded-lg border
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
      * Manual resource edits update only simulatedState. The
      * imported baseline and database remain unchanged.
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
                  <WorkspaceResourceRow
                    key={resource.resourceTypeId}
                    resource={resource}
                    active={isResourceActive(resource.resourceTypeId, resource.resourceType, snapshot.farmingRegionId)}
                    onSave={handleResourceEdit}
                  />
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
          saveControl={saveControl}
          workspaceModel={titanModel}
          highestSector={
            snapshot.progression.regions.find(
              region => region.regionId === 1
            )?.currentRunHighest ?? 0
          }
          onWorkspaceLevelChange={handleWorkspaceLevelChange}
          onWorkspaceEquipmentChange={handleWorkspaceEquipmentChange}
          onWorkspaceLoadoutChange={handleWorkspaceLoadoutChange}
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
        saveControl={saveControl}
        displaySnapshot={displaySnapshot ?? snapshot}
       />
      <WorkspaceChangesPanel />
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
      {userId && <div className="space-y-1 text-xs text-slate-400">
        Either Save button persists both Core panels, resource balances and farming region.
        {!canSave && <p>Load or import your cloud workspace before saving.</p>}
      </div>}
      {saveMessage && <p role="status" className="text-sm text-green-400">{saveMessage}</p>}
      {saveError && <p role="alert" className="text-sm text-red-400">{saveError}</p>}
    </fieldset>
  );
}
