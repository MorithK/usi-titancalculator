import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { usePlayerWorkspace } from "@/hooks/usePlayerWorkspace";

import {
  loadPublicImportDefinitions
} from "@/lib/saveImport/importDefinitions";

import type {
  CrewPointTrack,
  CrewPointUpgradeDefinition
} from "@/lib/saveImport/extractors/crewPointUpgrades";

import {
  previewCrewPointPurchase,
  applyCrewPointPurchase
} from "@/lib/workspace/crew/crewPointPurchases";

import {
  updateSimulation
} from "@/lib/workspace/playerWorkspace";

interface CrewPointPanelProps {
  track: CrewPointTrack;
}

/**
 * Shared Humanity and Corruption calculator panel.
 *
 * Reference definitions come from Supabase.
 * Player progression comes from PlayerWorkspace.
 *
 * Purchases currently modify simulatedState only.
 */
export default function CrewPointPanel({
  track
}: CrewPointPanelProps) {

  const {workspace, commitPreparedPurchase} = usePlayerWorkspace();
  const [definitions, setDefinitions] = useState<CrewPointUpgradeDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Controls visibility of fully purchased upgrade rows.
  const [hidePurchased, setHidePurchased] = useState(true);

  /**
   * Load shared public definitions independently
   * of authentication.
   */
  useEffect(() => {
    let cancelled = false;

    void loadPublicImportDefinitions()
      .then(result => {
        if (cancelled) return;

        setDefinitions(result.crewPoints);
        setLoading(false);
      })
      .catch(err => {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load Crew definitions."
        );

        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const snapshot = workspace?.simulatedState;
  const state = snapshot?.crewPoints;

  /**
   * Revalidate a purchase against the current workspace
   * before preparing an immutable simulation update.
   */
  function handlePurchase(upgradeId: number) {

    if (!workspace) return;

    setError(null);

    try {
      const currentSnapshot =
        workspace.simulatedState;

      const preview = previewCrewPointPurchase(
        currentSnapshot,
        definitions,
        upgradeId
      );

      if (!preview.canPurchase) {
        throw new Error(
          preview.reason ?? "Purchase unavailable."
        );
      }

      const updatedSnapshot =
        applyCrewPointPurchase(
          currentSnapshot,
          definitions,
          preview
        );

      const preparedWorkspace =
        updateSimulation(
          workspace,
          () => updatedSnapshot
        );

      // Reject the update if another operation has
      // replaced the workspace in the meantime.
      commitPreparedPurchase(
        workspace,
        preparedWorkspace
      );

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Crew point purchase failed."
      );
    }
  }

  if (loading) {
    return (
      <p className="text-sm text-slate-400">
        Loading Crew upgrade definitions...
      </p>
    );
  }

  if (definitions.length === 0) {
    return (
      <section className="rounded-xl border p-4">
        <p className="text-red-400">
          {error ?? "Crew definitions are unavailable."}
        </p>
      </section>
    );
  }

  if (!snapshot || !state) {
    return (
      <section className="rounded-xl border
        border-slate-700 p-6">

        <h3 className="font-semibold">
          {track} progression unavailable
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          Import a game save containing permanent
          Crew progression.
        </p>
      </section>
    );
  }

  // Select the progression state for this track.
  const trackState = track === "Humanity"
    ? state.humanity
    : state.corruption;

  // Use the shared resource model for point balances.
  const currency = snapshot.resources.find(
    resource =>
      resource.gameResourceKey === `${track}Point`
  );

  const trackDefinitions = definitions.filter(
    definition => definition.upgrade_group === track
  );

  const trackUpgrades = state.upgrades.filter(
    upgrade => upgrade.track === track
  );

  const purchasedCount = trackUpgrades.filter(
    upgrade => upgrade.purchased
  ).length;

  // Derive the row numbers dynamically from Supabase.
  const rows = [
    ...new Set(
      trackDefinitions.map(
        definition => definition.upgrade_row
      )
    )
  ].sort((a, b) => a - b);

  const accent = track === "Humanity"
    ? "text-cyan-400"
    : "text-purple-400";

  return (
    <div className="space-y-4">

      {/* Track progression summary. */}
      <section className="rounded-xl border
        border-slate-700 bg-[#111827] p-4">

        <div className="flex flex-wrap items-center
        justify-between gap-3">

        <h3 className={`font-semibold ${accent}`}>
          {track} Upgrades
        </h3>

        <label className="flex cursor-pointer
          select-none items-center gap-2
          text-sm text-slate-300">

          <input
            type="checkbox"
            checked={hidePurchased}
            onChange={event =>
              setHidePurchased(event.target.checked)
            }
            className="h-4 w-4 accent-cyan-500"
          />

          Hide purchased rows

        </label>

        </div>

        <div className="mt-4 grid grid-cols-2
          gap-4 md:grid-cols-4">

          <div>
            <p className="text-xs text-slate-400">
              Available points
            </p>
            <p className={`text-2xl font-semibold ${accent}`}>
              {currency?.amount ?? "Unknown"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Purchased upgrades
            </p>
            <p className="text-xl font-semibold">
              {purchasedCount}/{trackDefinitions.length}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Highest cutoff
            </p>
            <p className="text-xl font-semibold">
              {trackState.highestCutoff.toLocaleString()}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Auto-purchase
            </p>
            <p className={
              trackState.autoPurchase
                ? "font-medium text-green-400"
                : "font-medium text-slate-400"
            }>
              {trackState.autoPurchase
                ? "Enabled"
                : "Disabled"}
            </p>
          </div>

        </div>

        {/* Imported automation is currently read-only. */}
        <p className="mt-4 text-xs text-slate-400">
          Purchases affect calculator simulation only.
          Automation settings are read-only.
        </p>

      </section>

      {/* Purchase errors must remain visible. */}
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}

      {/* Avoid an empty panel when all rows are hidden. */}
      {hidePurchased &&
        purchasedCount === trackDefinitions.length && (
          <section className="rounded-xl border
            border-green-800 bg-green-950/20 p-6 text-center">

            <p className="font-medium text-green-400">
              All {track} upgrades purchased!
            </p>

            <p className="mt-2 text-sm text-slate-400">
              Uncheck Hide purchased rows to view
              completed upgrades.
            </p>

          </section>
      )}

      {/* Render every upgrade row in reference order. */}
      {rows.map(row => {

        const rowDefinitions = trackDefinitions
          .filter(
            definition => definition.upgrade_row === row
          )
          .sort(
            (a, b) =>
              a.crew_upgrade_id - b.crew_upgrade_id
          );

        const rowPurchased = rowDefinitions.filter(
          definition => state.upgrades.some(
            upgrade =>
              upgrade.crewUpgradeId ===
                definition.crew_upgrade_id &&
              upgrade.purchased
          )
        ).length;

        const rowComplete = rowPurchased === rowDefinitions.length;
        // Hide only fully purchased rows.
        // Partially purchased rows retain their full layout.
        if (hidePurchased && rowComplete) {
          return null;
        }
        return (
          <section
            key={row}
            className="space-y-2"
          >

            {/* Row completion summary. */}
            <div className="flex items-center
              justify-between">

              <h4 className="text-sm font-medium
                text-slate-300">
                Row {row}
              </h4>

              <span className={
                rowComplete
                  ? "text-xs text-green-400"
                  : "text-xs text-slate-400"
              }>
                {rowPurchased}/{rowDefinitions.length}
                {" purchased"}
              </span>

            </div>

            <div className="grid grid-cols-2
              gap-2 lg:grid-cols-4">

              {rowDefinitions.map(definition => {

                const upgrade = state.upgrades.find(
                  item =>
                    item.crewUpgradeId ===
                    definition.crew_upgrade_id
                );

                let canPurchase = false;
                let reason = "Upgrade data unavailable.";

                // All affordability rules belong to
                // the purchase engine, not the UI.
                try {
                  const preview =
                    previewCrewPointPurchase(
                      snapshot,
                      definitions,
                      definition.crew_upgrade_id
                    );

                  canPurchase = preview.canPurchase;
                  reason = preview.reason ?? "Available";

                } catch (err) {
                  reason = err instanceof Error
                    ? err.message
                    : "Purchase unavailable.";
                }

                // Visual styling reflects the state
                // returned by the shared engine.
                const appearance = upgrade?.purchased
                  ? "border-green-700 bg-green-950/30"
                  : !upgrade?.unlocked
                    ? "border-slate-800 bg-slate-950/50 opacity-60"
                    : canPurchase
                      ? "border-cyan-600 bg-cyan-950/20"
                      : "border-slate-700 bg-slate-900";

                return (
                  <div
                    key={definition.crew_upgrade_id}
                    className={`flex min-w-0 flex-col
                      rounded-lg border p-3
                      ${appearance}`}
                  >

                    <h5 className="text-sm font-medium
                      text-white">
                      {definition.crew_upgrade_name}
                    </h5>

                    <p className="mt-2 text-xs
                      text-slate-400">
                      Cost: {definition.point_cost}
                      {" points"}
                    </p>

                    <p className={
                      upgrade?.purchased
                        ? "mt-2 text-xs text-green-400"
                        : "mt-2 text-xs text-slate-400"
                    }>
                      {upgrade?.purchased
                        ? "Purchased"
                        : reason}
                    </p>

                    <div className="mt-auto pt-3">

                      <Button
                        type="button"
                        size="sm"
                        variant={
                          canPurchase
                            ? "default"
                            : "outline"
                        }
                        disabled={!canPurchase}
                        className="w-full"
                        onClick={() =>
                          handlePurchase(
                            definition.crew_upgrade_id
                          )
                        }
                      >
                        {upgrade?.purchased
                          ? "Purchased"
                          : !upgrade?.unlocked
                            ? "Locked"
                            : "Purchase"}
                      </Button>

                    </div>
                  </div>
                );
              })}

            </div>
          </section>
        );
      })}

    </div>
  );
}