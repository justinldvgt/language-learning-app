import type { ReactNode } from "react";
import type { Level, Topic } from "../../core/content/index.ts";
import { StartButton } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { Figure } from "../../core/ui/Figure.tsx";
import { Stat } from "../../core/ui/Stat.tsx";
import { TopicPicker } from "../../core/ui/TopicPicker.tsx";
import type { DeckStats } from "./session.ts";
import { t } from "../../core/i18n/index.ts";

type StartScreenProps = {
  levels: Level[];
  levelPicker: ReactNode;
  topics: Topic[];
  /** null = all topics */
  topicId: string | null;
  onTopicChange: (topicId: string | null) => void;
  stats: DeckStats;
  sessionSize: number;
  onStart: () => void;
};

/** Pick a topic, see what is due, start a session. */
export function StartScreen({ levels, levelPicker, topics, topicId, onTopicChange, stats, sessionSize, onStart }: StartScreenProps) {
  return (
    <div className="space-y-4">
      {levelPicker}
      <TopicPicker topics={topics} levels={levels} value={topicId} onChange={onTopicChange} />

      <Card>
        <div className="grid grid-cols-4 gap-2">
          <Stat value={stats.due} label={t("Due")} />
          <Stat value={stats.new} label={t("New")} />
          <Stat value={stats.learned} label={t("Learned")} />
          <Stat value={stats.total} label={t("Total")} />
        </div>
      </Card>

      {sessionSize > 0 ? (
        <StartButton onClick={onStart}>
          {sessionSize === 1 ? t("Start · 1 card") : t("Start · {n} cards", { n: sessionSize })}
        </StartButton>
      ) : (
        <Card className="text-center">
          <Figure name="riffle" />
          <p className="mt-2 font-semibold">{t("All done for today!")}</p>
          <p className="text-sm text-stone-600 dark:text-stone-400">{t("Come back tomorrow, or pick another topic.")}</p>
        </Card>
      )}

      <p className="on-backdrop text-center text-xs text-stone-500">{t("Each session: words that are due, plus up to 10 new words.")}</p>
    </div>
  );
}
