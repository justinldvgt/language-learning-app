import { useMemo, useState } from "react";
import { getCourse } from "../../core/course.ts";
import { getWords } from "../../core/content/index.ts";
import { MixedSession } from "../../core/exercises/MixedSession.tsx";
import { getWordProgress, isWordLearned } from "../../core/wordProgress.ts";
import { toDayKey } from "../../core/dates.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { Stat } from "../../core/ui/Stat.tsx";
import { t } from "../../core/i18n/index.ts";

const TOPIC_ID = "christmas";
const ROUND_SIZE = 10;

/** Start screen, then a mixed round of Christmas words. */
export default function ChristmasPage() {
  const [playing, setPlaying] = useState(false);
  const words = useMemo(() => getWords({ topicIds: [TOPIC_ID] }), []);
  // Wrong options only from the learner's levels.
  const pool = useMemo(() => getWords(), []);

  if (playing) {
    return (
      <div>
        <PageHeader icon="🎄" title={t("Christmas special")} />
        <MixedSession words={words} pool={pool} moduleId="christmas" count={ROUND_SIZE} onBack={() => setPlaying(false)} />
      </div>
    );
  }

  const german = getCourse() === "de";
  const progress = getWordProgress(toDayKey());
  const learned = words.filter((w) => isWordLearned(progress[w.key])).length;
  const practised = words.filter((w) => progress[w.key] !== undefined).length;

  return (
    <div className="space-y-4">
      <PageHeader
        icon="🎄"
        title={t("Christmas special")}
        description={
          german
            ? t("*Frohe Weihnachten!* Learn the words of a German Christmas, from the *Weihnachtsmarkt* to *Silvester*.")
            : t("*Merry Christmas!* Learn the English words for Christmas, from the *sleigh* to *New Year's Eve*.")
        }
      />

      <Card className="relative overflow-hidden bg-gradient-to-br from-rose-50 to-emerald-50 dark:from-rose-950 dark:to-emerald-950">
        <p aria-hidden="true" className="pointer-events-none absolute top-2 right-3 text-2xl opacity-60">
          ❄️ ⭐ ❄️
        </p>
        <h2 className="font-semibold">{t("A mix of everything")}</h2>
        <p className="mt-1 text-sm text-stone-700 dark:text-stone-300">
          {t(
            german
              ? "Each round has {n} exercises in random order: 🃏 flashcards, 🎯 der/die/das, ✅ multiple choice and ⌨️ typing. Every answer counts for your daily goal and progress."
              : "Each round has {n} exercises in random order: 🃏 flashcards, ✅ multiple choice and ⌨️ typing. Every answer counts for your daily goal and progress.",
            { n: ROUND_SIZE },
          )}
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <Stat value={words.length} label={t("Christmas words")} />
          <Stat value={practised} label={t("practised")} />
          <Stat value={learned} label={t("learned")} />
        </div>
      </Card>

      <Button className="w-full" onClick={() => setPlaying(true)} disabled={words.length === 0}>{t("🎁 Start · {n} exercises", { n: Math.min(ROUND_SIZE, words.length) })}</Button>
      <p className="on-backdrop text-center text-sm text-stone-500">{t("The Christmas words are also in every other mode: pick the 🎄 Christmas topic there.")}</p>
    </div>
  );
}
