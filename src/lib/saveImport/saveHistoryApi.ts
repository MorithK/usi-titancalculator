
import { supabase } from "@/utils/supabase";

export interface SaveHistoryEntry {
  id: number;
  label: string | null;
  imported_at: string;
  game_version: string;
  sector_id: string | null;
  reintegrations: number | null;
}

export async function listSaveHistory():
  Promise<SaveHistoryEntry[]> {

    const { data, error } = await supabase
    .from("player_save_history")
    .select(
      "id, label, imported_at, game_version, sector_id, reintegrations"
    )
    .order("imported_at", { ascending: false })
    .order("id", { ascending: false });
  if (error) throw new Error(error.message);

  return data ?? [];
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
