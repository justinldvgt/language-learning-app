import { useMemo, useState } from "react";
import { getTopics, getWords, type Word } from "../../core/content/index.ts";
import { getCourse, type Course } from "../../core/course.ts";
import { loadQuizStats, pickQuizWords, quizAccuracy, ROUND_SIZE } from "../../core/quizStats.ts";
import { Card } from "../../core/ui/Card.tsx";
import { getLevelFit } from "../../core/levelFit.ts";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { QuizStart } from "../../core/ui/QuizStart.tsx";
import { RoundSummary } from "../../core/ui/RoundSummary.tsx";
import { learnText, meaningText, textIn } from "../../core/words.ts";
import { useStoredState } from "../../core/useStoredState.ts";
import { multipleChoiceModule } from "./index.ts";
import { McRound, type Direction, type McAnswer } from "./McRound.tsx";
import { msg, t } from "../../core/i18n/index.ts";

const STATS_KEY = "multiple-choice:stats";

const DIRECTIONS: { id: Direction; label: string }[] = [
  { id: "de-en", label: msg("German → English") },
  { id: "en-de", label: msg("English → German") },
];

type Screen =
  | { name: "start" }
  | { name: "quiz"; questions: Word[]; round: number }
  | { name: "result"; answers: McAnswer[] };

/** Multiple choice: start screen (topic + direction) → round → result. */
export default function MultipleChoicePage() {
  const topics = getTopics();
  // The easier direction first: the learned word is shown.
  const directions = getCourse() === "de" ? DIRECTIONS : [...DIRECTIONS].reverse();
  const [topicId, setTopicId] = useStoredState<string | null>("multiple-choice:topic", null);
  const [direction, setDirection] = useStoredState<Direction>("multiple-choice:direction", directions[0].id);
  const [screen, setScreen] = useState<Screen>({ name: "start" });

  const words = useMemo(() => getWords(topicId ? { topicIds: [topicId] } : {}), [topicId]);
  const stats = useMemo(() => loadQuizStats(STATS_KEY), [screen]);
  const score = quizAccuracy(words, stats);

  function startRound() {
    setScreen({ name: "quiz", questions: pickQuizWords(words, loadQuizStats(STATS_KEY), ROUND_SIZE, getLevelFit()), round: Date.now() });
  }

  const shown = (word: Word) => textIn(direction.split("-")[1] as Course, word);

  return (
    <div>
      <PageHeader
        icon={multipleChoiceModule.icon}
        title={t(multipleChoiceModule.title)}
        description={t(multipleChoiceModule.description)}
      />

      {screen.name === "start" && (
        <QuizStart
          topics={topics}
          topicId={topicId}
          onTopicChange={setTopicId}
          stats={[
            { label: t("Words"), value: words.length },
            { label: t("Accuracy"), value: score ? `${score.percent}%` : "–" },
            { label: t("Answers"), value: score?.answers ?? 0 },
          ]}
          startLabel={t("Start · {n} questions", { n: Math.min(ROUND_SIZE, words.length) })}
          onStart={startRound}
          startDisabled={words.length === 0}
          note={t("Words you get wrong come back more often.")}
        >
          <Card>
            <h2 className="mb-3 font-semibold">{t("Direction")}</h2>
            <div className="grid grid-cols-2 gap-2">
              {directions.map(({ id: value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={direction === value}
                  onClick={() => setDirection(value)}
                  className={`rounded-xl border px-3 py-2 text-sm font-medium ${
                    direction === value
                      ? "gel border-transparent text-stone-950"
                      : "border-stone-300 glass-field dark:border-white/20"
                  }`}
                >
                   {t(label)}
                </button>
              ))}
            </div>
          </Card>
        </QuizStart>
      )}

      {screen.name === "quiz" && (
        <McRound
          key={screen.round}
          questions={screen.questions}
          // Distractors come from all topics, so even small topics get 4 options.
          pool={getWords()}
          direction={direction}
          statsKey={STATS_KEY}
          onFinish={(answers) => setScreen({ name: "result", answers })}
          onQuit={() => setScreen({ name: "start" })}
        />
      )}

      {screen.name === "result" && (
        <RoundSummary
          score={screen.answers.filter((a) => a.correct).length}
          total={screen.answers.length}
          mistakes={screen.answers
            .filter((a) => !a.correct)
            .map(({ word, chosen }) => ({
              key: word.key,
              answer: `${learnText(word)} = ${meaningText(word)}`,
              given: shown(chosen),
            }))}
          onPlayAgain={startRound}
          onBack={() => setScreen({ name: "start" })}
        />
      )}
    </div>
  );
}
