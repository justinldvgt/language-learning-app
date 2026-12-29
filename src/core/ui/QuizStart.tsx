import type { ReactNode } from "react";
import type { Level, Topic } from "../content/index.ts";
import { Button } from "./Button.tsx";
import { Card } from "./Card.tsx";
import { Stat } from "./Stat.tsx";
import { TopicPicker } from "./TopicPicker.tsx";

type QuizStartProps = {
  topics: Topic[];
  /** The levels of this module; default: the general level. */
  levels?: Level[];
  /** Shown first: <LevelPicker … />. */
  levelPicker?: ReactNode;
  topicId: string | null;
  onTopicChange: (topicId: string | null) => void;
  /** Numbers to show, e.g. [{ label: "Words", value: 41 }]. */
  stats: { label: string; value: number | string }[];
  /** Extra options shown above the numbers (e.g. a direction switch). */
  children?: ReactNode;
  startLabel: string;
  onStart: () => void;
  startDisabled?: boolean;
  note?: string;
};

/** Shared start screen for quiz modules: topic, options, numbers, start button. */
export function QuizStart({
  topics,
  levels,
  levelPicker,
  topicId,
  onTopicChange,
  stats,
  children,
  startLabel,
  onStart,
  startDisabled = false,
  note,
}: QuizStartProps) {
  return (
    <div className="space-y-4">
      {levelPicker}
      <TopicPicker topics={topics} levels={levels} value={topicId} onChange={onTopicChange} />
      {children}
      <Card>
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${stats.length}, 1fr)` }}>
          {stats.map((stat) => (
            <Stat key={stat.label} value={stat.value} label={stat.label} />
          ))}
        </div>
      </Card>
      <Button className="w-full" onClick={onStart} disabled={startDisabled}>
        {startLabel}
      </Button>
      {note && <p className="on-backdrop text-center text-xs text-stone-500">{note}</p>}
    </div>
  );
}
