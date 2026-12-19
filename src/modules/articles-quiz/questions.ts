/**
 * Which nouns to ask, and what the learner got right or wrong so far.
 * Words with the lowest "streak" (correct answers in a row) are asked first,
 * so mistakes come back quickly and well-known words less often.
 */
import type { Article, Word } from "../../core/content/index.ts";
import { shuffle } from "../../core/random.ts";
import { readJSON, writeJSON } from "../../core/storage.ts";

/** Questions per round. */
export const ROUND_SIZE = 10;

/** Saved per word (by word key). */
export type ArticleStat = {
  correct: number;
  wrong: number;
  /** Correct answers in a row; reset to 0 by a mistake. */
  streak: number;
};

export type ArticleStats = Record<string, ArticleStat>;

const STORAGE_KEY = "articles-quiz:stats";

export function loadStats(): ArticleStats {
  return readJSON<ArticleStats>(STORAGE_KEY, {});
}

/** Records one answer and saves it. Returns the updated stats. */
export function recordResult(stats: ArticleStats, wordKey: string, correct: boolean): ArticleStats {
  const old = stats[wordKey] ?? { correct: 0, wrong: 0, streak: 0 };
  const next: ArticleStats = {
    ...stats,
    [wordKey]: correct
      ? { correct: old.correct + 1, wrong: old.wrong, streak: old.streak + 1 }
      : { correct: old.correct, wrong: old.wrong + 1, streak: 0 },
  };
  writeJSON(STORAGE_KEY, next);
  return next;
}

/**
 * Picks the questions for one round: lowest streak first.
 * Among equal streaks, words with more mistakes come first; the rest is random.
 */
export function pickQuestions(nouns: Word[], stats: ArticleStats, count = ROUND_SIZE): Word[] {
  const streak = (word: Word) => stats[word.key]?.streak ?? 0;
  const wrong = (word: Word) => stats[word.key]?.wrong ?? 0;
  return shuffle(nouns)
    .sort((a, b) => streak(a) - streak(b) || wrong(b) - wrong(a))
    .slice(0, count);
}

/** Overall accuracy for a set of words, or null if none were answered yet. */
export function accuracy(nouns: Word[], stats: ArticleStats): { percent: number; answers: number } | null {
  let correct = 0;
  let answers = 0;
  for (const word of nouns) {
    const stat = stats[word.key];
    if (!stat) continue;
    correct += stat.correct;
    answers += stat.correct + stat.wrong;
  }
  return answers === 0 ? null : { percent: Math.round((correct / answers) * 100), answers };
}

/** The three answer buttons, in the usual order. */
export const ARTICLES: Article[] = ["der", "die", "das"];
