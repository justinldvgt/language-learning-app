/**
 * Per-word quiz results, shared by all quiz modules (each with its own storage key).
 * Words with the lowest "streak" (correct answers in a row) are asked first,
 * so mistakes come back quickly and well-known words less often.
 */
import type { Word } from "./content/index.ts";
import { fitWords, type LevelFit } from "./difficulty.ts";
import { shuffle } from "./random.ts";
import { readJSON, writeJSON } from "./storage.ts";

/** Default number of questions per round. */
export const ROUND_SIZE = 10;

export type QuizStat = {
  correct: number;
  wrong: number;
  /** Correct answers in a row; a mistake resets it to 0. */
  streak: number;
};

/** Results by word key, e.g. { "food:apfel": { correct: 3, wrong: 1, streak: 2 } }. */
export type QuizStats = Record<string, QuizStat>;

/** Loads a module's stats, e.g. loadQuizStats("articles-quiz:stats"). */
export function loadQuizStats(storageKey: string): QuizStats {
  return readJSON<QuizStats>(storageKey, {});
}

/** Records one answer, saves it and returns the updated stats. */
export function recordQuizResult(
  storageKey: string,
  stats: QuizStats,
  wordKey: string,
  correct: boolean,
): QuizStats {
  const old = stats[wordKey] ?? { correct: 0, wrong: 0, streak: 0 };
  const next: QuizStats = {
    ...stats,
    [wordKey]: correct
      ? { correct: old.correct + 1, wrong: old.wrong, streak: old.streak + 1 }
      : { correct: old.correct, wrong: old.wrong + 1, streak: 0 },
  };
  writeJSON(storageKey, next);
  return next;
}

/**
 * Picks words for a round: lowest streak first; among equal streaks,
 * words with more mistakes first; the rest is random.
 */
export function pickQuizWords<W extends Word>(words: W[], stats: QuizStats, count = ROUND_SIZE, fit?: LevelFit): W[] {
  const streak = (word: Word) => stats[word.key]?.streak ?? 0;
  const wrong = (word: Word) => stats[word.key]?.wrong ?? 0;
  const ordered = shuffle(words).sort((a, b) => streak(a) - streak(b) || wrong(b) - wrong(a));
  // With a level fit: not too easy (learned words mostly out), not too hard (A2 mixed in gradually).
  return fit ? fitWords(ordered, count, fit) : ordered.slice(0, count);
}

/** Accuracy over the given words, or null if none were answered yet. */
export function quizAccuracy(words: Word[], stats: QuizStats): { percent: number; answers: number } | null {
  let correct = 0;
  let answers = 0;
  for (const word of words) {
    const stat = stats[word.key];
    if (!stat) continue;
    correct += stat.correct;
    answers += stat.correct + stat.wrong;
  }
  return answers === 0 ? null : { percent: Math.round((correct / answers) * 100), answers };
}
