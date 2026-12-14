
import { useMemo } from "react";
import { usePlayerWorkspace } from "@/hooks/usePlayerWorkspace";
import {
  compareWorkspace,
  type WorkspaceChange
} from "@/lib/workspace/workspaceDiff";
import { formatScientific } from "@/utils/resourceMath";
import { summarizeRecordedSpending } from "@/lib/workspace/core/workspacePurchaseLedger";

const GROUPS = [
  { category: "region", label: "Farming Region" },
  { category: "titan", label: "Titan Components" },
  { category: "crew", label: "Crew, Compute & Reactor" },
  { category: "resource", label: "Resources" }
] as const;

function displayValue(
  change: WorkspaceChange,
  value: string
): string {
  if (change.category !== "resource" || value === "Unknown") return value;

  return formatScientific(value);
}

/**
 * Displays differences between the imported baseline
 * and the current simulated checkpoint.
 *
 * No Supabase reads or writes.
 */
export default function WorkspaceChangesPanel() {
  const { workspace, reset } = usePlayerWorkspace();

  const diff = useMemo(
    () => workspace ? compareWorkspace(workspace) : null,
    [workspace]
  );

  const spending = useMemo(
    () => workspace
      ? summarizeRecordedSpending(workspace.purchaseLedger)
      : {},
    [workspace]
  );

  if (!workspace || !diff) return null;

  function handleReset() {
    if (!diff?.hasChanges) return;

    const confirmed = window.confirm(
      "Reset your calculator simulation?\n\n" +
      "All simulated purchases, equipment changes, " +
      "resource changes and farming region changes " +
      "will be discarded.\n\n" +
      "Your imported baseline will be restored. " +
      "No cloud data will be changed."
    );

    if (!confirmed) return;

    reset();
  }

  return (
    <section className="rounded-xl border border-slate-700
      bg-[#111827] p-4 sm:p-6">

      <div className="flex flex-wrap items-start
        justify-between gap-4">

        <div>
          <h3 className="text-lg font-semibold text-white">
            Simulation Changes
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            Differences between the imported baseline
            and your current calculator simulation.
          </p>
        </div>

        <div className="text-sm text-cyan-300">
          {diff.changes.length} change(s)
          <p className="text-sm text-slate-400">
            Recorded purchases: {workspace.purchaseLedger.length}
          </p>
        </div>
      </div>

      {!diff.hasChanges ? (
        <p className="mt-5 rounded-lg border
          border-slate-800 bg-slate-900 p-4
          text-sm text-slate-300">
          No tracked differences from the imported baseline.
        </p>
      ) : (
        <div className="mt-5 space-y-5">
          {GROUPS.map(group => {
            const changes = diff.changes.filter(
              change => change.category === group.category
            );

            if (changes.length === 0) return null;

            return (
              <div key={group.category}>
                <h4 className="mb-2 font-semibold text-cyan-400">
                  {group.label}
                  <span className="ml-2 text-xs
                    font-normal text-slate-400">
                    ({changes.length})
                  </span>
                </h4>

                <div className="overflow-x-auto rounded-lg
                  border border-slate-800">

                  <table className="w-full min-w-120
                    text-sm">

                    <thead className="bg-slate-900
                      text-slate-400">
                      <tr>
                        <th className="p-3 text-left">
                          Item
                        </th>
                        <th className="p-3 text-left">
                          Field
                        </th>
                        <th className="p-3 text-right">
                          Imported
                        </th>
                        <th className="p-3 text-right">
                          Simulated
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {changes.map(change => (
                        <tr
                          key={`${change.category}-${change.id}-${change.field}`}
                          className="border-t border-slate-800"
                        >
                          <td className="p-3 text-white">
                            {change.name}
                          </td>

                          <td className="p-3 text-slate-400">
                            {change.field}
                          </td>

                          <td className="p-3 text-right
                            font-mono text-slate-300">
                            {displayValue(change, change.before)}
                          </td>

                          <td className="p-3 text-right
                            font-mono text-cyan-300">
                            {displayValue(change, change.after)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {diff.changes.some(
        change => change.category === "resource"
      ) && (
        <p className="mt-4 text-xs text-amber-300">
          Resource differences compare stored checkpoints.
          They may include accumulated production as well
          as simulated spending. They are not a purchase ledger.
        </p>
      )}
      
      {workspace.purchaseLedger.length > 0 && (
        <section className="mt-6 rounded-lg border
          border-slate-700 bg-slate-900 p-4">

          <h4 className="font-semibold text-cyan-300">
            Simulated Purchase Accounting
          </h4>

          <p className="mt-1 text-sm text-slate-400">
            {workspace.purchaseLedger.length} recorded
            purchase transaction(s).
          </p>

          <div className="mt-4 space-y-2">
            {Object.entries(spending).map(([id, amount]) => {
              const resource = workspace.simulatedState.resources.find(
                item => item.resourceTypeId === Number(id)
              );

              return (
                <div
                  key={id}
                  className="flex items-center justify-between
                    gap-4 border-b border-slate-800 pb-2"
                >
                  <span className="text-sm text-slate-300">
                    {resource?.resourceName ?? `Resource ${id}`}
                  </span>

                  <span className="font-mono text-sm text-orange-400">
                    −{formatScientific(amount)}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-xs text-slate-500">
            These amounts represent recorded simulated
            purchases only. Passive resource generation
            is excluded.
          </p>
        </section>
      )}

      <div className="mt-5 flex flex-wrap items-center
        justify-between gap-4 border-t border-slate-800 pt-4">

        <p className="text-xs text-slate-500">
          Reset affects this calculator workspace only.
          It does not modify your game or Supabase.
        </p>

        <button
          type="button"
          disabled={!diff.hasChanges}
          onClick={handleReset}
          className="rounded-lg border border-amber-700
            px-4 py-2 text-sm font-medium text-amber-300
            hover:bg-amber-950/40
            disabled:cursor-not-allowed
            disabled:opacity-40"
        >
          Reset Simulation
        </button>
      </div>
    </section>
  );
}
