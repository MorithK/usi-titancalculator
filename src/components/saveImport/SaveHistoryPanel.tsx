
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  listSaveHistory,
  getSaveHistoryString,
  renameSaveHistory,
  deleteSaveHistory,
  type SaveHistoryEntry
} from "@/lib/saveImport/saveHistoryApi";

interface SaveHistoryPanelProps {
  refreshKey: number;
  onSelect: (exportString: string) => void;
}

export default function SaveHistoryPanel({
  refreshKey,
  onSelect
}: SaveHistoryPanelProps) {

  const [entries, setEntries] =
    useState<SaveHistoryEntry[]>([]);

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editedName, setEditedName] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const result = await listSaveHistory();

        if (!cancelled) {
          setEntries(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load save history."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  async function handleSelect(id: number) {
    setBusyId(id);
    setError(null);

    try {
      const exportString =
        await getSaveHistoryString(id);

      onSelect(exportString);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve archived save."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleRename(id: number) {
    setBusyId(id);
    setError(null);

    try {
      await renameSaveHistory(id, editedName);

      setEntries(current =>
        current.map(entry =>
          entry.id === id
            ? { ...entry, label: editedName.trim() }
            : entry
        )
      );

      setEditingId(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to rename save."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(entry: SaveHistoryEntry) {
    const confirmed = window.confirm(
      `Delete "${entry.label ?? "Unnamed save"}" ` +
      "from your save history?\n\n" +
      "This cannot be undone. Your active cloud save " +
      "will not be affected."
    );

    if (!confirmed) return;

    setBusyId(entry.id);
    setError(null);

    try {
      await deleteSaveHistory(entry.id);

      setEntries(current =>
        current.filter(item => item.id !== entry.id)
      );

      if (editingId === entry.id) {
        setEditingId(null);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete save."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-4 rounded-lg border p-4">
      <div>
        <h3 className="text-lg font-semibold">
          Save History
        </h3>
        <p className="text-sm text-slate-400">
          Select an archived import to decode and preview it.
          Your cloud save will not change until you apply it.
        </p>
      </div>

      {loading && (
        <p className="text-sm text-slate-400">
          Loading saved imports...
        </p>
      )}

      {error && (
        <p role="alert" className="text-red-400">
          {error}
        </p>
      )}

      {!loading && entries.length === 0 && (
        <p className="text-sm text-slate-400">
          No archived imports yet.
        </p>
      )}

      {!loading && entries.map(entry => (
        <div
          key={entry.id}
          className="space-y-3 rounded-lg border
            border-slate-700 p-3"
        >
          {editingId === entry.id ? (
            <div className="flex flex-wrap gap-2">
              <input
                aria-label="Edit save name"
                value={editedName}
                maxLength={120}
                onChange={event =>
                  setEditedName(event.target.value)
                }
                disabled={busyId !== null}
                className="min-w-0 flex-1 rounded border
                  border-slate-600 bg-slate-900 px-3 py-2"
              />

              <Button
                disabled={
                  busyId !== null ||
                  !editedName.trim()
                }
                onClick={() =>
                  void handleRename(entry.id)
                }
              >
                Save Name
              </Button>

              <Button
                variant="outline"
                disabled={busyId !== null}
                onClick={() => setEditingId(null)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <p className="font-medium break-all">
              {entry.label ?? "Unnamed save"}
            </p>
          )}

          <div className="text-xs text-slate-400">
            <p>Sector: {entry.sector_id ?? "Unknown"}</p>
            <p>
              Reintegrations: {
                entry.reintegrations ?? "Unknown"
              }
            </p>
            <p>Game version: {entry.game_version}</p>
            <p>
              Imported: {
                new Date(entry.imported_at).toLocaleString()
              }
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              disabled={busyId !== null}
              onClick={() =>
                void handleSelect(entry.id)
              }
            >
              {busyId === entry.id
                ? "Working..."
                : "Load for Preview"}
            </Button>

            <Button
              variant="outline"
              disabled={busyId !== null}
              onClick={() => {
                setEditingId(entry.id);
                setEditedName(entry.label ?? "");
              }}
            >
              Rename
            </Button>

            <Button
              variant="outline"
              disabled={busyId !== null}
              onClick={() =>
                void handleDelete(entry)
              }
            >
              Delete
            </Button>
          </div>
        </div>
      ))}
    </section>
  );
}
