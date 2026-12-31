import { useState } from "react";
import { Link } from "react-router";
import { addDays, toDayKey } from "../core/dates.ts";
import { getHistory, type HistoryAnswer, type HistorySession } from "../core/history.ts";
import { Card } from "../core/ui/Card.tsx";
import { Figure } from "../core/ui/Figure.tsx";
import { PageHeader } from "../core/ui/PageHeader.tsx";
import { useToday } from "../core/useToday.ts";
import { modules } from "../modules/registry.ts";
import { locale, msg, t } from "../core/i18n/index.ts";

/** "Today", "Yesterday" or "Saturday, 19 December". */
function dayTitle(day: string, start: number, today: string): string {
  if (day === today) return t("Today");
  if (day === addDays(today, -1)) return t("Yesterday");
  return new Date(start).toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "long" });
}

/** The last practice sessions with every question and answer (Progress → Practice history). */
export default function HistoryPage() {
  const today = useToday();
  const [history] = useState(() => getHistory().reverse()); // newest first
  const [mistakesOnly, setMistakesOnly] = useState(false);

  const visible = history
    .map((session) => ({ session, answers: mistakesOnly ? session.answers.filter((a) => !a.correct) : session.answers }))
    .filter(({ answers }) => answers.length > 0);

  return (
    <div>
      <Link to="/progress" className="on-backdrop mb-3 inline-block text-sm font-medium underline-offset-2 hover:underline">{t("← Progress")}</Link>
      <PageHeader icon="🕘" title={t("Practice history")} description={t("Your **last 30 sessions** with every question and your answer. Tap one to open it.")} />

      {history.length === 0 ? (
        <Card className="text-center">
          <Figure name="loupe" />
          <p className="font-semibold">{t("Nothing here yet")}</p>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{t("From now on, every exercise you do is saved here.")}</p>
        </Card>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <label className="on-backdrop flex min-h-11 items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={mistakesOnly}
                onChange={(event) => setMistakesOnly(event.target.checked)}
                className="size-5 accent-amber-500" /> {t("Mistakes only")}
            </label>
            <Link to="/mistakes" className="on-backdrop font-medium underline underline-offset-2">{t("🔁 Practise your mistakes")}</Link>
          </div>
          {visible.length === 0 && <Card className="text-center font-semibold">{t("🎉 No mistakes in these sessions.")}</Card>}
          <div className="space-y-3">
            {visible.map(({ session, answers }, i) => {
              const day = toDayKey(new Date(session.start));
              const isNewDay = i === 0 || day !== toDayKey(new Date(visible[i - 1].session.start));
              return (
                <div key={session.start}>
                  {isNewDay && <h2 className="on-backdrop mt-5 mb-2 w-fit font-bold">{dayTitle(day, session.start, today)}</h2>}
                  <SessionCard session={session} answers={answers} />
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/** Modules that no longer exist, but may still be in the history. */
const REMOVED: Record<string, { icon: string; title: string } | undefined> = { christmas: { icon: "🎄", title: msg("Christmas special") } };

function SessionCard({ session, answers }: { session: HistorySession; answers: HistoryAnswer[] }) {
  const module = modules.find((m) => m.id === session.moduleId) ?? REMOVED[session.moduleId];
  const correct = session.answers.filter((a) => a.correct).length;
  const time = new Date(session.start).toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit" });
  return (
    <Card>
      <details className="group">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
          <span className="text-2xl" aria-hidden="true">
            {module?.icon ?? "📝"}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{module ? t(module.title) : session.moduleId}</span>
            <span className="block text-sm text-stone-600 dark:text-stone-400">{time}</span>
          </span>
          <span className="shrink-0 font-semibold tabular-nums">{t("{correct} / {answers} right", { correct, answers: session.answers.length })}</span>
          <span aria-hidden="true" className="transition-transform group-open:rotate-90">
            ›
          </span>
        </summary>
        <ul className="mt-3 divide-y divide-stone-200 border-t border-stone-200 dark:divide-white/10 dark:border-white/10">
          {answers.map((answer, i) => (
            <AnswerRow key={i} answer={answer} />
          ))}
        </ul>
      </details>
    </Card>
  );
}

function AnswerRow({ answer: { question, given, answer, note, correct } }: { answer: HistoryAnswer }) {
  return (
    <li className="flex gap-3 py-3">
      <span
        className={`font-bold ${correct ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}
        role="img"
        aria-label={correct ? t("Right") : t("Wrong")}
      >
        {correct ? "✓" : "✗"}
      </span>
      <div className="min-w-0 break-words">
        <p className="text-sm text-stone-600 dark:text-stone-400">{question}</p>
        {answer && <p className="font-semibold">{answer}</p>}
        {given !== answer && (
          <p className={answer ? "text-sm" : "font-semibold"}>{t("You: {given}", { given })}</p>
        )}
        {note && <p className="mt-1 text-sm">💡 {note}</p>}
      </div>
    </li>
  );
}
