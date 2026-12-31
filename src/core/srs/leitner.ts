/**
 * Spaced repetition with the Leitner system.
 *
 * Every word lives in one of 5 boxes. The higher the box, the longer until it is due again:
 *   box 1 → same day, box 2 → 1 day, box 3 → 3 days, box 4 → 7 days, box 5 → 14 days.
 *
 * Ratings:
 *   "good"  (knew it)       → move up one box
 *   "hard"  (hard)          → stay in the same box
 *   "again" (didn't know)   → back to box 1
 *
 * A new word starts in box 1, so "good" on first sight means "see it again tomorrow".
 *
 * Pure functions only (no storage), so they are easy to test.
 */
import { addDays, type DayKey } from "../dates.ts";

export type Rating = "again" | "hard" | "good";

/** What we remember about one word. */
export type CardState = {
  /** 1 to MAX_BOX. */
  box: number;
  /** The day the word should be reviewed next. */
  due: DayKey;
  /** The day of the last review. */
  lastReviewed: DayKey;
  /** Total number of reviews. */
  reviews: number;
  /** How often the learner did not know it ("again"). */
  lapses: number;
};

export const MAX_BOX = 5;

/** Days until the next review, by box number (index 0 is unused). */
export const BOX_INTERVAL_DAYS = [0, 0, 1, 3, 7, 14];

/** A word counts as "learned" from this box on (used by the progress module). */
export const LEARNED_FROM_BOX = 3;

/** Returns the new state of a word after it was rated. `state` is undefined for a new word. */
export function review(state: CardState | undefined, rating: Rating, today: DayKey): CardState {
  const currentBox = state?.box ?? 1; // a new word starts in box 1

  let box: number;
  if (rating === "good") box = Math.min(currentBox + 1, MAX_BOX);
  else if (rating === "hard") box = currentBox;
  else box = 1;

  return {
    box,
    due: addDays(today, BOX_INTERVAL_DAYS[box]),
    lastReviewed: today,
    reviews: (state?.reviews ?? 0) + 1,
    lapses: (state?.lapses ?? 0) + (rating === "again" ? 1 : 0),
  };
}

/** In how many days a word comes back after this rating (0 = still today). */
export function daysUntilNext(state: CardState | undefined, rating: Rating): number {
  return BOX_INTERVAL_DAYS[review(state, rating, "2000-01-01").box];
}

/** True if the word has been seen and is due on or before `today`. */
export function isDue(state: CardState | undefined, today: DayKey): boolean {
  return state !== undefined && state.due <= today;
}

/** True if the word has reached the "learned" box. */
export function isLearned(state: CardState | undefined): boolean {
  return state !== undefined && state.box >= LEARNED_FROM_BOX;
}
