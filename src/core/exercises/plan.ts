/**
 * Plans a mixed round: picks words and gives each one an exercise type,
 * so a round mixes all modes (flashcard, der/die/das, multiple choice, typing) in random order.
 * Pure logic (no React, no storage), so it can be tested.
 */
import type { Word } from "../content/index.ts";
import { getCourse, getDirections, type Course, type Direction } from "../course.ts";
import { fitWords, type LevelFit } from "../difficulty.ts";
import { shuffle } from "../random.ts";
import { msg } from "../i18n/index.ts";

export type ExerciseKind = "flip" | "article" | "choice" | "type";

export type Exercise = {
  kind: ExerciseKind;
  word: Word;
  /** For "choice": show the learned word and pick its meaning, or the other way round. */
  direction: Direction;
};

export const EXERCISE_LABELS: Record<ExerciseKind, string> = {
  flip: msg("🃏 Flashcard"),
  article: msg("🎯 der, die, das"),
  choice: msg("✅ Multiple choice"),
  type: msg("⌨️ Type the answer"),
};

/** Which exercise types work for a word (der/die/das only for nouns, and only when learning German). */
export function allowedKinds(word: Word, course: Course = getCourse()): ExerciseKind[] {
  const kinds: ExerciseKind[] = ["flip", "choice", "type"];
  if (course === "de" && word.type === "noun" && word.article) kinds.push("article");
  return kinds;
}

/**
 * Up to `count` random words, each with an exercise type.
 * Types are spread evenly: each word gets the allowed type used least so far.
 */
export function planMixedRound(words: Word[], count = 10, random: () => number = Math.random, fit?: LevelFit): Exercise[] {
  const used: Record<ExerciseKind, number> = { flip: 0, article: 0, choice: 0, type: 0 };
  const chosen = fit ? fitWords(shuffle(words), count, fit) : shuffle(words).slice(0, count);
  return chosen.map((word) => {
      const kinds = allowedKinds(word);
      const fewest = Math.min(...kinds.map((k) => used[k]));
      const candidates = kinds.filter((k) => used[k] === fewest);
      const kind = candidates[Math.floor(random() * candidates.length)];
      used[kind] += 1;
      return { kind, word, direction: getDirections()[random() < 0.5 ? 0 : 1] };
    });
}
