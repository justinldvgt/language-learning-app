import { useCallback, useEffect, useState } from "react";
import type { Word } from "../content/index.ts";
import { getCourse, otherLanguage } from "../course.ts";
import { askedFor } from "../history.ts";
import { daysUntilNext, getCardState, rateCard, type Rating } from "../srs/index.ts";
import { Button } from "../ui/Button.tsx";
import { getGrammarNotes } from "../grammar.ts";
import { GrammarNote } from "../ui/GrammarNote.tsx";
import { Flashcard } from "./Flashcard.tsx";
import { msg, t } from "../i18n/index.ts";

/** How many answers of each kind were given in a session. */
export type SessionResult = Record<Rating, number>;

type StudySessionProps = {
  cards: Word[];
  /** Which module the answers count for. */
  moduleId?: string;
  onFinish: (result: SessionResult) => void;
  onQuit: () => void;
};

/** "Didn't know" cards come back after this many other cards. */
const REPEAT_AFTER = 3;

const RATING_BUTTONS: { rating: Rating; label: string; shortcut: string; className: string }[] = [
  { rating: "again", label: msg("Didn't know"), shortcut: "1", className: "bg-rose-600 text-white" },
  { rating: "hard", label: msg("Hard"), shortcut: "2", className: "bg-amber-400 text-stone-950" },
  { rating: "good", label: msg("Knew it"), shortcut: "3", className: "bg-emerald-700 text-white" },
];

/** When the word comes back after this rating, e.g. "Tomorrow". Shown on the button. */
function comesBack(wordKey: string, rating: Rating): string {
  if (rating === "again") return t("Again soon"); // later in this session, see REPEAT_AFTER
  const days = daysUntilNext(getCardState(wordKey), rating);
  if (days === 0) return t("Later today");
  return days === 1 ? t("Tomorrow") : t("In {n} days", { n: days });
}

/**
 * Shows one card at a time. The learner flips it, then rates it.
 * Keyboard: Space = flip, 1/2/3 = rate.
 */
export function StudySession({ cards, moduleId = "flashcards", onFinish, onQuit }: StudySessionProps) {
  const [queue, setQueue] = useState(cards);
  const [flipped, setFlipped] = useState(false);
  const [step, setStep] = useState(0); // increases with every answer; used as the card's key
  const [result, setResult] = useState<SessionResult>({ again: 0, hard: 0, good: 0 });

  const current = queue[0];
  // Cards still in the queue, counted once each.
  const remaining = new Set(queue.map((word) => word.key)).size;
  const done = cards.length - remaining;

  const rate = useCallback(
    (rating: Rating) => {
      if (!current || !flipped) return;
      const label = t(RATING_BUTTONS.find((b) => b.rating === rating)!.label);
      rateCard(current.key, rating, moduleId, askedFor(otherLanguage(getCourse()), current, label));

      const rest = queue.slice(1);
      // A card the learner didn't know comes back a little later in this session.
      if (rating === "again") rest.splice(Math.min(REPEAT_AFTER, rest.length), 0, current);

      const nextResult = { ...result, [rating]: result[rating] + 1 };
      setResult(nextResult);
      setStep(step + 1);
      setFlipped(false);
      setQueue(rest);
      if (rest.length === 0) onFinish(nextResult);
    },
    [current, flipped, moduleId, queue, result, step, onFinish],
  );

  // Keyboard shortcuts for desktop users.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat) return;
      // Space on a focused button already "clicks" it, so only handle Space elsewhere.
      if (event.key === " " && !(event.target instanceof HTMLButtonElement)) {
        event.preventDefault();
        setFlipped((value) => !value);
      }
      const button = RATING_BUTTONS.find((b) => b.shortcut === event.key);
      if (button) rate(button.rating);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [rate]);

  if (!current) return null;

  return (
    <div className="space-y-5">
      {/* Progress bar */}
      <div className="flex items-center gap-3">
        <div
          className="h-2 flex-1 overflow-hidden rounded-full glass-inset"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={cards.length}
          aria-valuenow={done}
          aria-label={t("Cards finished")}
        >
          <div
            className="h-full rounded-full bar-fill transition-all"
            style={{ width: `${(done / cards.length) * 100}%` }}
          />
        </div>
        <span className="on-backdrop text-sm text-stone-500 tabular-nums">
          {done}/{cards.length}
        </span>
      </div>

      <Flashcard key={step} word={current} flipped={flipped} onFlip={() => setFlipped(!flipped)} />

      {/* Short grammar note for the word, below the card once it's turned over. */}
      {flipped && <GrammarNote notes={getGrammarNotes(current)} />}

      {flipped ? (
        <div className="grid grid-cols-3 gap-2">
          {RATING_BUTTONS.map(({ rating, label, shortcut, className }) => (
            <Button
              key={rating}
              onClick={() => rate(rating)}
              className={`px-1.5 py-2 leading-tight ${className}`}
              aria-keyshortcuts={shortcut}
            >
              <span className="block">{t(label)}</span>
              <span className="mt-0.5 block text-xs font-medium">{comesBack(current.key, rating)}</span>
            </Button>
          ))}
        </div>
      ) : (
        <Button className="w-full" onClick={() => setFlipped(true)} aria-keyshortcuts="Space">{t("Show answer")}</Button>
      )}

      <div className="on-backdrop flex items-center justify-between text-sm text-stone-500">
        <button type="button" onClick={onQuit} className="underline-offset-2 hover:underline">{t("End session")}</button>
        <span className="hidden sm:inline">{t("Keys: Space = flip · 1 / 2 / 3 = rate")}</span>
      </div>
    </div>
  );
}
