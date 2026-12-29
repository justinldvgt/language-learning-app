import { useMemo, useState } from "react";
import { Link } from "react-router";
import { getAllWords } from "../core/content/index.ts";
import { toDayKey } from "../core/dates.ts";
import { ChoiceExercise } from "../core/exercises/ExerciseViews.tsx";
import { pickHarderWords, pickPlacementWords, recommend, savePlacementResult, type PlacementAnswer } from "../core/placement.ts";
import { clearModuleLevels, getLevelFilter, setLevelFilter } from "../core/settings.ts";
import { Button } from "../core/ui/Button.tsx";
import { Card } from "../core/ui/Card.tsx";
import { PageHeader } from "../core/ui/PageHeader.tsx";
import { getCourse } from "../core/course.ts";
import { refreshLevel } from "../core/levels.ts";
import { t } from "../core/i18n/index.ts";

/** Placement test: 12 quick questions (English: up to 24) → a level recommendation the learner can apply. */
export default function PlacementPage() {
  const course = getCourse();
  const pool = useMemo(() => getAllWords(), []);
  const [questions, setQuestions] = useState(() => pickPlacementWords(pool));
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<PlacementAnswer[]>([]);
  const [applied, setApplied] = useState(false);

  const header = <PageHeader icon="🧭" title={t("Level test")} description={t("**A few quick questions** to find the right level for you.")} />;

  if (!started) {
    return (
      <div className="space-y-4">
        {header}
        <Card className="space-y-2 text-stone-700 dark:text-stone-300">
          <p>{course === "de"
            ? t("You'll see German words and pick the English meaning. The questions get harder halfway (A1, then A2).")
            : t("You'll see English words and pick the German meaning. It starts with A1 and A2 (12 questions). If that goes well, 12 harder questions follow (B1 and B2).")}</p>
          <p>{t("Don't guess wildly: if you don't know a word, any answer is fine. The test takes only a few minutes and doesn't count for your progress.")}</p>
        </Card>
        <Button className="w-full" onClick={() => setStarted(true)}>{t("Start the test")}</Button>
      </div>
    );
  }

  if (index >= questions.length) {
    const result = recommend(answers);
    const tested = [...new Set(answers.map((a) => a.level))].map((level) => {
      const atLevel = answers.filter((a) => a.level === level);
      return `${level}: ${atLevel.filter((a) => a.correct).length} / ${atLevel.length}`;
    });
    const current = getLevelFilter().join(" + ");

    function apply() {
      setLevelFilter(result.levels);
      clearModuleLevels();
      setApplied(true);
    }

    return (
      <div className="space-y-4">
        {header}
        <Card className="text-center">
          <p className="text-sm text-stone-500">{t("Recommended")}</p>
          <h2 className="mt-1 text-2xl font-bold">{t(result.title)}</h2>
          <p className="mt-2 text-stone-700 dark:text-stone-300">{t(result.text)}</p>
          <p className="mt-3 text-sm text-stone-500">
            {tested.join(" · ")}
          </p>
        </Card>
        {applied ? (
          <Card className="text-center">
            <p className="font-medium text-emerald-700 dark:text-emerald-400">{t("✓ Saved. All modes now use {n}.", { n: result.levels.join(" + ") })}</p>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
              {result.levels.length > 1 ? t("Words you already know come back only now and then for review, and {higher} words are added step by step as you learn the {lower} words.", { lower: result.levels[0], higher: result.levels[1] }) : t("Words you already know come back only now and then for review.")}
              {refreshLevel(result.levels, course) && <> {t("Now and then an A2 word comes up to refresh it.")}</>}
            </p>
            <Link to="/" className="mt-2 inline-block text-amber-700 underline dark:text-amber-400">{t("Start learning →")}</Link>
          </Card>
        ) : (
          <>
            <Button className="w-full" onClick={apply}>{t("Use {n} (now: {current})", { n: result.levels.join(" + "), current })}</Button>
            <p className="on-backdrop text-center text-sm text-stone-500">{t("You can change it any time in Settings.")}</p>
          </>
        )}
        <button
          type="button"
          onClick={() => {
            setQuestions(pickPlacementWords(pool));
            setAnswers([]);
            setIndex(0);
            setApplied(false);
          }}
          className="w-full text-sm text-stone-500 underline-offset-2 hover:underline"
        >{t("Take the test again")}</button>
      </div>
    );
  }

  const word = questions[index];
  return (
    <div className="space-y-4">
      {header}
      <div className="on-backdrop flex justify-between text-sm text-stone-500">
        <span className="tabular-nums">
          {index + 1} / {questions.length}
        </span>
        <span>{t("Level {level}", { level: word.level })}</span>
      </div>
      <ChoiceExercise
        key={index}
        word={word}
        pool={pool}
        direction={course === "de" ? "de-en" : "en-de"}
        isLast={index + 1 === questions.length}
        onAnswer={(correct) => {
          const next = [...answers, { level: word.level, correct }];
          setAnswers(next);
          if (index + 1 < questions.length) return;
          const harder = pickHarderWords(pool, next);
          if (harder.length > 0) setQuestions([...questions, ...harder]);
          else {
            const r = recommend(next);
            const count = (l: "A1" | "A2") => next.filter((a) => a.level === l && a.correct).length;
            savePlacementResult({ day: toDayKey(), levels: r.levels, a1: count("A1"), a2: count("A2") });
          }
        }}
        onNext={() => setIndex(index + 1)}
      />
    </div>
  );
}
