type StatProps = {
  value: number | string;
  label: string;
};

/** A big number with a small label underneath, e.g. "12 / Due". */
export function Stat({ value, label }: StatProps) {
  return (
    <div className="text-center">
      <div className="text-2xl font-bold tabular-nums">{value}</div>
      <div className="text-xs text-stone-500">{label}</div>
    </div>
  );
}
