import { useMemo, useState } from "react";
import { getTopics, type Word } from "../../core/content/index.ts";
import { toDayKey } from "../../core/dates.ts";
import { getAllCardStates } from "../../core/srs/index.ts";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { LevelPicker } from "../../core/ui/LevelPicker.tsx";
import { useWordChoice } from "../../core/useModuleLevel.ts";
import { flashcardsModule } from "./index.ts";
import { getLevelFit } from "../../core/levelFit.ts";
import { buildSession, getDeckStats } from "./session.ts";
import { SessionSummary } from "../../core/flashcards/SessionSummary.tsx";
import { StartScreen } from "./StartScreen.tsx";
import { StudySession, type SessionResult } from "../../core/flashcards/StudySession.tsx";
import { t } from "../../core/i18n/index.ts";

type Screen =
  | { name: "start" }
  | { name: "study"; cards: Word[] }
  | { name: "summary"; result: SessionResult };

/** Flashcards module: start screen → study session → summary. */
export default function FlashcardsPage() {
  const topics = getTopics();
  // The last chosen level and topic are remembered between visits.
  const { level, levels, topicId, setTopicId, words, refreshWords } = useWordChoice("flashcards", topics);
  const [screen, setScreen] = useState<Screen>({ name: "start" });

  // Recalculated whenever the level or topic changes or we come back to the start screen.
  const { stats, session } = useMemo(() => {
    const srs = getAllCardStates();
    const today = toDayKey();
    return { stats: getDeckStats(words, srs, today), session: buildSession(words, srs, today, getLevelFit(levels), refreshWords) };
    // `screen` is a dependency so the numbers refresh after a session.
  }, [words, levels, refreshWords, screen]);

  return (
    <div>
      <PageHeader
        icon={flashcardsModule.icon}
        title={t(flashcardsModule.title)}
        description={t(flashcardsModule.description)}
      />

      {screen.name === "start" && (
        <StartScreen
          levels={levels}
          levelPicker={<LevelPicker choice={level.choice} onChange={level.choose} refreshes={refreshWords.length > 0} />}
          topics={topics}
          topicId={topicId}
          onTopicChange={setTopicId}
          stats={stats}
          sessionSize={session.length}
          onStart={() => setScreen({ name: "study", cards: session })}
        />
      )}

      {screen.name === "study" && (
        <StudySession
          cards={screen.cards}
          onFinish={(result) => setScreen({ name: "summary", result })}
          onQuit={() => setScreen({ name: "start" })}
        />
      )}

      {screen.name === "summary" && (
        <SessionSummary result={screen.result} onDone={() => setScreen({ name: "start" })} />
      )}
    </div>
  );
}
