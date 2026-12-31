import { useState, type CSSProperties } from "react";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import type { WorkspaceResource } from "@/types/playerWorkspace";
import type { ResourceEdit } from "@/lib/workspace/core/resourceEditActions";
import { isResourceActive } from "@/lib/workspace/core/resourceActivity";
import WorkspaceResourceRow from "./WorkspaceResourceRow";

const REGIONS = [
  { id: 1, label: "Surface" },
  { id: 2, label: "Antumbra" },
  { id: 3, label: "Penumbra" },
  { id: 4, label: "Umbra" },
] as const;

interface Props {
  resources: WorkspaceResource[];
  farmingRegionId: number;
  disabled?: boolean;
  onRegionChange: (regionId: number, changedAtMs: number) => void;
  onSave: (id: number, edit: ResourceEdit) => void;
}

/** A live, independent rail outside the scrolling upgrade content. */
export default function WorkspaceResourceSidebar({
  resources, farmingRegionId, disabled = false, onRegionChange, onSave
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const toggleLabel = expanded ? "Switch to compact resource view" : "Expand resources for editing";
  const Icon = expanded ? ChevronsRight : ChevronsLeft;

  return (
    <aside aria-label="Resources and farming region"
      className={`order-first flex min-h-0 min-w-0 max-h-[min(38dvh,22rem)] flex-col overflow-hidden
        rounded-xl border border-slate-800 bg-[#111827] md:order-last md:max-h-none
        ${expanded ? "md:w-80" : "md:w-44"}`}>
      <div className="shrink-0 border-b border-slate-800 p-2.5">
        <div className="mb-2 flex items-center justify-between gap-1">
          <h3 className="text-sm font-semibold text-white">Resources</h3>
          <button type="button" onClick={() => setExpanded(value => !value)}
            aria-expanded={expanded} aria-controls="core-resource-groups"
            aria-label={toggleLabel} title={toggleLabel}
            className="flex size-7 shrink-0 items-center justify-center rounded-md border border-slate-700
              text-slate-300 hover:border-cyan-500/60 hover:text-cyan-300
              focus-visible:outline-2 focus-visible:outline-cyan-400">
            <Icon size={16} aria-hidden="true"/>
          </button>
        </div>
        <fieldset disabled={disabled} className="min-w-0 border-0 p-0">
          <legend className="mb-1.5 text-xs font-medium text-slate-400" title="Changes the simulated farming region, not imported progression">
            Farming region
          </legend>
          <div className="grid grid-cols-4 gap-0.5 rounded-md border border-slate-700 bg-slate-900 p-0.5 md:grid-cols-2">
            {REGIONS.map(region => (
              <button type="button" key={region.id}
                aria-pressed={farmingRegionId === region.id}
                onClick={() => onRegionChange(region.id, Date.now())}
                className={`min-w-0 rounded px-1 py-1.5 text-xs font-medium transition-colors
                  focus-visible:outline-2 focus-visible:outline-cyan-400 disabled:opacity-50
                  ${farmingRegionId === region.id ? "bg-cyan-700 text-white" : "text-slate-300 hover:bg-slate-800"}`}>
                {region.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <div id="core-resource-groups" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 pb-2.5">
        <fieldset disabled={disabled} className="min-w-0 border-0 p-0">
          {(["Fragment", "Specimen"] as const).map(resourceType => {
            const isSpecimen = resourceType === "Specimen";
            const group = resources.filter(resource => resource.resourceType === resourceType && resource.resourceTypeId !== 10);
            if (expanded && isSpecimen) {
              group.sort((a, b) => b.resourceName.localeCompare(a.resourceName));
            }
            return (
              <section key={resourceType} className="mt-2.5">
                <h4 className="mb-1 text-xs font-semibold text-slate-400">
                  {resourceType === "Fragment" ? "Fragments" : "Specimens"}
                </h4>
                <div className={`grid md:grid-cols-1 md:divide-y md:divide-slate-800
                  max-md:[&>*]:border-b max-md:[&>*]:border-slate-800
                  ${expanded
                    ? "relative grid-cols-1 gap-x-4 min-[560px]:max-md:grid-cols-2 after:pointer-events-none after:absolute after:inset-y-0 after:left-1/2 after:w-px after:-translate-x-1/2 after:bg-slate-700 after:hidden min-[560px]:max-md:after:block"
                    : isSpecimen
                      ? "grid-cols-2 gap-x-2 min-[560px]:max-md:grid-cols-5 min-[560px]:max-md:gap-x-1 min-[560px]:max-md:[&>*]:gap-1"
                      : "grid-cols-2 gap-x-2 min-[560px]:max-md:grid-cols-4"}
                  ${expanded && isSpecimen
                    ? "min-[560px]:max-md:grid-flow-col min-[560px]:max-md:grid-rows-[repeat(var(--specimen-rows),auto)]"
                    : ""}`}
                  style={expanded && isSpecimen
                    ? { "--specimen-rows": Math.max(1, Math.ceil(group.length / 2)) } as CSSProperties
                    : undefined}>
                  {group.map(resource => (
                    <WorkspaceResourceRow key={resource.resourceTypeId}
                      resource={resource} compact={!expanded}
                      active={isResourceActive(resource.resourceTypeId, resource.resourceType, farmingRegionId)}
                      onSave={onSave}/>
                  ))}
                </div>
                {!group.length && <p className="py-1 text-xs text-slate-500">No imported resources.</p>}
              </section>
            );
          })}
        </fieldset>
      </div>
    </aside>
  );
}
