import { useCallback, useEffect, useRef, useState } from "react";
import { recordAnswer } from "../../core/activity.ts";
import type { Article, Word } from "../../core/content/index.ts";
import { loadQuizStats, recordQuizResult } from "../../core/quizStats.ts";
import { Button } from "../../core/ui/Button.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { getArticleHint } from "./hints.ts";
import { ARTICLES, STATS_KEY } from "./questions.ts";

/** One answered question. */
export type QuizAnswer = { word: Word; chosen: Article; correct: boolean };

type QuizRoundProps = {
  questions: Word[];
  onFinish: (answers: QuizAnswer[]) => void;
  onQuit: () => void;
};

/** Colors by gender, a common learning aid: der = blue, die = red, das = green. */
export const ARTICLE_COLORS: Record<Article, string> = {
  der: "bg-sky-600 text-white hover:bg-sky-500",
  die: "bg-rose-600 text-white hover:bg-rose-500",
  das: "bg-emerald-600 text-white hover:bg-emerald-500",
};
export const ARTICLE_TEXT: Record<Article, string> = {
  der: "text-sky-600 dark:text-sky-400",
  die: "text-rose-600 dark:text-rose-400",
  das: "text-emerald-600 dark:text-emerald-400",
};

/** After a correct answer, move on automatically after this many milliseconds. */
const AUTO_NEXT_MS = 900;

/**
 * Asks der/die/das for each noun.
 * Correct → short "Richtig!" and on to the next. Wrong → show the answer and wait for "Next".
 * Keyboard: 1 / 2 / 3 = der / die / das, Enter = next.
 */
export function QuizRound({ questions, onFinish, onQuit }: QuizRoundProps) {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<Article | null>(null);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const stats = useRef(loadQuizStats(STATS_KEY));

  const word = questions[index];
  const isCorrect = chosen !== null && chosen === word.article;

  const answer = useCallback(
    (article: Article) => {
      if (chosen !== null) return; // already answered
      const correct = article === word.article;
      setChosen(article);
      setAnswers((list) => [...list, { word, chosen: article, correct }]);
      stats.current = recordQuizResult(STATS_KEY, stats.current, word.key, correct);
      recordAnswer({ moduleId: "articles-quiz", correct: correct, wordKey: word.key });
    },
    [chosen, word],
  );

  const next = useCallback(() => {
    if (chosen === null) return;
    if (index + 1 >= questions.length) {
      onFinish(answers);
    } else {
      setIndex(index + 1);
      setChosen(null);
    }
  }, [answers, chosen, index, onFinish, questions.length]);

  // Correct answers move on by themselves.
  useEffect(() => {
    if (!isCorrect) return;
    const timer = setTimeout(next, AUTO_NEXT_MS);
    return () => clearTimeout(timer);
  }, [isCorrect, next]);

  // Keyboard shortcuts.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat) return;
      const number = Number(event.key);
      if (number >= 1 && number <= 3) answer(ARTICLES[number - 1]);
      if (event.key === "Enter" && !(event.target instanceof HTMLButtonElement)) next();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [answer, next]);

  const hint = chosen !== null ? getArticleHint(word) : null;

  return (
    <div className="space-y-5">
      <p className="text-sm text-stone-500 tabular-nums">
        Question {index + 1} of {questions.length}
      </p>

      {/* The noun */}
      <div
        className={`rounded-3xl border-2 bg-white p-8 text-center shadow-sm transition-colors dark:bg-stone-900 ${
          chosen === null
            ? "border-stone-200 dark:border-stone-800"
            : isCorrect
              ? "border-emerald-500"
              : "border-rose-500"
        }`}
      >
        <p className="flex items-center justify-center gap-3 text-4xl font-bold">
          <span>
          {chosen === null ? (
            <span className="text-stone-400">___ </span>
          ) : (
            <span className={ARTICLE_TEXT[word.article!]}>{word.article} </span>
          )}
          {word.german}
          </span>
          {/* Only after answering: hearing "der …" first would give the answer away. */}
          {chosen !== null && <SpeakButton text={`${word.article} ${word.german}`} />}
        </p>
        <p className="mt-2 text-stone-600 dark:text-stone-400">{word.english}</p>

        {/* Feedback, announced to screen readers */}
        <div aria-live="polite" className="mt-4 min-h-6">
          {chosen !== null &&
            (isCorrect ? (
              <p className="font-semibold text-emerald-600 dark:text-emerald-400">Richtig! ✓</p>
            ) : (
              <p className="font-semibold text-rose-600 dark:text-rose-400">
                Not quite: it's <span className="underline">{word.article}</span> {word.german}.
              </p>
            ))}
          {chosen !== null && word.plural && (
            <p className="text-sm text-stone-500">Plural: die {word.plural}</p>
          )}
        </div>
      </div>

      {hint && (
        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
          💡 {hint}
        </p>
      )}

      {/* Answer buttons */}
      <div className="grid grid-cols-3 gap-3">
        {ARTICLES.map((article, i) => (
          <Button
            key={article}
            onClick={() => answer(article)}
            disabled={chosen !== null && article !== chosen && article !== word.article}
            aria-keyshortcuts={String(i + 1)}
            className={`min-h-14 text-lg ${ARTICLE_COLORS[article]} ${
              chosen !== null && article === word.article ? "ring-4 ring-amber-300" : ""
            }`}
          >
            {article}
          </Button>
        ))}
      </div>

      {chosen !== null && !isCorrect && (
        <Button variant="secondary" className="w-full" onClick={next} autoFocus>
          {index + 1 >= questions.length ? "See results" : "Next"}
        </Button>
      )}

      <div className="flex items-center justify-between text-sm text-stone-500">
        <button type="button" onClick={onQuit} className="underline-offset-2 hover:underline">
          End round
        </button>
        <span className="hidden sm:inline">Keys: 1 der · 2 die · 3 das · Enter next</span>
      </div>
    </div>
  );
}
