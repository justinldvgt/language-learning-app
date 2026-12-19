import type { ReactNode } from "react";
import { Link } from "react-router";
import type { Topic } from "../content/index.ts";
import { ALL_LEVELS, getLevelFilter } from "../settings.ts";
import { Card } from "./Card.tsx";

type TopicPickerProps = {
  topics: Topic[];
  /** The selected topic id; null = all topics. */
  value: string | null;
  onChange: (topicId: string | null) => void;
};

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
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

/** A card with one button per topic, plus "All topics". Mentions the level setting if it limits words. */
export function TopicPicker({ topics, value, onChange }: TopicPickerProps) {
  const levels = getLevelFilter();
  return (
    <Card>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="font-semibold">Topic</h2>
        {levels.length < ALL_LEVELS.length && (
          <Link to="/settings" className="text-sm text-stone-500 underline hover:text-stone-700 dark:hover:text-stone-300">
            Level: {levels.join(", ")} only
          </Link>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Pill active={value === null} onClick={() => onChange(null)}>
          All topics
        </Pill>
        {topics.map((topic) => (
          <Pill key={topic.id} active={value === topic.id} onClick={() => onChange(topic.id)}>
            <span aria-hidden="true">{topic.icon}</span> {topic.title}
          </Pill>
        ))}
      </div>
    </Card>
  );
}
