/**
 * How well the learner knows each word, from answers in ALL modes.
 * `recordAnswer()` updates it, so modules don't need to do anything extra.
 *
 * A word is "learned" once it was answered correctly on LEARNED_AFTER_DAYS different days
 * with no mistake in between. A mistake starts the count again.
 * Answering many times on one day counts as one day: real memory needs a night's sleep.
 */
import { type DayKey } from "./dates.ts";
import { listKeys, readJSON, writeJSON } from "./storage.ts";

export const LEARNED_AFTER_DAYS = 2;
const KEY = "words";

export type WordProgress = {
  correct: number;
  wrong: number;
  /** Different days with a correct answer since the last mistake. */
  goodDays: number;
  /** The last day with a correct answer (to count each day only once). */
  lastGoodDay: DayKey | null;
};

/** Progress per word key, e.g. { "food:apfel": { correct: 3, wrong: 1, goodDays: 1, … } }. */
export type WordProgressLog = Record<string, WordProgress>;

/** Pure: the updated entry after one answer. */
export function applyWordAnswer(entry: WordProgress | undefined, correct: boolean, day: DayKey): WordProgress {
  const current = entry ?? { correct: 0, wrong: 0, goodDays: 0, lastGoodDay: null };
  if (!correct) return { ...current, wrong: current.wrong + 1, goodDays: 0, lastGoodDay: null };
  const newDay = current.lastGoodDay !== day;
  return {
    ...current,
    correct: current.correct + 1,
    goodDays: current.goodDays + (newDay ? 1 : 0),
    lastGoodDay: day,
  };
}

export function isWordLearned(entry: WordProgress | undefined): boolean {
  return (entry?.goodDays ?? 0) >= LEARNED_AFTER_DAYS;
}

/**
 * Reads the log. The first time (before this log existed), it is filled from the
 * quizzes' per-word statistics, so earlier practice isn't lost. Those words count
 * as practised today; one more correct answer on another day makes them learned.
 */
export function getWordProgress(today: DayKey): WordProgressLog {
  const stored = readJSON<WordProgressLog | null>(KEY, null);
  if (stored) return stored;

  const log: WordProgressLog = {};
  for (const key of listKeys().filter((k) => k.endsWith(":stats"))) {
    const stats = readJSON<Record<string, { correct?: number; wrong?: number; streak?: number }>>(key, {});
    for (const [wordKey, s] of Object.entries(stats)) {
      const entry = log[wordKey] ?? { correct: 0, wrong: 0, goodDays: 0, lastGoodDay: null };
      entry.correct += s.correct ?? 0;
      entry.wrong += s.wrong ?? 0;
      if ((s.streak ?? 0) > 0) {
        entry.goodDays = 1;
        entry.lastGoodDay = today;
      }
      log[wordKey] = entry;
    }
  }
  writeJSON(KEY, log);
  return log;
}

/** Saves one answer for a word. */
export function recordWordAnswer(wordKey: string, correct: boolean, today: DayKey): void {
  const log = getWordProgress(today);
  log[wordKey] = applyWordAnswer(log[wordKey], correct, today);
  writeJSON(KEY, log);
}
