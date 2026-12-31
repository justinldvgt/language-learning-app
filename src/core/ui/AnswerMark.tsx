import { t } from "../i18n/index.ts";

/** ✓ or ✕ at the end of an answer button, so right and wrong don't depend on colour alone. */
export function AnswerMark({ correct }: { correct: boolean }) {
  return (
    <span className={`shrink-0 text-lg font-black ${correct ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}>
      <span aria-hidden="true">{correct ? "✓" : "✕"}</span>
      <span className="sr-only">{correct ? t("correct") : t("wrong")}</span>
    </span>
  );
}
