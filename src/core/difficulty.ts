/**
 * Picks words that fit the learner's level: not too easy, not too hard.
 *
 * - Too easy: words already learned (in any mode) mostly stay out; about 1 in 5 places
 *   is kept for a quick review, so learned words aren't forgotten.
 * - Too hard: with A1 + A2 switched on, a round starts mostly with A1 and brings in
 *   more A2 as the learner learns A1 words (`a2Share`).
 *
 * Other levels work the same way: the easiest one that is switched on counts as "A1" here, harder ones as "A2".
 *
 * Pure logic (no storage), so it can be tested. `levelFit.ts` builds the context in the browser.
 */
import type { Level, Word } from "./content/types.ts";
import { shuffle } from "./random.ts";

export type LevelFit = {
  /** True if the learner already knows this word well. */
  isLearned: (wordKey: string) => boolean;
  /** Part of a round (0–1) that may be words of a higher level than `base` when more than one is on. */
  a2Share: number;
  /** The easiest level that is switched on. Default: A1. */
  base?: Level;
};

const LEVELS: Level[] = ["A1", "A2", "B1", "B2"];

/** Share of a round used to review learned words. */
export const REVIEW_SHARE = 0.2;

/**
 * How much A2 to mix in: starts low (10 %, or 40 % if the level test showed good A1)
 * and grows with the share of A1 words learned, up to 75 %.
 */
export function computeA2Share(a1LearnedRatio: number, placementA1Correct: number | null): number {
  const start = placementA1Correct !== null && placementA1Correct >= 4 ? 0.4 : 0.1;
  return Math.min(0.75, start + 0.6 * a1LearnedRatio);
}

/**
 * Picks `count` words from `ordered` (already sorted by the module's own priority, e.g. mistakes first)
 * and returns them in random order. Within each group the module's priority is kept.
 * `review: false` leaves learned words out unless nothing else is left (e.g. new flashcards).
 */
export function fitWords<W extends Word>(ordered: W[], count: number, fit: LevelFit, options: { review?: boolean } = {}): W[] {
  const review = options.review ?? true;
  const fresh = ordered.filter((w) => !fit.isLearned(w.key));
  const learned = ordered.filter((w) => fit.isLearned(w.key));

  // 1. Review places for learned words (only if there is something new as well).
  const reviewCount = review && fresh.length > 0 ? Math.min(learned.length, Math.floor(count * REVIEW_SHARE)) : 0;
  const freshCount = count - reviewCount;

  // 2. New words: A1 and A2 by the A2 share. Words of other levels (own exercises) count as A1.
  const isHigher = (w: W) => LEVELS.indexOf(w.level) > LEVELS.indexOf(fit.base ?? "A1");
  const a2 = fresh.filter(isHigher);
  const a1 = fresh.filter((w) => !isHigher(w));
  let picked: W[];
  if (a1.length === 0 || a2.length === 0) {
    picked = fresh.slice(0, freshCount);
  } else {
    const wantA2 = Math.round(freshCount * fit.a2Share);
    const takeA2 = Math.min(a2.length, Math.max(wantA2, freshCount - a1.length));
    const takeA1 = Math.min(a1.length, freshCount - takeA2);
    picked = [...a1.slice(0, takeA1), ...a2.slice(0, takeA2)];
  }

  // 3. Fill up: review words, then anything left.
  const result = [...picked, ...learned.slice(0, reviewCount)];
  for (const word of [...learned, ...fresh]) {
    if (result.length >= count) break;
    if (!result.includes(word)) result.push(word);
  }
  return shuffle(result.slice(0, count));
}

/** Share of a round for words of the level below, for learners who only practise B1 and B2. */
export const REFRESH_SHARE = 0.1;

/** Swaps about 1 word in 10 for a refresher. Short rounds (under 5 words) stay as they are. */
export function mixInRefreshers<W>(round: W[], refreshers: W[]): W[] {
  const count = Math.min(refreshers.length, Math.round(round.length * REFRESH_SHARE));
  return count === 0 ? round : shuffle([...round.slice(0, round.length - count), ...refreshers.slice(0, count)]);
}
