import { useMemo, useState } from "react";
import { getTopics, type Word } from "../../core/content/index.ts";
import { getCourse } from "../../core/course.ts";
import { loadQuizStats, pickQuizWords, quizAccuracy, ROUND_SIZE } from "../../core/quizStats.ts";
import { getLevelFit } from "../../core/levelFit.ts";
import { mixInRefreshers } from "../../core/difficulty.ts";
import { LevelPicker } from "../../core/ui/LevelPicker.tsx";
import { useWordChoice } from "../../core/useModuleLevel.ts";
import { shuffle } from "../../core/random.ts";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { QuizStart } from "../../core/ui/QuizStart.tsx";
import { RoundSummary } from "../../core/ui/RoundSummary.tsx";
import { meaningText } from "../../core/words.ts";
import { forCourse } from "../types.ts";
import { typeTheAnswerModule } from "./index.ts";
import { TypeRound, type TypeAnswer } from "./TypeRound.tsx";
import { t } from "../../core/i18n/index.ts";

const STATS_KEY = "type-the-answer:stats";

type Screen =
  | { name: "start" }
  | { name: "quiz"; questions: Word[]; round: number }
  | { name: "result"; answers: TypeAnswer[] };

/** Type the answer: start screen → round → result. */
export default function TypeAnswerPage() {
  const topics = getTopics();
  const { level, levels, topicId, setTopicId, words, refreshWords } = useWordChoice("type-the-answer", topics);
  const [screen, setScreen] = useState<Screen>({ name: "start" });

  const stats = useMemo(() => loadQuizStats(STATS_KEY), [screen]);
  const score = quizAccuracy(words, stats);

  function startRound() {
    setScreen({ name: "quiz", questions: mixInRefreshers(pickQuizWords(words, loadQuizStats(STATS_KEY), ROUND_SIZE, getLevelFit(levels)), shuffle(refreshWords)), round: Date.now() });
  }

  return (
    <div>
      <PageHeader
        icon={typeTheAnswerModule.icon}
        title={t(forCourse(typeTheAnswerModule).title)}
        description={t(forCourse(typeTheAnswerModule).description)}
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
          note={
            getCourse() === "de"
              ? t("Small typos are forgiven. ae, oe, ue and ss work for ä, ö, ü and ß.")
              : getCourse() === "sv"
                ? t("Small typos are forgiven. Use the buttons for å, ä and ö.")
                : t("Small typos are forgiven. American and British English are both right.")
          }
        />
      )}

      {screen.name === "quiz" && (
        <TypeRound
          key={screen.round}
          questions={screen.questions}
          statsKey={STATS_KEY}
          onFinish={(answers) => setScreen({ name: "result", answers })}
          onQuit={() => setScreen({ name: "start" })}
        />
      )}

      {screen.name === "result" && (
        <RoundSummary
          score={screen.answers.filter((a) => a.check.isCorrect).length}
          total={screen.answers.length}
          mistakes={screen.answers
            .filter((a) => !a.check.isCorrect)
            .map(({ word, typed, check }) => ({
              key: word.key,
              answer: `${check.expected} = ${meaningText(word)}`,
              given: typed,
            }))}
          onPlayAgain={startRound}
          onBack={() => setScreen({ name: "start" })}
        />
      )}
    </div>
  );
}
