/** Settings and question picking for the articles quiz: der/die/das in German, en/ett in Swedish. */
import type { Word } from "../../core/content/types.ts";
import type { LevelFit } from "../../core/difficulty.ts";
import { pickQuizWords, ROUND_SIZE, type QuizStats } from "../../core/quizStats.ts";
import { shuffle } from "../../core/random.ts";

/** Where this module saves its per-word results. */
export const STATS_KEY = "articles-quiz:stats";

/**
 * The nouns of one round. Swedish has three times as many "en" as "ett" words, so half of a round
 * is "ett" (if there are enough). Otherwise always answering "en" would be right most of the time.
 */
export function pickNouns(nouns: Word[], stats: QuizStats, fit?: LevelFit, count = ROUND_SIZE): Word[] {
  const ett = nouns.filter((word) => word.article === "ett");
  if (ett.length === 0) return pickQuizWords(nouns, stats, count, fit);
  const en = nouns.filter((word) => word.article !== "ett");
  const ettCount = Math.min(ett.length, Math.max(Math.floor(count / 2), count - en.length));
  return shuffle([...pickQuizWords(ett, stats, ettCount, fit), ...pickQuizWords(en, stats, count - ettCount, fit)]);
}
