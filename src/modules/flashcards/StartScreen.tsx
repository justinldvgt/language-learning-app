import type { Topic } from "../../core/content/index.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { Stat } from "../../core/ui/Stat.tsx";
import { TopicPicker } from "../../core/ui/TopicPicker.tsx";
import type { DeckStats } from "./session.ts";

type StartScreenProps = {
  topics: Topic[];
  /** null = all topics */
  topicId: string | null;
  onTopicChange: (topicId: string | null) => void;
  stats: DeckStats;
  sessionSize: number;
  onStart: () => void;
};

/** Pick a topic, see what is due, start a session. */
export function StartScreen({ topics, topicId, onTopicChange, stats, sessionSize, onStart }: StartScreenProps) {
  return (
    <div className="space-y-4">
      <TopicPicker topics={topics} value={topicId} onChange={onTopicChange} />

      <Card>
        <div className="grid grid-cols-4 gap-2">
          <Stat value={stats.due} label="Due" />
          <Stat value={stats.new} label="New" />
          <Stat value={stats.learned} label="Learned" />
          <Stat value={stats.total} label="Total" />
        </div>
      </Card>

      {sessionSize > 0 ? (
        <Button className="w-full" onClick={onStart}>
          Start · {sessionSize} {sessionSize === 1 ? "card" : "cards"}
        </Button>
      ) : (
        <Card className="text-center">
          <p className="text-3xl" aria-hidden="true">🎉</p>
          <p className="mt-2 font-semibold">All done for today!</p>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            Come back tomorrow, or pick another topic.
          </p>
        </Card>
      )}

      <p className="on-backdrop text-center text-xs text-stone-500">
        Each session: words that are due, plus up to 10 new words.
      </p>
    </div>
  );
}
