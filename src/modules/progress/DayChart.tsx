import { useState } from "react";
import type { ChartDay } from "./stats.ts";
import { DayBars, longDate } from "./DayBars.tsx";
import { msg, t } from "../../core/i18n/index.ts";

type Metric = "answers" | "accuracy" | "minutes";

const METRICS: { id: Metric; label: string; unit: string }[] = [
  { id: "answers", label: msg("Answers"), unit: msg("answers") },
  { id: "minutes", label: msg("Minutes"), unit: "min" },
  { id: "accuracy", label: msg("Accuracy"), unit: "%" },
];

type DayChartProps = {
  days: ChartDay[];
  /** Daily goal, drawn as a dashed line on the "Answers" view. */
  goal: number;
};

/**
 * A bar chart of the last days: one bar per day, one metric at a time.
 * Hover or tap a bar to see its value; the same numbers are in the table below.
 */
export function DayChart({ days, goal }: DayChartProps) {
  const [metric, setMetric] = useState<Metric>("answers");
  const [active, setActive] = useState<number | null>(null);
  const { unit } = METRICS.find((m) => m.id === metric)!;

  const value = (d: ChartDay) => (metric === "accuracy" ? d.accuracy : d[metric]);
  const max =
    metric === "accuracy" ? 100 : Math.max(1, ...days.map((d) => d[metric]), metric === "answers" ? goal : 0);
  const shown = active !== null ? days[active] : null;
  const describe = (d: ChartDay) => {
    const v = value(d);
    if (d.answers === 0 || v === null) return t("no practice");
    return unit === "%" ? `${v}%` : `${v} ${t(unit)}`;
  };

  return (
    <div>
      {/* Metric switch: one measure at a time, so there is only ever one scale. */}
      <div className="mb-3 flex gap-1" role="group" aria-label={t("What to show")}>
        {METRICS.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={metric === m.id}
            onClick={() => setMetric(m.id)}
            className={`min-h-10 rounded-full px-3 py-1 text-sm transition ${
              metric === m.id
                ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                : "text-stone-600 hover:bg-(--inset-fill) dark:text-stone-400"
            }`}
          >
            {t(m.label)}
          </button>
        ))}
      </div>

      {/* Readout of the hovered bar (or a hint). */}
      <p className="mb-4 min-h-10 text-sm sm:mb-2 sm:min-h-5 text-stone-600 dark:text-stone-400" aria-live="polite">
        {shown ? (
          <>
            <span className="font-medium text-stone-900 dark:text-stone-100">{longDate(shown.day)}:</span>{" "}
            {describe(shown)}
          </>
        ) : (
          t("Hover or tap a bar for details.")
        )}
      </p>

      <DayBars
        bars={days.map((d) => ({ day: d.day, value: value(d) ?? 0 }))}
        max={max}
        today={days.length - 1}
        active={active}
        onActive={setActive}
      >
        {/* Goal line (answers only). */}
        {metric === "answers" && (
          <div
            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-stone-400 dark:border-stone-500"
            style={{ bottom: `${(goal / max) * 100}%` }}
          >
            <span className="absolute -top-4 right-0 text-[10px] text-stone-500">{t("goal {goal}", { goal })}</span>
          </div>
        )}
      </DayBars>

      {/* The same numbers as a table, for screen readers and anyone who prefers numbers. */}
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-stone-500">{t("Show as table")}</summary>
        <table className="mt-2 w-full text-left tabular-nums">
          <thead className="text-stone-500">
            <tr>
              <th className="font-normal">{t("Day")}</th>
              <th className="font-normal">{t("Answers")}</th>
              <th className="font-normal">{t("Minutes")}</th>
              <th className="font-normal">{t("Accuracy")}</th>
            </tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.day} className="border-t border-stone-100 dark:border-stone-800">
                <td>{longDate(d.day)}</td>
                <td>{d.answers}</td>
                <td>{d.minutes}</td>
                <td>{d.accuracy === null ? "–" : `${d.accuracy}%`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
