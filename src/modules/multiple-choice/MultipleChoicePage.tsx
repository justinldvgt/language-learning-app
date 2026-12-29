import { useMemo, useState } from "react";
import { getTopics, getWords, type Word } from "../../core/content/index.ts";
import { getDirections, languagesOf, type Direction } from "../../core/course.ts";
import { loadQuizStats, pickQuizWords, quizAccuracy, ROUND_SIZE } from "../../core/quizStats.ts";
import { Card } from "../../core/ui/Card.tsx";
import { getLevelFit } from "../../core/levelFit.ts";
import { mixInRefreshers } from "../../core/difficulty.ts";
import { LevelPicker } from "../../core/ui/LevelPicker.tsx";
import { useWordChoice } from "../../core/useModuleLevel.ts";
import { shuffle } from "../../core/random.ts";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { QuizStart } from "../../core/ui/QuizStart.tsx";
import { RoundSummary } from "../../core/ui/RoundSummary.tsx";
import { learnText, meaningText, textIn } from "../../core/words.ts";
import { useStoredState } from "../../core/useStoredState.ts";
import { multipleChoiceModule } from "./index.ts";
import { McRound, type McAnswer } from "./McRound.tsx";
import { languageName, t } from "../../core/i18n/index.ts";

const STATS_KEY = "multiple-choice:stats";

type Screen =
  | { name: "start" }
  | { name: "quiz"; questions: Word[]; round: number }
  | { name: "result"; answers: McAnswer[] };

/** Multiple choice: start screen (topic + direction) → round → result. */
export default function MultipleChoicePage() {
  const topics = getTopics();
  // The easier direction first: the learned word is shown.
  const directions = getDirections();
  const { level, levels, topicId, setTopicId, words, refreshWords } = useWordChoice("multiple-choice", topics);
  const [direction, setDirection] = useStoredState<Direction>("multiple-choice:direction", directions[0]);
  const [screen, setScreen] = useState<Screen>({ name: "start" });

  const stats = useMemo(() => loadQuizStats(STATS_KEY), [screen]);
  const score = quizAccuracy(words, stats);

  function startRound() {
    setScreen({ name: "quiz", questions: mixInRefreshers(pickQuizWords(words, loadQuizStats(STATS_KEY), ROUND_SIZE, getLevelFit(levels)), shuffle(refreshWords)), round: Date.now() });
  }

  const shown = (word: Word) => textIn(languagesOf(direction)[1], word);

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
          levels={levels}
          levelPicker={<LevelPicker choice={level.choice} onChange={level.choose} refreshes={refreshWords.length > 0} />}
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
              {directions.map((value) => (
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
                  {languagesOf(value).map((language) => languageName(language)).join(" → ")}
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
          pool={getWords({ levels })}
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
