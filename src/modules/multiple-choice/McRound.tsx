import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { recordAnswer } from "../../core/activity.ts";
import { askedForEnglish, askedForGerman } from "../../core/history.ts";
import { withArticle, type Word } from "../../core/content/index.ts";
import { loadQuizStats, recordQuizResult } from "../../core/quizStats.ts";
import { shuffle } from "../../core/random.ts";
import { Button } from "../../core/ui/Button.tsx";
import { getGrammarNotes } from "../../core/grammar.ts";
import { ExampleSentence } from "../../core/ui/ExampleSentence.tsx";
import { GrammarNote } from "../../core/ui/GrammarNote.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { pickDistractors } from "../../core/distractors.ts";

/** "de-en": see German, pick English. "en-de": see English, pick German. */
export type Direction = "de-en" | "en-de";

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
  const promptText = direction === "de-en" ? withArticle(word) : word.english;
  const optionText = (w: Word) => (direction === "de-en" ? w.english : withArticle(w));

  const answer = useCallback(
    (option: Word) => {
      if (chosen !== null) return;
      const correct = option.key === word.key;
      setChosen(option);
      setAnswers((list) => [...list, { word, chosen: option, correct }]);
      stats.current = recordQuizResult(statsKey, stats.current, word.key, correct);
      const detail = direction === "de-en" ? askedForEnglish(word, option.english) : askedForGerman(word, withArticle(option));
      recordAnswer({ moduleId: "multiple-choice", correct, wordKey: word.key, detail });
    },
    [chosen, direction, word, statsKey],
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
      <p className="on-backdrop w-fit text-sm text-stone-500 tabular-nums">
        Question {index + 1} of {questions.length}
      </p>

      <div className="rounded-3xl glass p-8 text-center">
        <p className="text-xs font-medium tracking-wide text-stone-500 uppercase">
          {direction === "de-en" ? "What does this mean?" : "How do you say this in German?"}
        </p>
        <p className="mt-2 flex items-center justify-center gap-3 text-3xl font-bold">
          <span>{promptText}</span>
          {/* German → English: the German is the question, so it can always be heard.
              English → German: hearing it would give the answer away, so only after answering. */}
          {(direction === "de-en" || chosen !== null) && <SpeakButton text={withArticle(word)} />}
        </p>

        <div aria-live="polite" className="mt-3 min-h-6">
          {chosen !== null && (
            <>
              <p className={`font-semibold ${isCorrect ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                {isCorrect ? "Richtig! ✓" : `Not quite: ${withArticle(word)} = ${word.english}`}
              </p>
              <ExampleSentence example={word.example} highlight={word.german} className="mt-2" />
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
            <span>{optionText(option)}</span>
          </Button>
        ))}
      </div>

      {chosen !== null && <GrammarNote notes={getGrammarNotes(word, { mistake: isCorrect ? undefined : "other" })} />}

      {chosen !== null && (
        <Button className="w-full" onClick={next} autoFocus>
          {index + 1 >= questions.length ? "See results" : "Next"}
        </Button>
      )}

      <div className="on-backdrop flex items-center justify-between text-sm text-stone-500">
        <button type="button" onClick={onQuit} className="underline-offset-2 hover:underline">
          End round
        </button>
        <span className="hidden sm:inline">Keys: 1–4 choose · Enter next</span>
      </div>
    </div>
  );
}
