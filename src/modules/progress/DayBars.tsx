import type { ReactNode } from "react";
import type { DayKey } from "../../core/dates.ts";
import { locale, t } from "../../core/i18n/index.ts";

const weekday = (day: DayKey) =>
  new Date(`${day}T12:00:00`).toLocaleDateString(locale(), { weekday: "short" }).slice(0, 2);
export const longDate = (day: DayKey) =>
  new Date(`${day}T12:00:00`).toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "short" });

type DayBarsProps = {
  bars: { day: DayKey; value: number }[];
  /** The value of a full-height bar. */
  max: number;
  /** Which bar is today. */
  today: number;
  /** The hovered or tapped bar. */
  active: number | null;
  onActive: (index: number | null) => void;
  /** Extra lines behind the bars, e.g. the daily goal. */
  children?: ReactNode;
};

/** One bar per day with the weekdays below. Hidden from screen readers: each chart has a table with the same numbers. */
export function DayBars({ bars, max, today, active, onActive, children }: DayBarsProps) {
  return (
    <div aria-hidden="true">
      <div className="relative h-40" onMouseLeave={() => onActive(null)}>
        {children}
        {/* Baseline */}
        <div className="absolute inset-x-0 bottom-0 border-t border-stone-200 dark:border-stone-700" />

        <div className="absolute inset-0 flex items-end gap-0.5">
          {bars.map(({ day, value }, i) => (
            // The hit area is the full column, bigger than the bar itself.
            <div
              key={day}
              className="flex h-full flex-1 cursor-default items-end justify-center"
              onMouseEnter={() => onActive(i)}
              onClick={() => onActive(i)}
            >
              <div
                className={`w-full max-w-6 rounded-t transition-colors ${
                  active === i ? "bg-amber-600 dark:bg-amber-300" : "bg-amber-500 dark:bg-amber-400"
                }`}
                style={{ height: value > 0 ? `max(${(value / max) * 100}%, 3px)` : 0 }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Day labels */}
      <div className="mt-1 flex gap-0.5 text-center text-[10px] text-stone-500">
        {bars.map(({ day }, i) => (
          // On phones "today" is wider than its bar, so it takes the place of the label next to it.
          <span
            key={day}
            className={`min-w-0 flex-1 ${
              i === today
                ? `flex font-bold whitespace-nowrap text-stone-700 sm:justify-center dark:text-stone-300 ${today === 0 ? "" : "justify-end"}`
                : Math.abs(i - today) === 1
                  ? "max-sm:invisible"
                  : ""
            }`}
          >
            {i === today ? t("today") : weekday(day)}
          </span>
        ))}
      </div>
    </div>
  );
}
