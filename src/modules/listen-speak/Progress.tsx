/** "3 / 10" plus a progress bar, shared by the rounds in this module. */
export function Progress({ index, total, label }: { index: number; total: number; label: string }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm text-stone-500">
        <span className="tabular-nums">
          {Math.min(index + 1, total)} / {total}
        </span>
        <span>{label}</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={index}
      >
        <div className="h-full bg-amber-500 transition-all" style={{ width: `${(index / total) * 100}%` }} />
      </div>
    </div>
  );
}
