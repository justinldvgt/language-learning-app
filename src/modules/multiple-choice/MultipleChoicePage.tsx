import { useMemo, useState } from "react";
import { getTopics, getWords, withArticle, type Word } from "../../core/content/index.ts";
import { loadQuizStats, pickQuizWords, quizAccuracy, ROUND_SIZE } from "../../core/quizStats.ts";
import { Card } from "../../core/ui/Card.tsx";
import { getLevelFit } from "../../core/levelFit.ts";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { QuizStart } from "../../core/ui/QuizStart.tsx";
import { RoundSummary } from "../../core/ui/RoundSummary.tsx";
import { useStoredState } from "../../core/useStoredState.ts";
import { multipleChoiceModule } from "./index.ts";
import { McRound, type Direction, type McAnswer } from "./McRound.tsx";

const STATS_KEY = "multiple-choice:stats";

type Screen =
  | { name: "start" }
  | { name: "quiz"; questions: Word[]; round: number }
  | { name: "result"; answers: McAnswer[] };

/** Multiple choice: start screen (topic + direction) → round → result. */
export default function MultipleChoicePage() {
  const topics = getTopics();
  const [topicId, setTopicId] = useStoredState<string | null>("multiple-choice:topic", null);
  const [direction, setDirection] = useStoredState<Direction>("multiple-choice:direction", "de-en");
  const [screen, setScreen] = useState<Screen>({ name: "start" });

  const words = useMemo(() => getWords(topicId ? { topicIds: [topicId] } : {}), [topicId]);
  const stats = useMemo(() => loadQuizStats(STATS_KEY), [screen]);
  const score = quizAccuracy(words, stats);

  function startRound() {
    setScreen({ name: "quiz", questions: pickQuizWords(words, loadQuizStats(STATS_KEY), ROUND_SIZE, getLevelFit()), round: Date.now() });
  }

  const shown = (word: Word) => (direction === "de-en" ? word.english : withArticle(word));

  return (
    <div>
      <PageHeader
        icon={multipleChoiceModule.icon}
        title={multipleChoiceModule.title}
        description={multipleChoiceModule.description}
      />

      {screen.name === "start" && (
        <QuizStart
          topics={topics}
          topicId={topicId}
          onTopicChange={setTopicId}
          stats={[
            { label: "Words", value: words.length },
            { label: "Accuracy", value: score ? `${score.percent}%` : "–" },
            { label: "Answers", value: score?.answers ?? 0 },
          ]}
          startLabel={`Start · ${Math.min(ROUND_SIZE, words.length)} questions`}
          onStart={startRound}
          startDisabled={words.length === 0}
          note="Words you get wrong come back more often."
        >
          <Card>
            <h2 className="mb-3 font-semibold">Direction</h2>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["de-en", "German → English"],
                  ["en-de", "English → German"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={direction === value}
                  onClick={() => setDirection(value)}
                  className={`rounded-xl border px-3 py-2 text-sm font-medium ${
                    direction === value
                      ? "border-amber-500 bg-amber-500 text-stone-950"
                      : "border-stone-300 hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
                  }`}
                >
                  {label}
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
              answer: `${withArticle(word)} = ${word.english}`,
              given: shown(chosen),
            }))}
          onPlayAgain={startRound}
          onBack={() => setScreen({ name: "start" })}
        />
      )}
    </div>
  );
}
