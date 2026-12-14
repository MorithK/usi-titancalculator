import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Pencil, Save, X } from "lucide-react";
import { decodeUSISave } from "@/lib/saveImport/decoder";
import { extractProgression } from "@/lib/saveImport/extractors/progression";
import { formatArchivedSector } from "@/lib/saveImport/saveHistoryMetadata";
import {
  listSaveHistory,
  getSaveHistoryString,
  renameSaveHistory,
  updateSaveHistoryNotes,
  deleteSaveHistory,
  MAX_SAVE_NOTES_LENGTH,
  type SaveHistoryEntry
} from "@/lib/saveImport/saveHistoryApi";

interface SaveHistoryPanelProps {
  refreshKey: number;
  disabled?: boolean;
  onArchiveLoadingChange?: (loading: boolean) => void;
  onSelect: (exportString: string, entry: SaveHistoryEntry) => void;
  onRestore: (exportString: string, entry: SaveHistoryEntry) => Promise<void>;
}

export default function SaveHistoryPanel({
  refreshKey,
  disabled = false,
  onArchiveLoadingChange,
  onSelect,
  onRestore
}: SaveHistoryPanelProps) {
  const [entries, setEntries] = useState<SaveHistoryEntry[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  // Cache only display labels, never the complete archived export.
  const [sectorLabels, setSectorLabels] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [editing, setEditing] = useState<"name" | "notes" | null>(null);
  const [editedName, setEditedName] = useState("");
  const [editedNotes, setEditedNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const entry = entries.find(item => item.id === selectedId);
  const locked = disabled || loading || busyId !== null;
  const selectedSector = selectedId === null ? undefined : sectorLabels[selectedId];

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      setEditing(null);
      try {
        const result = await listSaveHistory();
        if (!cancelled) {
          setEntries(result);
          setSelectedId(current =>
            result.some(item => item.id === current)
              ? current
              : result[0]?.id ?? null
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unable to load save history.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [refreshKey]);

  // Legacy history stores only the raw sector ID. Decode the selected archive
  // locally to recover its actual region, even after a custom rename.
  useEffect(() => {
    if (!expanded || selectedId === null || selectedSector !== undefined || loading) return;
    let cancelled = false;
    const id = selectedId;
    async function readSector() {
      let label = "Unknown";
      try {
        const save = await decodeUSISave(await getSaveHistoryString(id));
        label = formatArchivedSector(extractProgression(save));
      } catch {
        // A missing or incompatible archive must not guess a region.
      }
      if (!cancelled) setSectorLabels(current => ({ ...current, [id]: label }));
    }
    void readSector();
    return () => { cancelled = true; };
  }, [expanded, selectedId, selectedSector, loading]);

  async function handleLoad(item: SaveHistoryEntry, direct = false) {
    if (locked || editing !== null) return;
    onArchiveLoadingChange?.(true);
    setBusyId(item.id);
    setError(null);
    try {
      const exportString = await getSaveHistoryString(item.id);
      if (direct) await onRestore(exportString, item);
      else onSelect(exportString, item);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load archived save.");
    } finally {
      setBusyId(null);
      onArchiveLoadingChange?.(false);
    }
  }

  async function handleEdit(item: SaveHistoryEntry) {
    const field = editing;
    if (!field) return;
    setBusyId(item.id);
    setError(null);
    try {
      if (field === "name") {
        await renameSaveHistory(item.id, editedName);
        setEntries(current => current.map(row =>
          row.id === item.id ? { ...row, label: editedName.trim() } : row
        ));
      } else {
        await updateSaveHistoryNotes(item.id, editedNotes);
        setEntries(current => current.map(row =>
          row.id === item.id ? { ...row, player_notes: editedNotes.trim() || null } : row
        ));
      }
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update saved details.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item: SaveHistoryEntry) {
    if (!window.confirm(
      `Delete "${item.label ?? "Unnamed save"}" from your save history?\n\n` +
      "This cannot be undone. Your active cloud save will not be affected."
    )) return;

    setBusyId(item.id);
    setError(null);
    try {
      await deleteSaveHistory(item.id);
      const remaining = entries.filter(row => row.id !== item.id);
      setEntries(remaining);
      setSelectedId(remaining[0]?.id ?? null);
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete save.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <details className="group rounded-lg border border-slate-700" onToggle={event => setExpanded(event.currentTarget.open)}>
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg p-4 hover:bg-slate-800/50 focus-visible:outline-2 focus-visible:outline-cyan-400 [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="text-slate-400 transition-transform group-open:rotate-90">▸</span>
        <span className="flex-1 font-semibold">Save History</span>
        <span className="text-sm text-slate-400">
          {loading ? "Loading…" : `${entries.length} saved ${entries.length === 1 ? "import" : "imports"}`}
        </span>
      </summary>

      <div className="space-y-4 border-t border-slate-700 p-4">
        <p className="text-sm text-slate-400">
          Choose a save to inspect its details. Load for Preview places it in the import field
          without changing your active cloud save. Load to Workspace restores the selected save directly after confirmation, replacing your current cloud workspace.
        </p>

        {loading && <p className="text-sm text-slate-400">Loading saved imports…</p>}
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        {!loading && entries.length === 0 && !error && (
          <p className="text-sm text-slate-400">No archived imports yet.</p>
        )}

        {entries.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="min-w-0 space-y-3">
              <label className="block space-y-1 text-sm font-medium">
                <span>Saved game</span>
                <select
                  aria-label="Select archived save"
                  value={selectedId ?? ""}
                  disabled={locked}
                  onChange={event => {
                    setSelectedId(Number(event.target.value));
                    setEditing(null);
                    setError(null);
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
                >
                  {entries.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.label ?? "Unnamed save"}
                    </option>
                  ))}
                </select>
              </label>

              {entry && <>
                {editing === "name" && (
                  <label className="block space-y-1 text-sm">
                    <span>Edit save name</span>
                    <input
                      value={editedName}
                      maxLength={120}
                      disabled={locked}
                      onChange={event => setEditedName(event.target.value)}
                      className="w-full rounded border border-slate-600 bg-slate-900 px-3 py-2"
                    />
                  </label>
                )}
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                  <dt className="text-slate-400">Sector</dt><dd>{selectedSector ?? "Loading…"}</dd>
                  <dt className="text-slate-400">Reintegrations</dt><dd>{entry.reintegrations ?? "Unknown"}</dd>
                  <dt className="text-slate-400">Game version</dt><dd>{entry.game_version}</dd>
                  <dt className="text-slate-400">Imported</dt><dd>{new Date(entry.imported_at).toLocaleString()}</dd>
                </dl>
              </>}
            </div>

            {entry && (
              <div className="min-w-0 space-y-2">
                <div className="flex min-h-7 items-center justify-between gap-2">
                  <p className="text-sm font-medium">Player notes</p>
                  <div className="flex items-center gap-1">
                    {editing === "notes" ? (
                      <>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label="Save player notes"
                          title="Save notes"
                          disabled={locked}
                          className="text-cyan-300 hover:bg-cyan-900/50 hover:text-cyan-100"
                          onClick={() => void handleEdit(entry)}
                        >
                          <Save aria-hidden="true" className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label="Cancel editing player notes"
                          title="Cancel editing"
                          disabled={locked}
                          className="text-slate-400 hover:text-white"
                          onClick={() => setEditing(null)}
                        >
                          <X aria-hidden="true" className="size-4" />
                        </Button>
                      </>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Edit player notes"
                        title="Edit notes"
                        disabled={locked || editing !== null}
                        className="text-slate-400 hover:text-cyan-300"
                        onClick={() => {
                          setEditedNotes(entry.player_notes ?? "");
                          setEditing("notes");
                          setError(null);
                        }}
                      >
                        <Pencil aria-hidden="true" className="size-4" />
                      </Button>
                    )}
                  </div>
                </div>
                {editing === "notes" ? (
                  <textarea
                    aria-label="Edit player notes"
                    value={editedNotes}
                    maxLength={MAX_SAVE_NOTES_LENGTH}
                    rows={5}
                    disabled={locked}
                    onChange={event => setEditedNotes(event.target.value)}
                    className="w-full resize-y rounded-lg border border-cyan-500/70 bg-slate-700 p-3 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
                  />
                ) : (
                  <div className="min-h-24 max-h-48 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-slate-700 bg-slate-900/50 p-3 text-sm">
                    {entry.player_notes || <span className="text-slate-400">No description added.</span>}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {entry && (
          <div className="flex flex-wrap gap-2">
            {editing === "name" ? <>
              <Button
                disabled={locked || !editedName.trim()}
                onClick={() => void handleEdit(entry)}
              >
                {busyId !== null ? "Working…" : "Save Name"}
              </Button>
              <Button variant="outline" disabled={locked} onClick={() => setEditing(null)}>Cancel</Button>
            </> : <>
              <Button disabled={locked || editing !== null} onClick={() => void handleLoad(entry, true)}>
                {busyId !== null ? "Working…" : "Load to Workspace"}
              </Button>
              <Button variant="outline" disabled={locked || editing !== null} onClick={() => void handleLoad(entry)}>
                Load for Preview
              </Button>
              <Button variant="outline" disabled={locked || editing !== null} onClick={() => {
                setEditedName(entry.label ?? "");
                setEditing("name");
              }}>Rename</Button>
              <Button variant="outline" disabled={locked || editing !== null} onClick={() => void handleDelete(entry)}>Delete</Button>
            </>}
          </div>
        )}
      </div>
    </details>
  );
}
