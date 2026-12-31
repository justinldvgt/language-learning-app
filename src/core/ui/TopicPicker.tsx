import { Link } from "react-router";
import type { Level, Topic } from "../content/index.ts";
import { getCourseLevels, getLevelFilter, hasModuleLevels } from "../settings.ts";
import { Card } from "./Card.tsx";
import { Picker } from "./Picker.tsx";
import { t } from "../i18n/index.ts";

type TopicPickerProps = {
  topics: Topic[];
  /** The levels of this module; default: the general level. */
  levels?: Level[];
  /** The selected topic id; null = all topics. */
  value: string | null;
  onChange: (topicId: string | null) => void;
};

/** Stands for "All topics" (null) in the list. */
const ALL = "all";

/** A card with one field for the topic, so the Start button stays close. Mentions the level setting if it limits words. */
export function TopicPicker({ topics: allTopics, levels = getLevelFilter(), value, onChange }: TopicPickerProps) {
  // Topics without words at the learner's level would only lead to an empty round.
  const topics = allTopics.filter((topic) => topic.id === value || topic.words.some((word) => levels.includes(word.level)));
  return (
    <Card className="max-sm:p-4">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h2 className="font-semibold">{t("Topic")}</h2>
        {/* Courses with a level picker show the level there. */}
        {!hasModuleLevels() && levels.length < getCourseLevels().length && (
          <Link to="/settings" className="text-sm text-stone-500 underline hover:text-stone-700 dark:hover:text-stone-300">{t("Level: {n} only", { n: levels.join(", ") })}</Link>
        )}
      </div>
      <Picker
        label={t("Topic")}
        value={value ?? ALL}
        onChange={(id) => onChange(id === ALL ? null : id)}
        options={[
          { value: ALL, label: t("All topics"), icon: "📚" },
          ...topics.map((topic) => ({ value: topic.id, label: t(topic.title), icon: topic.icon })),
        ]}
      />
    </Card>
  );
}
