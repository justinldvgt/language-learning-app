/**
 * Builds the list of cards for one flashcard session.
 * Due words come first (shuffled), then a few new words that fit the learner's level
 * (A1 before A2 for beginners; words already learned in other modes are skipped).
 */
import { fitWords, mixInRefreshers, type LevelFit } from "../../core/difficulty.ts";
import type { Word } from "../../core/content/index.ts";
import type { DayKey } from "../../core/dates.ts";
import { shuffle } from "../../core/random.ts";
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

/** `refreshWords`: easier words, of which a few are mixed in: due ones first, then ones that never had a card. */
export function buildSession(words: Word[], srs: SrsData, today: DayKey, fit?: LevelFit, refreshWords: Word[] = []): Word[] {
  const due = shuffle(words.filter((word) => isDue(srs[word.key], today))).slice(
    0,
    MAX_DUE_PER_SESSION,
  );
  const unseen = words.filter((word) => !srs[word.key]);
  const fresh = fit ? fitWords(unseen, NEW_PER_SESSION, fit, { review: false }) : unseen.slice(0, NEW_PER_SESSION);
  // Never more than the session itself, so "All done for today" stays reachable.
  const isDueWord = (word: Word) => isDue(srs[word.key], today);
  const refreshers = [...refreshWords.filter(isDueWord), ...refreshWords.filter((word) => !srs[word.key])];
  return mixInRefreshers([...due, ...fresh], refreshers);
}
