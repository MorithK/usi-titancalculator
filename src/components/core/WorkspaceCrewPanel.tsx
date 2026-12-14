// Resource-funded Crew, Compute and Reactor upgrades use system upgrade tables.
// Legacy Crew DTO/RPC names are retained for compatibility; Humanity/Corruption
// point purchases and Spliced Crew rank allocations are separate systems.

import { useState, type ReactNode } from "react";
import { usePlayerWorkspace } from "@/hooks/usePlayerWorkspace";
import type { PlayerSnapshot } from "@/types/playerWorkspace";
import type { PurchaseSimulation } from "@/utils/purchaseMath";
import type { WorkspacePurchaseDefinitions } from "@/lib/workspace/core/workspacePurchasePreview";
import { prepareWorkspacePurchasePreview } from "@/lib/workspace/core/timedPurchasePreview";
import { formatScientific } from "@/utils/resourceMath";
import { getCrewAffordability } from "@/lib/workspace/core/crewAffordability";
import { formatTimeToAfford } from "@/utils/timeToAfford";
import { applyRecordedPurchase } from "@/lib/workspace/core/workspacePurchaseLedger";
import { Fragment } from "react";
import AffordabilityProgress from "@/components/AffordabilityProgress";
import BuySelectionToggle from "./BuySelectionToggle";
import { getResourceImageSrc } from "@/utils/resourceImages";
import { calculateAffordableLevels, AFFORDABLE_LEVEL_LIMIT } from "@/utils/upgradeMath";
import { isResourceActive } from "@/lib/workspace/core/resourceActivity";

