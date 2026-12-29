import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import type { Level, Topic } from "../content/index.ts";
import { getCourseLevels, getLevelFilter, hasModuleLevels } from "../settings.ts";
import { Card } from "./Card.tsx";
import { t } from "../i18n/index.ts";

type TopicPickerProps = {
  topics: Topic[];
  /** The levels of this module; default: the general level. */
  levels?: Level[];
  /** The selected topic id; null = all topics. */
  value: string | null;
  onChange: (topicId: string | null) => void;
};

/** Topics shown before "More topics" is tapped, so the Start button stays close on phones. */
const SHORT_LIST = 8;

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
        active
          ? "gel border-transparent text-stone-950"
          : "border-stone-300 glass-field dark:border-white/20"
      }`}
    >
      {children}
    </button>
  );
}

/** A card with one button per topic, plus "All topics". Long lists start short. Mentions the level setting if it limits words. */
export function TopicPicker({ topics: allTopics, levels = getLevelFilter(), value, onChange }: TopicPickerProps) {
  const [showAll, setShowAll] = useState(false);
  // Topics without words at the learner's level would only lead to an empty round.
  const topics = allTopics.filter((topic) => topic.id === value || topic.words.some((word) => levels.includes(word.level)));
  // The selected topic is always visible, even in the short list.
  const visible = showAll ? topics : topics.filter((topic, index) => index < SHORT_LIST || topic.id === value);
  const canToggle = topics.length > SHORT_LIST;
  return (
    <Card>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="font-semibold">{t("Topic")}</h2>
        {/* Courses with a level picker show the level there. */}
        {!hasModuleLevels() && levels.length < getCourseLevels().length && (
          <Link to="/settings" className="text-sm text-stone-500 underline hover:text-stone-700 dark:hover:text-stone-300">{t("Level: {n} only", { n: levels.join(", ") })}</Link>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Pill active={value === null} onClick={() => onChange(null)}>{t("All topics")}</Pill>
        {visible.map((topic) => (
          <Pill key={topic.id} active={value === topic.id} onClick={() => onChange(topic.id)}>
            <span aria-hidden="true">{topic.icon}</span> {t(topic.title)}
          </Pill>
        ))}
        {canToggle && (
          <button
            type="button"
            onClick={() => setShowAll(!showAll)}
            aria-expanded={showAll}
            className="rounded-full px-3 py-1.5 text-sm font-medium text-(--accent-text) underline underline-offset-2"
          >
            {showAll ? t("Fewer topics") : t("More topics ({n})", { n: topics.length - visible.length })}
          </button>
        )}
      </div>
    </Card>
  );
}
