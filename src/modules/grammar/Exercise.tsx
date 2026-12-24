import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { recordAnswer } from "../../core/activity.ts";
import { saveResult } from "../../core/bestResults.ts";
import { toDayKey } from "../../core/dates.ts";
import { markDone } from "../../core/suggestion.ts";
import { shuffle } from "../../core/random.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { Rich } from "../../core/ui/Rich.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { BEST_KEY, DONE_KEY, isPassed, QUESTIONS_PER_ROUND } from "./progress.ts";
import type { GrammarTopic } from "./topics.ts";
import { courseInfo, getCourse } from "../../core/course.ts";
import { t } from "../../core/i18n/index.ts";

/** A new round: some of the topic's questions, in random order, with shuffled options. */
function newRound(topic: GrammarTopic) {
  return shuffle(topic.questions)
    .slice(0, QUESTIONS_PER_ROUND)
    .map((q) => ({ ...q, answer: q.options[0], options: shuffle(q.options) }));
}

/** Fill-the-gap questions, one at a time. Keys: 1–3 = choose, Enter = next. */
export function Exercise({ topic, next }: { topic: GrammarTopic; next: GrammarTopic | undefined }) {
  const [questions, setQuestions] = useState(() => newRound(topic));
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const total = questions.length;
  const question = questions[index]; // undefined once the round is finished
  const done = question === undefined;

  const answer = useCallback(
    (option: string) => {
      if (!question || chosen !== null) return;
      const isCorrect = option === question.answer;
      setChosen(option);
      if (isCorrect) setCorrect((n) => n + 1);
      recordAnswer({ moduleId: "grammar", correct: isCorrect, detail: { question: question.text, answer: question.answer, given: option } });
    },
    [chosen, question],
  );

  const goOn = useCallback(() => {
    if (chosen === null) return;
    if (index + 1 === total) {
      saveResult(BEST_KEY, topic.id, { correct, total });
      markDone(DONE_KEY, topic.id, toDayKey());
    }
    setIndex(index + 1);
    setChosen(null);
  }, [chosen, correct, index, topic.id, total]);

  function restart() {
    setQuestions(newRound(topic));
    setIndex(0);
    setCorrect(0);
    setChosen(null);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      const number = Number(event.key);
      if (question && number >= 1 && number <= question.options.length) answer(question.options[number - 1]);
      const onControl = event.target instanceof HTMLButtonElement || event.target instanceof HTMLAnchorElement;
      if (event.key === "Enter" && !onControl) goOn();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [answer, goOn, question]);

  const parts = useMemo(() => question?.text.split("___") ?? [], [question]);

  if (done) {
    const passed = isPassed({ correct, total });
    return (
      <Card className="text-center sm:p-6">
        <p className="text-5xl" aria-hidden="true">
          {correct === total ? "🏆" : passed ? "🎉" : "💪"}
        </p>
        <h2 className="mt-2 text-xl font-extrabold">{t("{correct} of {total} correct", { correct, total })}</h2>
        <p role="status" className="mt-1 text-stone-700 dark:text-stone-300">
          {passed ? `${t("Topic passed.")} ${courseInfo().wellDone}` : t("You need 80% to pass. Read the rule again and give it another try.")}
        </p>
        <div className="mt-5 grid gap-2">
          {passed && next && (
            <Link to={`/grammar/${next.id}`} className="gel flex min-h-12 items-center justify-center rounded-2xl px-5 font-bold text-stone-950">{t("Next topic: {title} →", { title: t(next.title) })}</Link>
          )}
          <Button variant={passed && next ? "secondary" : "primary"} onClick={restart}>
            {passed ? t("Practise again") : t("Try again")}
          </Button>
          <Link to="/grammar" className="flex min-h-11 items-center justify-center text-sm font-medium underline underline-offset-4">{t("All grammar topics")}</Link>
        </div>
      </Card>
    );
  }

  const isCorrect = chosen === question.answer;
  function optionStyle(option: string): string {
    if (chosen === null) return "";
    if (option === question.answer) return "!border-emerald-500 !bg-emerald-50 dark:!bg-emerald-950";
    if (option === chosen) return "!border-rose-500 !bg-rose-50 dark:!bg-rose-950";
    return "opacity-50";
  }

  return (
    <Card className="sm:p-6">
      <div className="flex items-center justify-between text-sm font-bold tabular-nums">
        <h2>{t("Question {index} of {total}", { index: index + 1, total })}</h2>
        <span className="text-stone-500">{t("{correct} correct", { correct })}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full glass-inset" aria-hidden="true">
        <div className="h-full rounded-full bar-fill transition-all" style={{ width: `${((index + (chosen ? 1 : 0)) / total) * 100}%` }} />
      </div>

      <div className="mt-5 flex items-start gap-3">
        <div className="flex-1">
          <p lang={getCourse()} className="text-2xl leading-snug font-bold">
            {parts[0]}
            {chosen === null ? <span aria-label={t("gap")}>___</span> : <strong className="underline underline-offset-4">{question.answer}</strong>}
            {parts[1]}
          </p>
          <p className="mt-1 text-stone-600 dark:text-stone-400">{question.translation}</p>
        </div>
        {/* Hearing the sentence would give the answer away, so only after answering. */}
        {chosen !== null && <SpeakButton text={question.text.replace("___", question.answer === "–" ? "" : question.answer)} />}
      </div>

      <div className="mt-4 grid gap-2">
        {question.options.map((option, i) => (
          <Button
            key={option}
            variant="secondary"
            onClick={() => answer(option)}
            aria-keyshortcuts={String(i + 1)}
            className={`flex items-center gap-3 text-left ${optionStyle(option)}`}
          >
            <span className="text-sm text-stone-400 tabular-nums">{i + 1}</span>
            <span lang={getCourse()} className="flex-1">
              {option}
            </span>
            {chosen !== null && option === question.answer && <span aria-label={t("correct")}>✓</span>}
            {chosen === option && !isCorrect && <span aria-label={t("wrong")}>✕</span>}
          </Button>
        ))}
      </div>

      <div aria-live="polite">
        {chosen !== null && (
          <p className="glass-inset mt-3 rounded-2xl px-4 py-3">
            <span className={`font-bold ${isCorrect ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}>
              {isCorrect ? `${courseInfo().right} ` : t("Not quite. ")}
            </span>
            <Rich text={t(question.why)} />
          </p>
        )}
      </div>
      {chosen !== null && (
        <Button className="mt-3 w-full" onClick={goOn} autoFocus>
          {index + 1 === total ? t("See result") : t("Next")}
        </Button>
      )}
    </Card>
  );
}
