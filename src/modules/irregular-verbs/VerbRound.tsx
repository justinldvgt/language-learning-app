import { useCallback, useEffect, useRef, useState } from "react";
import { recordAnswer } from "../../core/activity.ts";
import { courseInfo } from "../../core/course.ts";
import { loadQuizStats, recordQuizResult } from "../../core/quizStats.ts";
import { Button } from "../../core/ui/Button.tsx";
import { AnswerMark } from "../../core/ui/AnswerMark.tsx";
import { QuestionProgress } from "../../core/ui/QuestionProgress.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { t } from "../../core/i18n/index.ts";
import { STATS_KEY, type VerbQuestion } from "./questions.ts";

/** One answered question. */
export type VerbAnswer = { question: VerbQuestion; given: string; correct: boolean };

type VerbRoundProps = {
  questions: VerbQuestion[];
  onFinish: (answers: VerbAnswer[]) => void;
  onQuit: () => void;
};

/** Pick the right form for the gap. Keys: 1 / 2 / 3 = choose, Enter = next. */
export function VerbRound({ questions, onFinish, onQuit }: VerbRoundProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<VerbAnswer[]>([]);
  const stats = useRef(loadQuizStats(STATS_KEY));

  const question = questions[index];
  const { verb } = question;
  const chosen = answers[index]?.given ?? null;
  const isCorrect = chosen === question.answer;
  const [before, after] = question.text.split("___");

  const answer = useCallback(
    (option: string) => {
      if (chosen !== null) return; // already answered
      const correct = option === question.answer;
      setAnswers((list) => [...list, { question, given: option, correct }]);
      stats.current = recordQuizResult(STATS_KEY, stats.current, question.key, correct);
      const detail = { question: `${question.text} (${question.verb.base})`, answer: question.answer, given: option };
      recordAnswer({ moduleId: "irregular-verbs", correct, detail });
    },
    [chosen, question],
  );

  const next = useCallback(() => {
    if (chosen === null) return;
    if (index + 1 >= questions.length) onFinish(answers);
    else setIndex(index + 1);
  }, [answers, chosen, index, onFinish, questions.length]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      const option = question.options[Number(event.key) - 1];
      if (option) answer(option);
      if (event.key === "Enter" && !(event.target instanceof HTMLButtonElement)) next();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [answer, next, question]);

  function optionStyle(option: string): string {
    if (chosen === null) return "";
    if (option === question.answer) return "!border-emerald-500 !bg-emerald-50 dark:!bg-emerald-950";
    if (option === chosen) return "!border-rose-500 !bg-rose-50 dark:!bg-rose-950";
    return "opacity-50";
  }

  return (
    <div className="space-y-4">
      <QuestionProgress index={index} total={questions.length} answered={chosen !== null} />

      <div className="glass rounded-3xl p-6 text-center">
        <p className="text-stone-600 dark:text-stone-400">
          <strong lang="en">{verb.base}</strong> · <span lang="de">{verb.german}</span>
        </p>
        <p lang="en" className="mt-3 text-2xl leading-snug font-bold">
          {before}
          {chosen === null ? <span aria-label={t("gap")}>___</span> : <strong className="underline underline-offset-4">{question.answer}</strong>}
          {after}
        </p>
        <div aria-live="polite" className="mt-4 min-h-14">
          {chosen !== null && (
            <>
              <p className={`font-semibold ${isCorrect ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}>
                {isCorrect ? courseInfo().right : t("Not quite. ")}
              </p>
              <p lang="en" className="mt-1 flex items-center justify-center gap-2 font-semibold">
                {verb.base} – {verb.past} – {verb.participle}
                <SpeakButton text={question.text.replace("___", question.answer)} size="sm" />
              </p>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-2">
        {question.options.map((option, i) => (
          <Button
            key={option}
            variant="secondary"
            onClick={() => answer(option)}
            aria-keyshortcuts={String(i + 1)}
            className={`flex items-center gap-3 text-left ${optionStyle(option)}`}
          >
            <span className="text-sm text-stone-400 tabular-nums">{i + 1}</span>
            <span lang="en" className="flex-1">{option}</span>
            {chosen !== null && option === question.answer && <AnswerMark correct />}
            {chosen === option && !isCorrect && <AnswerMark correct={false} />}
          </Button>
        ))}
      </div>

      {chosen !== null && (
        <Button className="w-full" onClick={next} autoFocus>
          {index + 1 >= questions.length ? t("See results") : t("Next")}
        </Button>
      )}
      <button type="button" onClick={onQuit} className="on-backdrop min-h-10 text-sm text-stone-500 underline-offset-2 hover:underline">{t("End round")}</button>
    </div>
  );
}