interface Props {
  definitions: WorkspacePurchaseDefinitions;
  displaySnapshot: PlayerSnapshot;
  saveControl?: ReactNode;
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
  displaySnapshot,
  saveControl
}: Props) {
  const { 
    workspace, 
    applySimulation, 
    commitPreparedPurchase 
  } = usePlayerWorkspace();

  const [selection, setSelection] = useState<{
    regionId: number | null;
    baseline: PlayerSnapshot | null;
    overrides: Record<number, boolean>;
  }>({
    regionId: null,
    baseline: null,
    overrides: {}
  });  
  const [preview, setPreview] = useState<CrewPreview | null>(null);
  const [pending, setPending] = useState<PendingPurchase | null>(null);
  const [requestedLevels, setRequestedLevels] = useState(1000);
  const [error, setError] = useState<string | null>(null);
  const snapshot = workspace?.simulatedState ?? null;
  const regionId = snapshot?.farmingRegionId ?? null;
  const baseline = workspace?.importedBaseline ?? null;

  const currentOverrides =
    selection.regionId === regionId &&
    selection.baseline === baseline
      ? selection.overrides
      : {};

  const eligibleDefinitions = snapshot
    ? definitions.crew.filter(definition =>
        GROUPS.includes(definition.upgrade_group) &&
        getCrewAffordability(snapshot, definition).status === "priced"
      )
    : [];
  const selectedIds = snapshot
    ? eligibleDefinitions.filter(definition => {

          const resourceIds =
            definition.resource_type_id === 10
              ? [5, 6, 7, 8, 9]
              : [definition.resource_type_id];

          const defaultSelected = resourceIds.every(id => {
            const resource = snapshot.resources.find(
              item => item.resourceTypeId === id
            );

            return resource !== undefined &&
              isResourceActive(
                resource.resourceTypeId,
                resource.resourceType,
                regionId!
              );
          });

          return currentOverrides[
            definition.system_upgrade_id
          ] ?? defaultSelected;
        })
        .map(definition => definition.system_upgrade_id)
    : [];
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
    if (!snapshot || !baseline) return;
  
    const currentlySelected = selectedIds.includes(id);
  
    setSelection({
      regionId: snapshot.farmingRegionId,
      baseline,
      overrides: {
        ...currentOverrides,
        [id]: !currentlySelected
      }
    });
  
    setPreview(null);
    setPending(null);
    setError(null);
    setResultMessage(null);
  }

  function toggleAll() {
    if (!snapshot || !baseline || pending !== null) return;
    const selectAll = selectedIds.length !== eligibleDefinitions.length;
    setSelection({
      regionId: snapshot.farmingRegionId,
      baseline,
      overrides: Object.fromEntries(definitions.crew.map(definition => [
        definition.system_upgrade_id,
        selectAll && eligibleDefinitions.includes(definition)
      ]))
    });
    setPreview(null);
    setPending(null);
    setError(null);
    setResultMessage(null);
  }

  function previewPurchases(atMs: number) {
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
        atMs,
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-white">Crew, Compute & Reactor</h3>
          {saveControl}
        </div>

        <p className="mt-1 text-sm text-slate-400">
          Manual level edits adjust the workspace without spending resources. Use purchase preview to simulate resource costs.
        </p>
      </div>
      
      <div className="overflow-x-auto rounded-lg border border-slate-700">
        <table className="w-full min-w-237.5 text-sm">
          <thead className="bg-slate-900 text-slate-400">
            <tr>
              <th className="p-3 text-center">
                <BuySelectionToggle
                  panelName="Crew, Compute and Reactor"
                  eligibleCount={eligibleDefinitions.length}
                  selectedCount={selectedIds.length}
                  disabled={pending !== null}
                  onToggle={toggleAll}
                />
              </th>
              <th className="p-3 text-left">Upgrade</th>
              <th className="p-3 text-left">Level</th>
              <th className="p-3 text-right">Cost</th>
              <th className="p-3 text-right">Remaining</th>
              <th className="p-3 text-right">Time to Afford</th>
            </tr>
          </thead>

          <tbody>
            {GROUPS.map(group => (
              <Fragment key={group}>
                <tr className="bg-slate-800/50">
                  <td
                    colSpan={6}
                    className="px-3 py-2 font-semibold text-cyan-400"
                  >
                    {group}
                  </td>
                </tr>

                {definitions.crew
                  .filter(def => def.upgrade_group === group)
                  .map(definition => {
                    const id = definition.system_upgrade_id;
                    const affordability = getCrewAffordability(
                      displaySnapshot,
                      definition
                    );

                    const selected = selectedIds.includes(id);
                    const locked = affordability.status === "locked";
                    const maxed = affordability.status === "maxed";
                    const nextCost = affordability.nextCost;

                    const resourceIds =
                      definition.resource_type_id === 10
                        ? [5, 6, 7, 8, 9]
                        : [definition.resource_type_id];

                    const resources = resourceIds.map(resourceId =>
                      displaySnapshot.resources.find(
                        resource => resource.resourceTypeId === resourceId
                      )
                    );

                    const availableLevels =
                      nextCost === null ||
                      resources.some(resource => !resource)
                        ? null
                        : Math.min(
                            ...resources.map(resource =>
                              calculateAffordableLevels(
                                definition.base_cost,
                                definition.scale,
                                affordability.level,
                                resource!.amount
                              )
                            )
                          );

                    const timeLabel =
                      locked
                        ? "Locked"
                        : maxed
                          ? "Max level"
                          : formatTimeToAfford(affordability.time);

                    return (
                      <Fragment key={id}>
                        <tr className="border-t border-slate-800">
                          <td className="p-3 text-center">
                            <input
                              type="checkbox"
                              checked={selected}
                              disabled={locked || maxed || pending !== null}
                              onChange={() => toggle(id)}
                              aria-label={`Select ${definition.system_upgrade_name}`}
                              className="h-4 w-4 accent-cyan-500"
                            />
                          </td>

                          <td className="p-3 font-medium text-white">
                            {definition.system_upgrade_name}
                          </td>

                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <input
                              type="number"
                              min={0}
                              max={2147483647}
                              step={1}
                              value={affordability.level}
                              disabled={locked || pending !== null}
                              onFocus={event => event.currentTarget.select()}
                              aria-label={`Level for ${definition.system_upgrade_name}`}
                              onChange={event => {
                                if (event.target.value.trim() === "") return;
                                const level = Number(event.target.value);

                                if (
                                  !Number.isSafeInteger(level) ||
                                  level < 0 ||
                                  level > 2147483647
                                ) {
                                  return;
                                }

                                setPreview(null);
                                setPending(null);
                                setError(null);
                                setResultMessage(null);

                                applySimulation(current => ({
                                  ...current,
                                  crewUpgrades: current.crewUpgrades.map(
                                    upgrade =>
                                      upgrade.crewUpgradeId === id
                                        ? { ...upgrade, level }
                                        : upgrade
                                  )
                                }));
                              }}
                              className="w-24 rounded-md border border-slate-700
                                bg-slate-900 px-3 py-2 text-white"
                            />

                              {availableLevels !== null && (
                                <span title="Additional levels currently affordable" className={
                                  availableLevels > 0
                                    ? "font-mono text-green-400"
                                    : "font-mono text-slate-500"
                                }>
                                  +{availableLevels >= AFFORDABLE_LEVEL_LIMIT
                                    ? `${AFFORDABLE_LEVEL_LIMIT}+`
                                    : availableLevels}
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="p-3 text-right font-mono text-cyan-400">
                            {nextCost === null
                              ? "—"
                              : (
                                <span className="inline-flex items-center gap-2">
                                  {formatScientific(nextCost)}

                                  {resources[0] &&
                                    getResourceImageSrc(
                                      resources[0].resourceName
                                    ) && (
                                      <img
                                        src={getResourceImageSrc(
                                          resources[0].resourceName
                                        )}
                                        alt=""
                                        className={`h-5 w-5 object-contain ${resources[0].resourceType === "Specimen" ? "brightness-0 invert" : ""}`}
                                      />
                                    )}
                                </span>
                              )}
                          </td>

                          <td className="p-3">
                            {resourceIds.length === 1 && resources[0] ? (
                              <AffordabilityProgress
                                currentAmount={resources[0].amount}
                                targetCost={nextCost}
                                resourceName={resources[0].resourceName}
                                gainActive={isResourceActive(
                                  resources[0].resourceTypeId,
                                  resources[0].resourceType,
                                  displaySnapshot.farmingRegionId
                                )}
                              />
                            ) : resourceIds.length > 1 ? (
                              <span className="text-slate-400">
                                See specimens below
                              </span>
                            ) : (
                              <span>—</span>
                            )}
                          </td>

                          <td className={
                            `p-3 text-right font-mono ${
                              affordability.time.status === "ready"
                                ? "text-green-400"
                                : "text-slate-300"
                            }`
                          }>
                            {timeLabel}
                          </td>

                        </tr>

                        {resourceIds.length > 1 &&
                          nextCost !== null &&
                          resources.map((resource, index) => (
                            <tr
                              key={`${id}-${resourceIds[index]}`}
                              className="border-t border-slate-800
                                bg-slate-900/40 text-xs"
                            >
                              <td></td>

                              <td className="p-2 pl-8 text-slate-400">
                                {resource?.resourceName ?? "Unknown specimen"}
                              </td>

                              <td></td>

                              <td className="p-2 text-right font-mono">
                                {formatScientific(nextCost)}
                              </td>

                              <td className="p-2">
                                {resource ? (
                                  <AffordabilityProgress
                                    currentAmount={resource.amount}
                                    targetCost={nextCost}
                                    resourceName={resource.resourceName}
                                    gainActive={isResourceActive(
                                      resource.resourceTypeId,
                                      resource.resourceType,
                                      displaySnapshot.farmingRegionId
                                    )}
                                  />
                                ) : "—"}
                              </td>

                              <td></td>
                            </tr>
                          ))}
                      </Fragment>
                    );
                  })}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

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
          onClick={() => previewPurchases(Date.now())}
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
