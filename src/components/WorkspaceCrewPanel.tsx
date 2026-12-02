
import { useState } from "react";
import { usePlayerWorkspace } from "@/hooks/usePlayerWorkspace";
import type { PlayerSnapshot } from "@/types/playerWorkspace";
import type { PurchaseSimulation } from "@/utils/purchaseMath";
import type { WorkspacePurchaseDefinitions } from "@/lib/workspace/workspacePurchasePreview";
import { prepareWorkspacePurchasePreview } from "@/lib/workspace/timedPurchasePreview";
import { formatScientific } from "@/utils/resourceMath";
import { getCrewAffordability } from "@/lib/workspace/crewAffordability";
import { formatTimeToAfford } from "@/utils/timeToAfford";
import { applyRecordedPurchase } from "@/lib/workspace/workspacePurchaseLedger";
import { Fragment } from "react";
import AffordabilityProgress from "@/components/AffordabilityProgress";
import { getResourceImageSrc } from "@/utils/resourceImages";
import { calculateAffordableLevels, AFFORDABLE_LEVEL_LIMIT } from "@/utils/upgradeMath";
import { isResourceActive } from "@/lib/workspace/resourceActivity";

interface Props {
  definitions: WorkspacePurchaseDefinitions;
  displaySnapshot: PlayerSnapshot;
}

interface CrewPreview {
  source: PlayerSnapshot;
  result: PurchaseSimulation;
}

interface PendingPurchase {
  source: PlayerSnapshot;
  target: PlayerSnapshot;
}

const GROUPS = ["Crew", "Compute", "Reactor"];

