import { useState } from "react";
import { Link } from "react-router";
import { t } from "../../core/i18n/index.ts";
import { DayBars, longDate } from "./DayBars.tsx";
import type { DueDay } from "./stats.ts";

const cards = (n: number) => (n === 1 ? t("1 card") : t("{n} cards", { n }));

/** How many flashcards come back on each of the next days. The first day is today and includes overdue cards. */
export function DueChart({ days }: { days: DueDay[] }) {
  const [active, setActive] = useState<number | null>(null);
  const today = days[0].cards;
  const shown = active !== null ? days[active] : null;

  if (days.every((d) => d.cards === 0)) {
    return <p className="text-sm text-stone-600 dark:text-stone-400">{t("No flashcards planned yet. Rate a few cards, and you'll see here when they come back.")}</p>;
  }

  return (
    <div>
      <p>
        {today === 0 ? t("No cards to repeat today.") : today === 1 ? t("1 card to repeat today.") : t("{n} cards to repeat today.", { n: today })}
      </p>
      {today > 0 && (
        <Link to="/flashcards" className="inline-block py-2 font-medium text-(--accent-text) underline underline-offset-2">{t("🃏 Practise flashcards")}</Link>
      )}

      {/* Readout of the hovered bar (or a hint). */}
      <p className="mt-2 mb-2 min-h-10 sm:min-h-5 text-sm text-stone-600 dark:text-stone-400" aria-live="polite">
        {shown ? (
          <>
            <span className="font-medium text-stone-900 dark:text-stone-100">{longDate(shown.day)}:</span> {cards(shown.cards)}
          </>
        ) : (
          t("Hover or tap a bar for details.")
        )}
      </p>

      <DayBars
        bars={days.map((d) => ({ day: d.day, value: d.cards }))}
        max={Math.max(...days.map((d) => d.cards))}
        today={0}
        active={active}
        onActive={setActive}
      />

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-stone-500">{t("Show as table")}</summary>
        <table className="mt-2 w-full text-left tabular-nums">
          <thead className="text-stone-500">
            <tr>
              <th className="font-normal">{t("Day")}</th>
              <th className="font-normal">{t("Cards")}</th>
            </tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.day} className="border-t border-stone-100 dark:border-stone-800">
                <td>{longDate(d.day)}</td>
                <td>{d.cards}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
