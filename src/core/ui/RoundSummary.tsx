import type { ReactNode } from "react";
import { courseInfo } from "../course.ts";
import { Button } from "./Button.tsx";
import { Card } from "./Card.tsx";
import { t } from "../i18n/index.ts";

type RoundSummaryProps = {
  score: number;
  total: number;
  /** Missed items to show under "Remember these". */
  mistakes: { key: string; answer: ReactNode; given: ReactNode }[];
  onPlayAgain: () => void;
  onBack: () => void;
  /** Text of the back button; default "Change topic". */
  backLabel?: string;
};

/** Shared end-of-round screen for quiz modules: score + missed words. */
export function RoundSummary({ score, total, mistakes, onPlayAgain, onBack, backLabel = t("Change topic") }: RoundSummaryProps) {
  const perfect = mistakes.length === 0;

  return (
    <div className="space-y-4">
      <Card className="text-center">
        <p className="text-4xl" aria-hidden="true">
          {perfect ? "🏆" : score >= total / 2 ? "👍" : "💪"}
        </p>
        <h2 className="mt-2 text-xl font-bold">{t("{score} / {total} correct", { score, total })}</h2>
        <p className="text-stone-600 dark:text-stone-400">
          {perfect ? t("{perfect} Everything right.", { perfect: courseInfo().perfect }) : t("Words you missed come back sooner.")}
        </p>
      </Card>

      {!perfect && (
        <Card>
          <h3 className="mb-2 font-semibold">{t("Remember these")}</h3>
          <ul className="divide-y divide-stone-200 dark:divide-stone-800">
            {mistakes.map((mistake) => (
              <li key={mistake.key} className="flex items-baseline justify-between gap-3 py-2">
                <span className="text-lg font-semibold">{mistake.answer}</span>
                <span className="text-right text-sm text-stone-500">
                  {t("you said")} <s>{mistake.given}</s>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={onBack}>
          {backLabel}
        </Button>
        <Button onClick={onPlayAgain}>{t("Play again")}</Button>
      </div>
    </div>
  );
}
