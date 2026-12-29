import type { DayKey } from "./dates.ts";
import { getAllCardStates, isLearned } from "./srs/index.ts";
import { getWordProgress, isWordLearned } from "./wordProgress.ts";

/** A function that tells if a word is learned: from answers in all modes, or from flashcards. */
export function getLearnedCheck(today: DayKey): (wordKey: string) => boolean {
  const progress = getWordProgress(today);
  const cards = getAllCardStates();
  return (key) => isWordLearned(progress[key]) || isLearned(cards[key]);
}
