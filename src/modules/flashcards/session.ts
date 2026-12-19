/**
 * Builds the list of cards for one flashcard session.
 * Due words come first (shuffled), then a few new words in content order.
 */
import type { Word } from "../../core/content/index.ts";
import type { DayKey } from "../../core/dates.ts";
import { isDue, isLearned, type SrsData } from "../../core/srs/index.ts";

/** At most this many due words per session. */
export const MAX_DUE_PER_SESSION = 30;
/** At most this many never-seen words per session. */
export const NEW_PER_SESSION = 10;

/** Numbers shown on the start screen. */
export type DeckStats = {
  total: number;
  due: number;
  new: number;
  learned: number;
};

export function getDeckStats(words: Word[], srs: SrsData, today: DayKey): DeckStats {
  return {
    total: words.length,
    due: words.filter((word) => isDue(srs[word.key], today)).length,
    new: words.filter((word) => !srs[word.key]).length,
    learned: words.filter((word) => isLearned(srs[word.key])).length,
  };
}

/** Returns a shuffled copy of a list (Fisher–Yates shuffle). */
export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildSession(words: Word[], srs: SrsData, today: DayKey): Word[] {
  const due = shuffle(words.filter((word) => isDue(srs[word.key], today))).slice(
    0,
    MAX_DUE_PER_SESSION,
  );
  const fresh = words.filter((word) => !srs[word.key]).slice(0, NEW_PER_SESSION);
  return [...due, ...fresh];
}
