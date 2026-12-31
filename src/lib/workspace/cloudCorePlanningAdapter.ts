import { supabase } from "@/utils/supabase";
import { decodeUSISave } from "@/lib/saveImport/decoder";
import { extractCorePlanning, type CorePlanningImport } from "@/lib/saveImport/extractors/corePlanning";
import { extractProgression } from "@/lib/saveImport/extractors/progression";
import type { PlayerSnapshot } from "@/types/playerWorkspace";

export async function restoreCorePlanning(
  userId: string,
  importedAt: string | null | undefined,
  progression: PlayerSnapshot["progression"],
  importString?: string
): Promise<CorePlanningImport | undefined> {
  let archived = importString;
  if (!archived) {
    // Permanent Crew checkpoint shares the original import transaction time,
    // whereas saving the simulated Core may advance player_saves.last_update.
    if (!importedAt || !Number.isFinite(Date.parse(importedAt))) return undefined;
    const {data, error} = await supabase.from("player_save_history")
      .select("import_string")
      .eq("user_id", userId)
      .gte("imported_at", new Date(Date.parse(importedAt)-30_000).toISOString())
      .lte("imported_at", importedAt)
      .order("imported_at", {ascending:false})
      .limit(2);
    if (error) throw Error(error.message);
    if (data?.length !== 1) return undefined;
    archived = data[0].import_string;
  }
  if (!archived) return undefined;
  const save = await decodeUSISave(archived);
  const p = extractProgression(save);
  if (p.currentRegionId !== progression.currentRegionId || p.currentSector !== progression.currentSector ||
      p.currentSectorId !== progression.currentSectorId) return undefined;
  return extractCorePlanning(save);
}
