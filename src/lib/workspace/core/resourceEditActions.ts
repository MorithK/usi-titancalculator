import Decimal from "decimal.js";
import type { PlayerSnapshot } from "@/types/playerWorkspace";
import { settleResourceCheckpoint } from "./resourceCheckpointActions";

export interface ResourceEdit {
  amount?: string;
  perSecond?: string | null;
}

/** Accept decimal/scientific notation without a native Number conversion. */
export function parseResourceValue(value: string): string {
  const text = value.trim();
  if (!/^[+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) {
    throw new Error("Enter a nonnegative number, e.g. 1.25e90.");
  }
  const parsed = new Decimal(text);
  if (!parsed.isFinite() || parsed.lt(0)) {
    throw new Error("Enter a finite nonnegative number.");
  }
  return parsed.toString();
}

/** Settle at the old rate, then change only the explicitly edited fields. */
export function editWorkspaceResource(
  snapshot: PlayerSnapshot,
  resourceId: number,
  edit: ResourceEdit,
  atMs: number
): PlayerSnapshot {
  const resource = snapshot.resources.find(item => item.resourceTypeId === resourceId);
  if (!resource || !["Fragment", "Specimen"].includes(resource.resourceType)) {
    throw new Error("Resource is not editable.");
  }
  const amount = edit.amount === undefined ? undefined : parseResourceValue(edit.amount);
  const rate = edit.perSecond === undefined || edit.perSecond === null
    ? edit.perSecond : parseResourceValue(edit.perSecond);
  if (amount === undefined && (rate === undefined ||
      (rate === null ? resource.perSecond === null :
        resource.perSecond !== null && new Decimal(rate).eq(resource.perSecond)))) return snapshot;
  if (!Number.isSafeInteger(atMs) || atMs < 0) throw new Error("Invalid edit timestamp.");
  const settled = settleResourceCheckpoint(snapshot, Math.max(atMs, snapshot.resourcesAsOfMs ?? atMs));
  return {
    ...settled,
    resources: settled.resources.map(item => item.resourceTypeId !== resourceId ? item : {
      ...item,
      amount: amount ?? item.amount,
      perSecond: rate === undefined ? item.perSecond : rate
      // rawPerSecond is evidence from the original import, not an override.
    })
  };
}
