import { useState } from "react";
import type { ChartDay } from "./stats.ts";
import { locale, msg, t } from "../../core/i18n/index.ts";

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

const weekday = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString(locale(), { weekday: "short" }).slice(0, 2);
const longDate = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "short" });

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
      <p className="mb-2 h-5 text-sm text-stone-600 dark:text-stone-400" aria-live="polite">
        {shown ? (
          <>
            <span className="font-medium text-stone-900 dark:text-stone-100">{longDate(shown.day)}:</span>{" "}
            {describe(shown)}
          </>
        ) : (
          t("Hover or tap a bar for details.")
        )}
      </p>

      <div className="relative h-40" onMouseLeave={() => setActive(null)}>
        {/* Goal line (answers only). */}
        {metric === "answers" && (
          <div
            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-stone-400 dark:border-stone-500"
            style={{ bottom: `${(goal / max) * 100}%` }}
          >
            <span className="absolute -top-4 right-0 text-[10px] text-stone-500">{t("goal {goal}", { goal })}</span>
          </div>
        )}
        {/* Baseline */}
        <div className="absolute inset-x-0 bottom-0 border-t border-stone-200 dark:border-stone-700" />

        <div className="absolute inset-0 flex items-end gap-0.5" aria-hidden="true">
          {days.map((d, i) => {
            const v = value(d) ?? 0;
            return (
              // The hit area is the full column, bigger than the bar itself.
              <div
                key={d.day}
                className="flex h-full flex-1 cursor-default items-end justify-center"
                onMouseEnter={() => setActive(i)}
                onClick={() => setActive(i)}
              >
                <div
                  className={`w-full max-w-6 rounded-t transition-colors ${
                    active === i ? "bg-amber-600 dark:bg-amber-300" : "bg-amber-500 dark:bg-amber-400"
                  }`}
                  style={{ height: v > 0 ? `max(${(v / max) * 100}%, 3px)` : 0 }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Day labels */}
      <div className="mt-1 flex gap-0.5 text-center text-[10px] text-stone-500" aria-hidden="true">
        {days.map((d, i) => (
          <span key={d.day} className={`flex-1 ${i === days.length - 1 ? "font-bold text-stone-700 dark:text-stone-300" : ""}`}>
            {i === days.length - 1 ? t("today") : weekday(d.day)}
          </span>
        ))}
      </div>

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
