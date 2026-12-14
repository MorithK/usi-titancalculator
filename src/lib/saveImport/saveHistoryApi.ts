
import { supabase } from "@/utils/supabase";

export interface SaveHistoryEntry {
  id: number;
  label: string | null;
  player_notes: string | null;
  imported_at: string;
  game_version: string;
  sector_id: string | null;
  reintegrations: number | null;
}

export async function listSaveHistory():
  Promise<SaveHistoryEntry[]> {

  // Fetch metadata only. Large export strings are retrieved on demand.
  const entries: SaveHistoryEntry[] = [];
  const pageSize = 200;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase
      .from("player_save_history")
      .select("id, label, player_notes, imported_at, game_version, sector_id, reintegrations")
      .order("imported_at", { ascending: false })
      .order("id", { ascending: false })
      .range(offset, offset + pageSize - 1);
    if (error) throw new Error(error.message);
    entries.push(...(data ?? []));
    if (!data || data.length < pageSize) return entries;
  }
}

export async function getSaveHistoryString(
  id: number
): Promise<string> {

  const { data, error } = await supabase
    .from("player_save_history")
    .select("import_string")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);

  return data.import_string;
}

export async function renameSaveHistory(
  id: number,
  label: string
): Promise<void> {

  const trimmed = label.trim();

  if (!trimmed || trimmed.length > 120) {
    throw new Error(
      "Save names must be between 1 and 120 characters."
    );
  }

  const { data, error } = await supabase
    .from("player_save_history")
    .update({ label: trimmed })
    .eq("id", id)
    .select("id");

  if (error) throw new Error(error.message);

  if (data?.length !== 1) {
    throw new Error("Save history entry not found.");
  }
}

export async function deleteSaveHistory(
  id: number
): Promise<void> {

  const { data, error } = await supabase
    .from("player_save_history")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) throw new Error(error.message);

  if (data?.length !== 1) {
    throw new Error("Save history entry not found.");
  }
}

export const MAX_SAVE_NOTES_LENGTH = 2000;

export async function updateSaveHistoryNotes(id: number, notes: string): Promise<void> {
  const trimmed = notes.trim();
  if (trimmed.length > MAX_SAVE_NOTES_LENGTH) {
    throw new Error("Save notes must not exceed 2000 characters.");
  }
  const { data, error } = await supabase
    .from("player_save_history")
    .update({ player_notes: trimmed || null })
    .eq("id", id)
    .select("id");
  if (error) throw new Error(error.message);
  if (data?.length !== 1) throw new Error("Save history entry not found.");
}
