import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { recordAnswer } from "../../core/activity.ts";
import type { Word } from "../../core/content/index.ts";
import { courseInfo, getCourse, languagesOf, type Direction } from "../../core/course.ts";
import { askedFor } from "../../core/history.ts";
import { learnText, meaningText, textIn } from "../../core/words.ts";
import { loadQuizStats, recordQuizResult } from "../../core/quizStats.ts";
import { shuffle } from "../../core/random.ts";
import { Button } from "../../core/ui/Button.tsx";
import { AnswerMark } from "../../core/ui/AnswerMark.tsx";
import { QuestionProgress } from "../../core/ui/QuestionProgress.tsx";
import { getGrammarNotes } from "../../core/grammar.ts";
import { ExampleSentence } from "../../core/ui/ExampleSentence.tsx";
import { GrammarNote } from "../../core/ui/GrammarNote.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { pickDistractors } from "../../core/distractors.ts";
import { languageName, t } from "../../core/i18n/index.ts";

export type McAnswer = { word: Word; chosen: Word; correct: boolean };

type McRoundProps = {
  questions: Word[];
  /** All words the distractors may come from. */
  pool: Word[];
  direction: Direction;
  statsKey: string;
  onFinish: (answers: McAnswer[]) => void;
  onQuit: () => void;
};

/**
 * One multiple-choice round: 4 options per question.
 * Keyboard: 1–4 = choose, Enter = next.
 */
export function McRound({ questions, pool, direction, statsKey, onFinish, onQuit }: McRoundProps) {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<Word | null>(null);
  const [answers, setAnswers] = useState<McAnswer[]>([]);
  const stats = useRef(loadQuizStats(statsKey));

  const word = questions[index];
  // The 4 options for this question; recalculated only when the question changes.
  const options = useMemo(() => shuffle([word, ...pickDistractors(word, pool)]), [word, pool]);
  const isCorrect = chosen !== null && chosen.key === word.key;

  // What to show for a word on the question and on the buttons.
  const [askIn, answerIn] = languagesOf(direction);
  const isLearnedShown = askIn === getCourse();

  const answer = useCallback(
    (option: Word) => {
      if (chosen !== null) return;
      const correct = option.key === word.key;
      setChosen(option);
      setAnswers((list) => [...list, { word, chosen: option, correct }]);
      stats.current = recordQuizResult(statsKey, stats.current, word.key, correct);
      const detail = askedFor(answerIn, word, textIn(answerIn, option));
      recordAnswer({ moduleId: "multiple-choice", correct, wordKey: word.key, detail });
    },
    [answerIn, chosen, word, statsKey],
  );

  const next = useCallback(() => {
    if (chosen === null) return;
    if (index + 1 >= questions.length) onFinish(answers);
    else {
      setIndex(index + 1);
      setChosen(null);
    }
  }, [answers, chosen, index, onFinish, questions.length]);

  // Keyboard shortcuts.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat) return;
      const number = Number(event.key);
      if (number >= 1 && number <= options.length) answer(options[number - 1]);
      if (event.key === "Enter" && !(event.target instanceof HTMLButtonElement)) next();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [answer, next, options]);

  function optionStyle(option: Word): string {
    if (chosen === null) return "";
    if (option.key === word.key) return "!border-emerald-500 !bg-emerald-50 dark:!bg-emerald-950";
    if (option.key === chosen.key) return "!border-rose-500 !bg-rose-50 dark:!bg-rose-950";
    return "opacity-50";
  }

  return (
    <div className="space-y-5">
      <QuestionProgress index={index} total={questions.length} answered={chosen !== null} />

      <div className="rounded-3xl glass p-8 text-center">
        <p className="text-xs font-medium tracking-wide text-stone-500 uppercase">
          {isLearnedShown ? t("What does this mean?") : t("How do you say this in {language}?", { language: languageName(answerIn) })}
        </p>
        <p className="mt-2 flex items-center justify-center gap-3 text-3xl font-bold">
          <span>{textIn(askIn, word)}</span>
          {/* If the learned word is the question, it can always be heard.
              Otherwise hearing it would give the answer away, so only after answering. */}
          {(isLearnedShown || chosen !== null) && <SpeakButton text={learnText(word)} />}
        </p>

        <div aria-live="polite" className="mt-3 min-h-6">
          {chosen !== null && (
            <>
              <p className={`font-semibold ${isCorrect ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                {isCorrect ? courseInfo().right : t("Not quite: {word} = {word2}", { word: learnText(word), word2: meaningText(word) })}
              </p>
              <ExampleSentence word={word} className="mt-2" />
            </>
          )}
        </div>
      </div>

      <div className="grid gap-2">
        {options.map((option, i) => (
          <Button
            key={option.key}
            variant="secondary"
            onClick={() => answer(option)}
            aria-keyshortcuts={String(i + 1)}
            className={`flex items-center gap-3 text-left ${optionStyle(option)}`}
          >
            <span className="text-sm text-stone-400 tabular-nums">{i + 1}</span>
            <span className="min-w-0 flex-1">{textIn(answerIn, option)}</span>
            {chosen !== null && option.key === word.key && <AnswerMark correct />}
            {!isCorrect && chosen?.key === option.key && <AnswerMark correct={false} />}
          </Button>
        ))}
      </div>

      {chosen !== null && <GrammarNote notes={getGrammarNotes(word, { mistake: isCorrect ? undefined : "other" })} />}

      {chosen !== null && (
        <Button className="w-full" onClick={next} autoFocus>
          {index + 1 >= questions.length ? t("See results") : t("Next")}
        </Button>
      )}

      <div className="on-backdrop flex items-center justify-between text-sm text-stone-500">
        <button type="button" onClick={onQuit} className="underline-offset-2 hover:underline">{t("End round")}</button>
        <span className="hidden sm:inline">{t("Keys: 1–4 choose · Enter next")}</span>
      </div>
    </div>
  );
}
