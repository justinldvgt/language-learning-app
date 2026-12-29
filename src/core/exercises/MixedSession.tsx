import { useState } from "react";
import { recordAnswer } from "../activity.ts";
import type { Word } from "../content/index.ts";
import { getCourse, otherLanguage, type Course } from "../course.ts";
import { askedFor } from "../history.ts";
import { getLevelFit } from "../levelFit.ts";
import { RoundSummary } from "../ui/RoundSummary.tsx";
import { ArticleExercise, ChoiceExercise, FlipExercise, TypeExercise, type ExerciseProps } from "./ExerciseViews.tsx";
import { learnText } from "../words.ts";
import { EXERCISE_LABELS, planMixedRound, type Exercise, type ExerciseKind } from "./plan.ts";
import { t } from "../i18n/index.ts";

const VIEWS: Record<ExerciseKind, (props: ExerciseProps) => React.JSX.Element> = {
  flip: FlipExercise,
  article: ArticleExercise,
  choice: ChoiceExercise,
  type: TypeExercise,
};

type Result = { word: Word; correct: boolean; given: string };

type MixedSessionProps = {
  /** Words to practise; a round picks up to `count` of them. */
  words: Word[];
  /** Words for wrong multiple-choice options (usually `words` plus all content words). */
  pool: Word[];
  /** Used to log answers, e.g. "my-exercises". */
  moduleId: string;
  count?: number;
  /** Back to the module's start screen. */
  onBack: () => void;
};

/**
 * A round that mixes all exercise types in random order, then shows the results.
 * Every answer counts for progress (daily goal, streak, words learned, mistakes).
 *
 *   <MixedSession words={myWords} pool={[...myWords, ...getAllWords()]} moduleId="my-module" onBack={…} />
 */
export function MixedSession({ words, pool, moduleId, count = 10, onBack }: MixedSessionProps) {
  const [round, setRound] = useState<Exercise[]>(() => planMixedRound(words, count, Math.random, getLevelFit()));
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const [finished, setFinished] = useState(false);

  if (round.length === 0) return null;

  if (finished) {
    const mistakes = results.filter((r) => !r.correct);
    return (
      <RoundSummary
        score={results.length - mistakes.length}
        total={results.length}
        mistakes={mistakes.map((r) => ({ key: r.word.key, answer: learnText(r.word), given: r.given }))}
        onPlayAgain={() => {
          setRound(planMixedRound(words, count, Math.random, getLevelFit()));
          setIndex(0);
          setResults([]);
          setFinished(false);
        }}
        onBack={onBack}
        backLabel={t("Back")}
      />
    );
  }

  const exercise = round[index];
  const View = VIEWS[exercise.kind];
  const isLast = index + 1 >= round.length;

  return (
    <div className="space-y-4">
      <div className="on-backdrop flex items-center justify-between text-sm text-stone-500">
        <span className="tabular-nums">
          {index + 1} / {round.length}
        </span>
        <span>{t(EXERCISE_LABELS[exercise.kind])}</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full glass-inset"
        role="progressbar"
        aria-label={t("Exercises done")}
        aria-valuemin={0}
        aria-valuemax={round.length}
        aria-valuenow={index}
      >
        <div className="h-full bar-fill transition-all" style={{ width: `${(index / round.length) * 100}%` }} />
      </div>

      {/* key: a fresh exercise screen for every question */}
      <View
        key={index}
        word={exercise.word}
        pool={pool}
        direction={exercise.direction}
        isLast={isLast}
        onAnswer={(correct, given) => {
          setResults((list) => [...list, { word: exercise.word, correct, given }]);
          const { kind, word, direction } = exercise;
          const course = getCourse();
          // The language of the answer.
          const language = kind === "flip" ? otherLanguage(course) : kind === "choice" ? (direction.split("-")[1] as Course) : course;
          recordAnswer({ moduleId, correct, wordKey: word.key, detail: askedFor(language, word, given) });
        }}
        onNext={() => (isLast ? setFinished(true) : setIndex(index + 1))}
      />

      <button type="button" onClick={onBack} className="on-backdrop text-sm text-stone-500 underline-offset-2 hover:underline">{t("End round")}</button>
    </div>
  );
}
