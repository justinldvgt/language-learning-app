import { useMemo, useState } from "react";
import { getTopics, getWords, type Word } from "../../core/content/index.ts";
import { toDayKey } from "../../core/dates.ts";
import { getAllCardStates } from "../../core/srs/index.ts";
import { readJSON, writeJSON } from "../../core/storage.ts";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { flashcardsModule } from "./index.ts";
import { buildSession, getDeckStats } from "./session.ts";
import { SessionSummary } from "./SessionSummary.tsx";
import { StartScreen } from "./StartScreen.tsx";
import { StudySession, type SessionResult } from "./StudySession.tsx";

/** Remembers the last chosen topic between visits. */
const TOPIC_STORAGE_KEY = "flashcards:topic";

type Screen =
  | { name: "start" }
  | { name: "study"; cards: Word[] }
  | { name: "summary"; result: SessionResult };

/** Flashcards module: start screen → study session → summary. */
export default function FlashcardsPage() {
  const topics = getTopics();
  const [topicId, setTopicId] = useState<string | null>(() =>
    readJSON<string | null>(TOPIC_STORAGE_KEY, null),
  );
  const [screen, setScreen] = useState<Screen>({ name: "start" });

  // Recalculated whenever the topic changes or we come back to the start screen.
  const { stats, session } = useMemo(() => {
    const words = getWords(topicId ? { topicIds: [topicId] } : {});
    const srs = getAllCardStates();
    const today = toDayKey();
    return { stats: getDeckStats(words, srs, today), session: buildSession(words, srs, today) };
    // `screen` is a dependency so the numbers refresh after a session.
  }, [topicId, screen]);

  function changeTopic(id: string | null) {
    setTopicId(id);
    writeJSON(TOPIC_STORAGE_KEY, id);
  }

  return (
    <div>
      <PageHeader
        icon={flashcardsModule.icon}
        title={flashcardsModule.title}
        description={flashcardsModule.description}
      />

      {screen.name === "start" && (
        <StartScreen
          topics={topics}
          topicId={topicId}
          onTopicChange={changeTopic}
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
