
import { usePlayerWorkspace } from "@/hooks/usePlayerWorkspace";
import { calculateAspectRank } from "@/lib/workspace/crew/crewAspectRank";
import type { SplicedAspect } from
  "@/lib/saveImport/extractors/splicedCrew";

function AspectRow({ aspect }: { aspect: SplicedAspect }) {
  const discipline = aspect.name === "Discipline";

  const rank = !discipline
    ? calculateAspectRank(aspect.level)
    : null;

  const allocated = Object.values(
    aspect.upgradeLevels
  ).reduce((total, value) => total + value, 0);

  return (
    <tr className="border-b border-slate-800">
      <td className="px-3 py-3">
        <div className="font-medium text-white">
          {aspect.name}
        </div>

        {aspect.live && (
          <span className="text-xs text-green-400">
            Selected
          </span>
        )}
      </td>

      <td className="px-3 py-3 text-right font-mono">
        {aspect.level}
      </td>

      <td className="px-3 py-3 text-right font-mono">
        {rank?.currentRank ?? "—"}
      </td>

      <td className="px-3 py-3 text-right font-mono">
        {rank?.levelsToNextRank ?? "—"}
      </td>

      <td className="px-3 py-3 text-right font-mono">
        {discipline ? "—" : aspect.resistanceLevel}
      </td>

      <td className="px-3 py-3 text-right font-mono">
        {discipline ? "—" : aspect.infusionLevel}
      </td>

      <td className="px-3 py-3 text-right font-mono">
        {discipline ? "—" : allocated}
      </td>
    </tr>
  );
}

export default function SplicedCrewPanel() {
  const { workspace } = usePlayerWorkspace();

  const members = workspace?.simulatedState.splicedCrew;

  if (!workspace || members === null || members === undefined) {
    return (
      <section className="rounded-xl border border-slate-700 p-6">
        <h3 className="font-semibold text-white">
          Spliced Crew data unavailable
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          Import a game save containing Spliced Crew
          progression to populate this section.
        </p>
      </section>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {members.map(member => (
        <section
          key={member.id}
          className="min-w-0 rounded-xl border border-slate-700
            bg-[#111827] p-4"
        >
          <div className="mb-4 flex items-start
            justify-between gap-3">
            <div>
              <h3 className="font-semibold text-cyan-400">
                {member.name}
              </h3>

              <p className="text-xs text-slate-400">
                {member.active
                  ? "Aspect training mode"
                  : "Adaptation mode"}
              </p>
            </div>

            <span className="text-xs text-slate-400">
              Read-only
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-155 text-sm">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="p-3 text-left">Aspect</th>
                  <th className="p-3 text-right">Level</th>
                  <th className="p-3 text-right">Rank</th>
                  <th className="p-3 text-right">Next</th>
                  <th className="p-3 text-right">Res.</th>
                  <th className="p-3 text-right">Infusion</th>
                  <th className="p-3 text-right">Allocated</th>
                </tr>
              </thead>

              <tbody>
                {member.aspects.map(aspect => (
                  <AspectRow
                    key={aspect.name}
                    aspect={aspect}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
