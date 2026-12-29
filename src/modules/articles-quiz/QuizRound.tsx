import { useCallback, useEffect, useRef, useState } from "react";
import { recordAnswer } from "../../core/activity.ts";
import { askedFor } from "../../core/history.ts";
import type { Article, SwedishArticle, Word } from "../../core/content/index.ts";
import { courseInfo, getCourse } from "../../core/course.ts";
import { bareText, pluralText, withArticle } from "../../core/words.ts";
import { loadQuizStats, recordQuizResult } from "../../core/quizStats.ts";
import { getGrammarNotes } from "../../core/grammar.ts";
import { Button } from "../../core/ui/Button.tsx";
import { GrammarNote } from "../../core/ui/GrammarNote.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { STATS_KEY } from "./questions.ts";
import { t } from "../../core/i18n/index.ts";

type AnyArticle = Article | SwedishArticle;

/** One answered question. */
export type QuizAnswer = { word: Word; chosen: AnyArticle; correct: boolean };

type QuizRoundProps = {
  questions: Word[];
  onFinish: (answers: QuizAnswer[]) => void;
  onQuit: () => void;
};

/** Colors by gender, a common learning aid: der = blue, die = red, das = green. Swedish: en = blue, ett = green. */
export const ARTICLE_COLORS: Record<AnyArticle, string> = {
  der: "bg-blue-600 text-white",
  die: "bg-rose-600 text-white",
  das: "bg-emerald-700 text-white",
  en: "bg-blue-600 text-white",
  ett: "bg-emerald-700 text-white",
};
export const ARTICLE_TEXT: Record<AnyArticle, string> = {
  der: "text-sky-600 dark:text-sky-400",
  die: "text-rose-600 dark:text-rose-400",
  das: "text-emerald-600 dark:text-emerald-400",
  en: "text-sky-600 dark:text-sky-400",
  ett: "text-emerald-600 dark:text-emerald-400",
};

/**
 * Asks for the article of each noun: der/die/das, or en/ett in the Swedish course.
 * After each answer: feedback, a short grammar note, then the learner presses "Next".
 * Keyboard: 1 / 2 / 3 = first / second / third article, Enter = next.
 */
export function QuizRound({ questions, onFinish, onQuit }: QuizRoundProps) {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<AnyArticle | null>(null);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const stats = useRef(loadQuizStats(STATS_KEY));

  const articles = courseInfo().articles as AnyArticle[];
  const word = questions[index];
  const isCorrect = chosen !== null && chosen === word.article;

  const answer = useCallback(
    (article: AnyArticle) => {
      if (chosen !== null) return; // already answered
      const correct = article === word.article;
      setChosen(article);
      setAnswers((list) => [...list, { word, chosen: article, correct }]);
      stats.current = recordQuizResult(STATS_KEY, stats.current, word.key, correct);
      recordAnswer({ moduleId: "articles-quiz", correct, wordKey: word.key, detail: askedFor(getCourse(), word, article) });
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

  // Keyboard shortcuts.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat) return;
      const number = Number(event.key);
      if (number >= 1 && number <= articles.length) answer(articles[number - 1]);
      if (event.key === "Enter" && !(event.target instanceof HTMLButtonElement)) next();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [answer, articles, next]);

  // Grammar notes after answering; after a mistake they also explain the article.
  // (The plural is already shown on the card, so its note is left out here.)
  const notes =
    chosen !== null
      ? getGrammarNotes(word, { mistake: isCorrect ? undefined : "article" }).filter((n) => !n.startsWith(t("Plural")))
      : [];

  return (
    <div className="space-y-5">
      <p className="on-backdrop w-fit text-sm text-stone-500 tabular-nums">{t("Question {index} of {questions}", { index: index + 1, questions: questions.length })}</p>

      {/* The noun */}
      <div
        className={`glass rounded-3xl border-2 p-8 text-center shadow-sm transition-colors ${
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
          {bareText(word)}
          </span>
          {/* Only after answering: hearing "der …" first would give the answer away. */}
          {chosen !== null && <SpeakButton text={withArticle(word)} />}
        </p>
        <p className="mt-2 text-stone-600 dark:text-stone-400">{word.english}</p>

        {/* Feedback, announced to screen readers */}
        <div aria-live="polite" className="mt-4 min-h-6">
          {chosen !== null &&
            (isCorrect ? (
              <p className="font-semibold text-emerald-600 dark:text-emerald-400">{courseInfo().right}</p>
            ) : (
              <p className="font-semibold text-rose-600 dark:text-rose-400">
                {t("Not quite: it's")} <span className="underline">{word.article}</span> {bareText(word)}.
              </p>
            ))}
          {chosen !== null && pluralText(word) && (
            <p className="text-sm text-stone-500">{pluralText(word)}</p>
          )}
        </div>
      </div>

      <GrammarNote notes={notes} />

      {/* Answer buttons */}
      <div className={`grid gap-3 ${articles.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
        {articles.map((article, i) => (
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

      {chosen !== null && (
        <Button variant="secondary" className="w-full" onClick={next} autoFocus>
          {index + 1 >= questions.length ? t("See results") : t("Next")}
        </Button>
      )}

      <div className="on-backdrop flex items-center justify-between text-sm text-stone-500">
        <button type="button" onClick={onQuit} className="underline-offset-2 hover:underline">{t("End round")}</button>
        <span className="hidden sm:inline">{t("Keys: {keys} · Enter next", { keys: articles.map((article, i) => `${i + 1} ${article}`).join(" · ") })}</span>
      </div>
    </div>
  );
}
