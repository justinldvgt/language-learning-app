/**
 * The mistakes deck: words the learner got wrong in any mode and hasn't fixed yet.
 * A word leaves the deck once it is learned again (right on 2 different days, see
 * core/wordProgress.ts). A new mistake puts it back. Pure, so it can be tested.
 */
import type { MistakeLog } from "../../core/activity.ts";
import type { Word } from "../../core/content/types.ts";
import type { DayKey } from "../../core/dates.ts";
import { isWordLearned, LEARNED_AFTER_DAYS, type WordProgressLog } from "../../core/wordProgress.ts";

export const CARDS_PER_SESSION = 20;

export type DeckCard = {
  word: Word;
  /** How often it was wrong. */
  count: number;
  /** Days with a right answer still needed to leave the deck. */
  daysLeft: number;
  /** Already answered correctly today: waits until tomorrow. */
  doneToday: boolean;
};

/** Most mistakes first, then the latest mistake. Words that no longer exist are skipped. */
export function getDeck(
  mistakes: MistakeLog,
  progress: WordProgressLog,
  findWord: (key: string) => Word | undefined,
  today: DayKey,
): DeckCard[] {
  return Object.entries(mistakes)
    .filter(([key]) => !isWordLearned(progress[key]))
    .sort(([, a], [, b]) => b.count - a.count || b.lastDay.localeCompare(a.lastDay))
    .flatMap(([key, { count }]) => {
      const word = findWord(key);
      if (!word) return [];
      return [{ word, count, daysLeft: LEARNED_AFTER_DAYS - (progress[key]?.goodDays ?? 0), doneToday: progress[key]?.lastGoodDay === today }];
    });
}
