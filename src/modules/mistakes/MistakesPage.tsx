import { useMemo, useState } from "react";
import { getMistakes } from "../../core/activity.ts";
import { getWord, type Word } from "../../core/content/index.ts";
import { SessionSummary } from "../../core/flashcards/SessionSummary.tsx";
import { StudySession, type SessionResult } from "../../core/flashcards/StudySession.tsx";
import { loadSets, setToWords } from "../../core/ownWords.ts";
import { shuffle } from "../../core/random.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { Figure } from "../../core/ui/Figure.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { useToday } from "../../core/useToday.ts";
import { getWordProgress, LEARNED_AFTER_DAYS } from "../../core/wordProgress.ts";
import { learnText, meaningText } from "../../core/words.ts";
import { CARDS_PER_SESSION, getDeck } from "./deck.ts";
import { t } from "../../core/i18n/index.ts";
import { Rich } from "../../core/ui/Rich.tsx";

type Screen = { name: "start" } | { name: "study"; cards: Word[] } | { name: "summary"; result: SessionResult };

/** The deck of missed words → flashcard session → summary. */
export default function MistakesPage() {
  const today = useToday();
  const [screen, setScreen] = useState<Screen>({ name: "start" });

  // `screen` is a dependency so the deck refreshes after a session.
  const deck = useMemo(() => {
    const own = new Map(loadSets().flatMap(setToWords).map((word) => [word.key, word]));
    return getDeck(getMistakes(), getWordProgress(today), (key) => getWord(key) ?? own.get(key), today);
  }, [today, screen]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = deck.filter((card) => !card.doneToday);
  const session = open.slice(0, CARDS_PER_SESSION);

  return (
    <div>
      <PageHeader
        icon="🔁"
        title={t("Mistakes deck")}
        description={t("Words you got wrong in any mode, **collected as flashcards**. They stay here until you know them again.")}
      />

      {screen.name === "study" && (
        <StudySession
          moduleId="mistakes"
          cards={screen.cards}
          onFinish={(result) => setScreen({ name: "summary", result })}
          onQuit={() => setScreen({ name: "start" })}
        />
      )}
      {screen.name === "summary" && <SessionSummary result={screen.result} onDone={() => setScreen({ name: "start" })} />}

      {screen.name === "start" && deck.length === 0 && (
        <Card className="text-center">
          <Figure name="basket" />
          <p className="mt-2 font-semibold">{t("No mistakes to review")}</p>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400"><Rich text={t("Words you get wrong in any mode appear here automatically. [Choose an exercise](/)")} /></p>
        </Card>
      )}

      {screen.name === "start" && deck.length > 0 && (
        <div className="space-y-4">
          {session.length > 0 ? (
            <Button className="w-full" onClick={() => setScreen({ name: "study", cards: shuffle(session.map((card) => card.word)) })}>
              {session.length === 1 ? t("Start · 1 card") : t("Start · {n} cards", { n: session.length })}
            </Button>
          ) : (
            <Card className="text-center">
              <p className="font-semibold">{t("🎉 All done for today!")}</p>
              <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{t("These words come back tomorrow.")}</p>
            </Card>
          )}

          <Card>
            <h2 className="font-semibold">
              {deck.length === 1 ? t("1 word in your deck") : t("{n} words in your deck", { n: deck.length })}
            </h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{t("A word leaves the deck after right answers on {days} different days, in any mode.", { days: LEARNED_AFTER_DAYS })}</p>
            <ul className="mt-3 divide-y divide-stone-200 dark:divide-white/10">
              {deck.map(({ word, count, daysLeft, doneToday }) => (
                <li key={word.key} className="flex items-center gap-3 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium break-words">{learnText(word)}</p>
                    <p className="text-sm break-words text-stone-600 dark:text-stone-400">{meaningText(word)}</p>
                  </div>
                  <p className="shrink-0 text-right text-sm text-stone-600 dark:text-stone-400">
                    <span className="block">{t("{count}× wrong", { count })}</span>
                    <span className="block">
                      {doneToday ? t("✓ today · ") : ""}
                  {daysLeft === 1 ? t("1 day to go") : t("{n} days to go", { n: daysLeft })}
                    </span>
                  </p>
                  <SpeakButton text={learnText(word)} size="sm" />
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
    </div>
  );
}
