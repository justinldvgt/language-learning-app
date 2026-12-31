/** The filled part of a progress bar. Put it into a rounded track with `overflow-hidden`. */
export function BarFill({ percent }: { percent: number }) {
  const hidden = 100 - Math.min(100, Math.max(0, percent));
  return <span className="block h-full rounded-full bar-fill" style={{ transform: `translateX(-${hidden}%)` }} />;
}
