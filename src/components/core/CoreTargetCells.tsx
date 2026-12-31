import { formatScientific } from "@/utils/resourceMath";
import { calculateTimeToAfford, formatTimeToAfford } from "@/utils/timeToAfford";
import type { CoreResourceRow } from "@/lib/workspace/core/coreResourceModel";
import { projectCoreTarget, type CoreBuyMode, type CoreCostDefinition } from "@/lib/workspace/core/coreBuyMode";
import AffordabilityProgress from "../AffordabilityProgress";
import { getResourceImageSrc } from "@/utils/resourceImages";

interface Props {
  definition?: CoreCostDefinition;
  level: number;
  currentAmount: string | null;
  resource?: CoreResourceRow;
  mode: CoreBuyMode;
  locked?: boolean;
}

function TimeCell({ amount, cost, resource }: {amount: string | null; cost: string | null; resource?: CoreResourceRow}) {
  // Income is paused for projection, but the last measurement remains a useful
  // hypothetical ETA. Never let the retained rate accrue inactive resources.
  const result = resource && cost !== null ? calculateTimeToAfford(amount, resource.resource_gain_rate, cost) : null;
  return <td className={`py-3 pl-4 pr-4 text-right font-mono ${resource?.gain_active === false ? "opacity-40" : ""} ${result?.status === "ready" ? "text-green-400" : "text-slate-300"}`}
    title={resource?.gain_active === false ? "Static estimate at the last known resource gain rate" : undefined}>
    {result && result.status !== "unreachable" ? formatTimeToAfford(result) : "—"}
  </td>;
}

export default function CoreTargetCells({definition, level, currentAmount, resource, mode, locked}: Props) {
  const valid = definition && !locked && Number.isSafeInteger(level) && level >= 0 && level <= 2147483647;
  const estimate = valid ? projectCoreTarget(definition, level, currentAmount ?? "0", mode) : null;
  const amount = currentAmount === null ? null : estimate?.projectedBalance ?? currentAmount;
  const icon = resource?.resource_name ? getResourceImageSrc(resource.resource_name) : null;
  return <>
    <td className="py-3 text-right font-mono text-cyan-400">
      {locked ? "Locked" : estimate?.limitReached ? "1,000+ levels" : estimate?.nextCost != null ? <>
        <span className="block text-xs text-slate-400">{estimate.projectedLevel} → {estimate.targetLevel}</span>
        <span className="inline-flex items-center justify-end gap-2">
          {formatScientific(estimate.nextCost)}
          {icon && <img src={icon} alt={resource?.resource_name} className="h-5 w-5 shrink-0 object-contain"/>}
        </span>
      </> : "—"}
    </td>
    <td className="py-3 pl-4 text-right">
      <AffordabilityProgress currentAmount={amount} targetCost={estimate?.nextCost ?? null} resourceName={resource?.resource_name} gainActive={resource?.gain_active}/>
    </td>
    <TimeCell amount={amount} cost={estimate?.nextCost ?? null} resource={resource}/>
    <td className="py-3 pl-4 text-right font-mono text-white border-l border-slate-600">
      {estimate && !estimate.limitReached && estimate.milestoneLevel === null ? "Maxed" : estimate?.milestoneLevel ?? "—"}
      {estimate?.milestoneLevel != null && estimate.milestonePurchaseLevel !== estimate.milestoneLevel &&
        <span className="block text-xs text-slate-400">via {estimate.milestonePurchaseLevel}</span>}
    </td>
    <td className="py-3 pl-4 text-right font-mono text-cyan-400">
      {estimate?.milestoneCost != null ? formatScientific(estimate.milestoneCost) : "—"}
    </td>
    <td className="py-3 pl-4 text-right">
      <AffordabilityProgress currentAmount={amount} targetCost={estimate?.milestoneCost ?? null} resourceName={resource?.resource_name} gainActive={resource?.gain_active}/>
    </td>
    <TimeCell amount={amount} cost={estimate?.milestoneCost ?? null} resource={resource}/>
  </>;
}
