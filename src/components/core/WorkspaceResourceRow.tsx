import { useState } from "react";
import { Pencil, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { WorkspaceResource } from "@/types/playerWorkspace";
import { parseResourceValue, type ResourceEdit } from "@/lib/workspace/core/resourceEditActions";
import { formatScientific } from "@/utils/resourceMath";
import { getResourceImageSrc } from "@/utils/resourceImages";

export default function WorkspaceResourceRow({
  resource, active, onSave
}: {
  resource: WorkspaceResource;
  active: boolean;
  onSave: (id: number, edit: ResourceEdit) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("");
  const [initialAmount, setInitialAmount] = useState("");
  const [initialRate, setInitialRate] = useState("");
  const [error, setError] = useState("");
  const src = getResourceImageSrc(resource.resourceName);
  const inputClass = "w-full min-w-0 rounded-md border border-cyan-500/60 bg-slate-700 px-2 py-1.5 font-mono text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/50";
  function begin() {
    const formattedAmount = formatScientific(resource.amount, 2);
    const formattedRate = resource.perSecond === null ? "" : formatScientific(resource.perSecond, 2);
    setAmount(formattedAmount);
    setRate(formattedRate);
    setInitialAmount(formattedAmount);
    setInitialRate(formattedRate);
    setError("");
    setEditing(true);
  }
  function cancel() {
    setEditing(false);
    setError("");
  }
  function save() {
    try {
      // Compare the displayed drafts, not the full-precision live balance.
      // Equivalent scientific notation is also a no-op.
      const edit: ResourceEdit = {};
      if (amount.trim() !== initialAmount &&
          parseResourceValue(amount) !== parseResourceValue(initialAmount)) {
        edit.amount = amount;
      }
      if (rate.trim() !== initialRate) {
        const nextRate = rate.trim() === "" ? null : parseResourceValue(rate);
        const oldRate = initialRate === "" ? null : parseResourceValue(initialRate);
        if (nextRate !== oldRate) edit.perSecond = nextRate;
      }
      if (Object.keys(edit).length === 0) {
        cancel();
        return;
      }
      onSave(resource.resourceTypeId, edit);
      setError("");
      setEditing(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to edit resource.");
    }
  }
  return (
    <div className="space-y-2 border-b border-slate-800 py-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          {src && <img src={src} alt="" aria-hidden="true" className={`h-6 w-6 shrink-0 object-contain ${resource.resourceType === "Specimen" ? "brightness-0 invert" : ""}`}/>}
          <span className="break-words">{resource.resourceName}</span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {!editing && <div className="text-right font-mono text-sm">
            <div className="text-cyan-400">{formatScientific(resource.amount)}</div>
            <div className="text-xs text-slate-400">
              {resource.perSecond === null ? "Rate unavailable" : `${active ? "" : "Last known: "}${formatScientific(resource.perSecond)}/s`}
              {!active && " · Inactive"}
            </div>
          </div>}
          {editing ? <>
            <Button type="button" variant="ghost" size="icon" title="Save resource changes" aria-label={`Save ${resource.resourceName} changes`} className="text-cyan-300" onClick={save}><Save aria-hidden="true" className="size-4"/></Button>
            <Button type="button" variant="ghost" size="icon" title="Cancel editing" aria-label={`Cancel editing ${resource.resourceName}`} onClick={cancel}><X aria-hidden="true" className="size-4"/></Button>
          </> : <Button type="button" variant="ghost" size="icon" title="Edit resource" aria-label={`Edit ${resource.resourceName}`} onClick={begin} className="text-slate-400 hover:text-cyan-300"><Pencil aria-hidden="true" className="size-4"/></Button>}
        </div>
      </div>
      {editing && <form onSubmit={event=>{event.preventDefault();save();}} onKeyDown={event=>{
        if (event.key === "Enter" && event.target instanceof HTMLInputElement && !event.nativeEvent.isComposing) {
          event.preventDefault();
          if (!event.repeat) save();
        }
      }} className="grid gap-2 sm:grid-cols-2">
        <label className="min-w-0 space-y-1 text-xs text-slate-300">
          <span>Current amount</span>
          <input aria-label={`${resource.resourceName} amount`} value={amount} onChange={e=>setAmount(e.target.value)} className={inputClass} autoComplete="off" spellCheck={false}/>
        </label>
        <label className="min-w-0 space-y-1 text-xs text-slate-300">
          <span>{active ? "Gain per second" : "Last known gain per second"}</span>
          <input aria-label={`${resource.resourceName} gain per second`} value={rate} onChange={e=>setRate(e.target.value)} className={inputClass} placeholder="Unknown" autoComplete="off" spellCheck={false}/>
        </label>
        <p className="text-xs text-slate-400 sm:col-span-2">Enter to save. Scientific notation supported. Blank rate = unknown. {!active && "Inactive resources do not accrue. "}Changes affect this workspace only.</p>
        {error && <p role="alert" className="text-xs text-red-400 sm:col-span-2">{error}</p>}
      </form>}
    </div>
  );
}
