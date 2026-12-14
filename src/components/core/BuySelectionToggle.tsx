interface BuySelectionToggleProps {
  eligibleCount: number;
  selectedCount: number;
  disabled?: boolean;
  onToggle: () => void;
  panelName: string;
}

/** A mixed selection selects all; a fully selected table clears all. */
export default function BuySelectionToggle({
  eligibleCount, selectedCount, disabled = false, onToggle, panelName
}: BuySelectionToggleProps) {
  const all = eligibleCount > 0 && selectedCount === eligibleCount;
  const mixed = selectedCount > 0 && !all;
  const label = all ? "Clear all" : "Select all";
  return (
    <div className="flex items-center justify-center gap-2">
      <span>Buy</span>
      <input
        type="checkbox"
        ref={node => { if (node) node.indeterminate = mixed; }}
        checked={all}
        disabled={disabled || eligibleCount === 0}
        onChange={onToggle}
        aria-label={`${label} ${panelName} upgrades`}
        title={label}
        className="h-4 w-4 cursor-pointer accent-cyan-500 disabled:opacity-40"
      />
    </div>
  );
}
