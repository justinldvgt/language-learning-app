import type { Topic } from "../../core/content/index.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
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

function TopicPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
        active
          ? "border-amber-500 bg-amber-500 text-stone-950"
          : "border-stone-300 bg-white hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:hover:bg-stone-800"
      }`}
    >
      {children}
    </button>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="text-center">
      <div className="text-2xl font-bold tabular-nums">{value}</div>
      <div className="text-xs text-stone-500">{label}</div>
    </div>
  );
}

/** Pick a topic, see what is due, start a session. */
export function StartScreen({ topics, topicId, onTopicChange, stats, sessionSize, onStart }: StartScreenProps) {
  return (
    <div className="space-y-4">
      <Card>
        <h2 className="mb-3 font-semibold">Topic</h2>
        <div className="flex flex-wrap gap-2">
          <TopicPill active={topicId === null} onClick={() => onTopicChange(null)}>
            All topics
          </TopicPill>
          {topics.map((topic) => (
            <TopicPill key={topic.id} active={topicId === topic.id} onClick={() => onTopicChange(topic.id)}>
              <span aria-hidden="true">{topic.icon}</span> {topic.title}
            </TopicPill>
          ))}
        </div>
      </Card>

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

      <p className="text-center text-xs text-stone-500">
        Each session: words that are due, plus up to 10 new words.
      </p>
    </div>
  );
}
