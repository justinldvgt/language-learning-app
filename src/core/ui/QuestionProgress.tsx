import { t } from "../i18n/index.ts";

/** "Question 3 of 10" with a bar that fills with every answer. For the rounds of the quiz modules. */
export function QuestionProgress({ index, total, answered }: { index: number; total: number; answered: boolean }) {
  const done = index + (answered ? 1 : 0);
  const label = t("Question {index} of {questions}", { index: index + 1, questions: total });
  return (
    <div className="flex items-center gap-3">
      <p className="on-backdrop shrink-0 text-sm text-stone-500 tabular-nums">{label}</p>
      <div
        className="glass-inset h-2.5 flex-1 overflow-hidden rounded-full"
        role="progressbar"
        aria-label={t("Questions answered")}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
      >
        <div
          className="bar-fill h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${(done / total) * 100}%` }}
        />
      </div>
    </div>
  );
}