export default function WorkspaceCrewPanel({
  definitions,
  displaySnapshot
}: Props) {
  const { 
    workspace, 
    applySimulation, 
    commitPreparedPurchase 
  } = usePlayerWorkspace();

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [preview, setPreview] = useState<CrewPreview | null>(null);
  const [pending, setPending] = useState<PendingPurchase | null>(null);
  const [requestedLevels, setRequestedLevels] = useState(1000);
  const [error, setError] = useState<string | null>(null);
  const snapshot = workspace?.simulatedState ?? null;
  const [observedSnapshot, setObservedSnapshot] = useState<PlayerSnapshot | null>(snapshot);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  const activePreview =
    preview?.source === snapshot
      ? preview.result
      : null;

  const purchaseStatus =
    pending === null
      ? null
      : snapshot === pending.target
        ? "accepted"
        : snapshot === pending.source
          ? "pending"
          : "rejected";

  // Finalize a purchase when the authoritative snapshot changes.
  if (snapshot !== observedSnapshot) {
    setObservedSnapshot(snapshot);
  
    if (pending && snapshot === pending.target) {
      setResultMessage(
        "Crew purchase applied to the simulation. " +
        "No database changes made."
      );
      setPending(null);
    } else if (
      pending &&
      snapshot !== pending.source
    ) {
      setError(
        "Workspace changed before the Crew purchase was applied."
      );
      setPending(null);
    }
  }

  function toggle(id: number) {
    setSelectedIds(current =>
      current.includes(id)
        ? current.filter(value => value !== id)
        : [...current, id]
    );

    setPreview(null);
    setPending(null);
    setError(null);
    setResultMessage(null);
  }

  function previewPurchases() {
    if (!snapshot || selectedIds.length === 0) return;

    setPreview(null);
    setPending(null);
    setError(null);

    try {
      const prepared = prepareWorkspacePurchasePreview(
        snapshot,
        definitions,
        "crew",
        selectedIds,
        Date.now(),
        requestedLevels
      );

      applySimulation(current =>
        current === snapshot
          ? prepared.snapshot
          : current
      );

      setResultMessage(null);
      setPreview({
        source: prepared.snapshot,
        result: prepared.preview
      });

    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to preview Crew purchases."
      );
    }
  }

  function applyPurchases() {
    if (
      !workspace ||
      !snapshot ||
      !activePreview ||
      !preview ||
      activePreview.totalLevelsBought === 0 ||
      pending !== null
    ) {
      return;
    }

    setError(null);

    try {
      const sourceWorkspace = workspace;
      const sourceSnapshot = preview.source;

      const preparedWorkspace = applyRecordedPurchase(
        sourceWorkspace,
        sourceSnapshot,
        "crew",
        activePreview,
        Date.now()
      );

      if (preparedWorkspace === sourceWorkspace) {
        throw new Error(
          "The workspace changed. Refresh the Crew preview."
        );
      }

      const targetSnapshot = preparedWorkspace.simulatedState;

      setPending({
        source: sourceSnapshot,
        target: targetSnapshot
      });

      commitPreparedPurchase(
        sourceWorkspace,
        preparedWorkspace
      );

      setResultMessage(null);
      setPreview(null);

    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to apply Crew purchases."
      );
    }
  }

  if (!snapshot) return null;

  return (
    <section className="space-y-5 rounded-xl border
      border-slate-800 bg-[#111827] p-6">

      <div>
        <h3 className="text-lg font-semibold text-white">
          Crew, Compute & Reactor
        </h3>

        <p className="mt-1 text-sm text-slate-400">
          Shared workspace simulation. No database writes.
        </p>
      </div>

      {GROUPS.map(group => (
        <div key={group} className="space-y-2">
          <h4 className="font-semibold text-cyan-400">
            {group}
          </h4>

          {definitions.crew
            .filter(item => item.upgrade_group === group)
            .map(definition => {
              const id = definition.crew_upgrade_id;
              const selected = selectedIds.includes(id);
              const affordability = getCrewAffordability(
                displaySnapshot,
                definition
              );             

              const remainingValues = Object.values(
                affordability.remaining
              );

              const remainingLabel =
                affordability.status !== "priced"
                  ? "—"
                  : remainingValues.length === 1
                    ? formatScientific(remainingValues[0])
                    : remainingValues
                      .map(value => formatScientific(value))
                      .join(" / ");

              const timeLabel =
                affordability.status === "locked"
                  ? "Locked"
                  : affordability.status === "maxed"
                    ? "Max level"
                    : formatTimeToAfford(affordability.time);

              return (
                <div
                  key={id}
                  className="grid gap-3 rounded-lg border
                    border-slate-700 p-3
                    lg:grid-cols-[minmax(12rem,2fr)_repeat(4,minmax(0,1fr))]
                    lg:items-center"
                >
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selected}
                      disabled={affordability.status !== "priced"}
                      onChange={() => toggle(id)}
                    />

                    <span className="font-medium">
                      {definition.crew_upgrade_name}
                    </span>
                  </label>

                  <div>
                    <div className="text-xs text-slate-500">
                      Level
                    </div>
                    <div className="font-mono text-cyan-300">
                      {affordability.level}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-slate-500">
                      Next Cost
                    </div>
                    <div className="font-mono">
                      {affordability.nextCost === null
                        ? "—"
                        : formatScientific(affordability.nextCost)}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-slate-500">
                      Remaining
                    </div>
                    <div
                      className="wrap-break-word font-mono text-sm"
                      title={remainingLabel}
                    >
                      {remainingLabel}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-slate-500">
                      Time to Afford
                    </div>
                    <div className={
                      affordability.time.status === "ready"
                        ? "text-green-400"
                        : "text-slate-300"
                    }>
                      {timeLabel}
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      ))}

      <div className="flex flex-wrap items-end gap-4
        border-t border-slate-700 pt-4">

        <label className="space-y-1 text-sm">
          <span className="block text-slate-400">
            Maximum levels per upgrade
          </span>

          <input
            type="number"
            min={1}
            max={1000}
            step={1}
            value={requestedLevels}
            onChange={event => {
              setRequestedLevels(Number(event.target.value));
              setPreview(null);
              setPending(null);
              setError(null);
              setResultMessage(null);
            }}
            className="w-32 rounded border border-slate-700
              bg-slate-900 px-3 py-2"
          />
        </label>

        <button
          type="button"
          disabled={selectedIds.length === 0}
          onClick={previewPurchases}
          className="rounded bg-cyan-600 px-4 py-2
            text-white disabled:opacity-40"
        >
          Preview Purchases
        </button>
      </div>

      {activePreview && (
        <div className="space-y-3 rounded-lg border
          border-slate-700 bg-slate-900 p-4">

          <h4 className="font-semibold text-cyan-300">
            Purchase Preview
          </h4>

          <p>
            {activePreview.totalLevelsBought} total
            levels affordable
          </p>

          {activePreview.items.map(item => (
            <div
              key={item.id}
              className="flex justify-between gap-4 text-sm"
            >
              <span>{item.name}</span>

              <span className="font-mono">
                {item.currentLevel}
                {" → "}
                {item.finalLevel}
              </span>
            </div>
          ))}

          <div className="border-t border-slate-700 pt-3">
            <h5 className="mb-2 text-sm font-semibold">
              Resources spent
            </h5>

            {snapshot.resources
              .filter(resource =>
                activePreview.spent[
                resource.resourceTypeId
                ] !== "0" &&
                activePreview.spent[
                resource.resourceTypeId
                ] !== undefined
              )
              .map(resource => (
                <div
                  key={resource.resourceTypeId}
                  className="flex justify-between gap-4 text-sm"
                >
                  <span>{resource.resourceName}</span>

                  <span className="font-mono text-orange-400">
                    {formatScientific(
                      activePreview.spent[
                      resource.resourceTypeId
                      ]
                    )}
                  </span>
                </div>
              ))}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              disabled={activePreview.totalLevelsBought === 0}
              onClick={applyPurchases}
              className="rounded bg-emerald-600 px-4 py-2
                disabled:opacity-40"
            >
              Apply Simulation
            </button>

            <button
              type="button"
              onClick={() => setPreview(null)}
              className="rounded border border-slate-600
                px-4 py-2"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {(purchaseStatus === "accepted" || resultMessage) && (
          <p role="status" className="text-green-400">
          Crew purchase applied to the simulation.
          No database changes made.
        </p>
      )}

      {purchaseStatus === "pending" && (
        <p role="status">
          Applying simulated purchase...
        </p>
      )}

      {purchaseStatus === "rejected" && (
        <p role="alert" className="text-amber-400">
          Workspace changed before the purchase was applied.
        </p>
      )}

      {error && (
        <p role="alert" className="text-red-400">
          {error}
        </p>
      )}
    </section>
  );
}
