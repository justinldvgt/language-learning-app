import { useMemo, useState } from "react";
import { getTopics, getWords, type Word } from "../../core/content/index.ts";
import { loadQuizStats, quizAccuracy, ROUND_SIZE } from "../../core/quizStats.ts";
import { getLevelFit } from "../../core/levelFit.ts";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { QuizStart } from "../../core/ui/QuizStart.tsx";
import { RoundSummary } from "../../core/ui/RoundSummary.tsx";
import { useStoredState } from "../../core/useStoredState.ts";
import { bareText } from "../../core/words.ts";
import { forCourse } from "../types.ts";
import { articlesQuizModule } from "./index.ts";
import { pickNouns, STATS_KEY } from "./questions.ts";
import { ARTICLE_TEXT, QuizRound, type QuizAnswer } from "./QuizRound.tsx";
import { t } from "../../core/i18n/index.ts";

type Screen =
  | { name: "start" }
  | { name: "quiz"; questions: Word[]; round: number }
  | { name: "result"; answers: QuizAnswer[] };

/** der/die/das quiz (Swedish: en/ett): start screen → round of 10 nouns → result. */
export default function ArticlesQuizPage() {
  const module = forCourse(articlesQuizModule);
  // Only topics that contain nouns.
  const topics = getTopics().filter((topic) => topic.words.some((w) => w.type === "noun"));
  const [topicId, setTopicId] = useStoredState<string | null>("articles-quiz:topic", null);
  const [screen, setScreen] = useState<Screen>({ name: "start" });

  const nouns = useMemo(
    () => getWords({ nounsOnly: true, ...(topicId ? { topicIds: [topicId] } : {}) }),
    [topicId],
  );
  // Re-read stats whenever the screen changes, so numbers are fresh after a round.
  const stats = useMemo(() => loadQuizStats(STATS_KEY), [screen]);
  const score = quizAccuracy(nouns, stats);

  function startRound() {
    const questions = pickNouns(nouns, loadQuizStats(STATS_KEY), getLevelFit());
    setScreen({ name: "quiz", questions, round: Date.now() });
  }

  return (
    <div>
      <PageHeader
        icon={module.icon}
        title={t(module.title)}
        description={t(module.description)}
      />

      {screen.name === "start" && (
        <QuizStart
          topics={topics}
          topicId={topicId}
          onTopicChange={setTopicId}
          stats={[
            { label: t("Nouns"), value: nouns.length },
            { label: t("Accuracy"), value: score ? `${score.percent}%` : "–" },
            { label: t("Answers"), value: score?.answers ?? 0 },
          ]}
          startLabel={t("Start · {n} questions", { n: Math.min(ROUND_SIZE, nouns.length) })}
          onStart={startRound}
          startDisabled={nouns.length === 0}
          note={t("Nouns you get wrong come back more often.")}
        />
      )}

      {screen.name === "quiz" && (
        <QuizRound
          key={screen.round}
          questions={screen.questions}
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
              answer: (
                <>
                  <span className={ARTICLE_TEXT[word.article!]}>{word.article}</span> {bareText(word)}
                </>
              ),
              given: chosen,
            }))}
          onPlayAgain={startRound}
          onBack={() => setScreen({ name: "start" })}
        />
      )}
    </div>
  );
}
