import { useMemo, useState } from "react";
import { getTopics, getWords, type Word } from "../../core/content/index.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { Stat } from "../../core/ui/Stat.tsx";
import { TopicPicker } from "../../core/ui/TopicPicker.tsx";
import { useStoredState } from "../../core/useStoredState.ts";
import { articlesQuizModule } from "./index.ts";
import { accuracy, loadStats, pickQuestions, ROUND_SIZE } from "./questions.ts";
import { QuizRound, type QuizAnswer } from "./QuizRound.tsx";
import { RoundResult } from "./RoundResult.tsx";

type Screen =
  | { name: "start" }
  | { name: "quiz"; questions: Word[]; round: number }
  | { name: "result"; answers: QuizAnswer[] };

/** der/die/das quiz: start screen → round of 10 nouns → result. */
export default function ArticlesQuizPage() {
  // Only topics that contain nouns (all current ones do).
  const topics = getTopics().filter((topic) => topic.words.some((w) => w.type === "noun"));
  const [topicId, setTopicId] = useStoredState<string | null>("articles-quiz:topic", null);
  const [screen, setScreen] = useState<Screen>({ name: "start" });

  const nouns = useMemo(
    () => getWords({ nounsOnly: true, ...(topicId ? { topicIds: [topicId] } : {}) }),
    [topicId],
  );
  // Re-read stats whenever the screen changes, so numbers are fresh after a round.
  const stats = useMemo(() => loadStats(), [screen]);
  const score = accuracy(nouns, stats);

  function startRound() {
    setScreen({ name: "quiz", questions: pickQuestions(nouns, loadStats()), round: Date.now() });
  }

  return (
    <div>
      <PageHeader
        icon={articlesQuizModule.icon}
        title={articlesQuizModule.title}
        description={articlesQuizModule.description}
      />

      {screen.name === "start" && (
        <div className="space-y-4">
          <TopicPicker topics={topics} value={topicId} onChange={setTopicId} />
          <Card>
            <div className="grid grid-cols-3 gap-2">
              <Stat value={nouns.length} label="Nouns" />
              <Stat value={score ? `${score.percent}%` : "–"} label="Accuracy" />
              <Stat value={score?.answers ?? 0} label="Answers" />
            </div>
          </Card>
          <Button className="w-full" onClick={startRound} disabled={nouns.length === 0}>
            Start · {Math.min(ROUND_SIZE, nouns.length)} questions
          </Button>
          <p className="text-center text-xs text-stone-500">
            Nouns you get wrong come back more often.
          </p>
        </div>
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
        <RoundResult
          answers={screen.answers}
          onPlayAgain={startRound}
          onBack={() => setScreen({ name: "start" })}
        />
      )}
    </div>
  );
}
