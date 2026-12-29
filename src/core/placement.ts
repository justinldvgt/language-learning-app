/**
 * Placement test: a quick check with A1 and A2 questions that recommends which levels to practise.
 * Pure logic (no React); the page is src/app/PlacementPage.tsx. The result is saved so the
 * home page stops suggesting the test.
 */
import type { Level, Word } from "./content/types.ts";
import { getCourse, type Course } from "./course.ts";
import { shuffle } from "./random.ts";
import { readJSON, writeJSON } from "./storage.ts";
import { msg } from "./i18n/index.ts";

/** The Swedish course has no level test yet: it needs A1 and A2 words. */
export const hasLevelTest = (course: Course = getCourse()): boolean => course !== "sv";

export const QUESTIONS_PER_LEVEL = 6;
const KEY = "placement:result";

/** Questions: the same number per level, easier (A1) first. */
export function pickPlacementWords(words: Word[], perLevel = QUESTIONS_PER_LEVEL): Word[] {
  const levels: Level[] = ["A1", "A2"];
  return levels.flatMap((level) => shuffle(words.filter((w) => w.level === level)).slice(0, perLevel));
}

export type PlacementAnswer = { level: Level; correct: boolean };

export type Recommendation = { levels: Level[]; title: string; text: string };

/** Share of correct answers for one level (0–1), or 0 if there were none. */
function share(answers: PlacementAnswer[], level: Level): number {
  const atLevel = answers.filter((a) => a.level === level);
  return atLevel.length ? atLevel.filter((a) => a.correct).length / atLevel.length : 0;
}

export function recommend(answers: PlacementAnswer[]): Recommendation {
  const a1 = share(answers, "A1");
  const a2 = share(answers, "A2");
  if (a1 >= 0.8 && a2 >= 0.65) {
    return { levels: ["A2"], title: msg("A2: skip the basics"), text: msg("You know the A1 words well. Focus on A2 to keep it challenging.") };
  }
  if (a1 >= 0.5) {
    return { levels: ["A1", "A2"], title: msg("A1 + A2"), text: msg("You know some basics. Practise both levels: A1 to fill the gaps, A2 to grow.") };
  }
  return { levels: ["A1"], title: msg("A1: start with the basics"), text: msg("Start with the A1 words. Once they feel easy, add A2 in Settings.") };
}

export type PlacementResult = { day: string; levels: Level[]; a1: number; a2: number };

export function getPlacementResult(): PlacementResult | null {
  return readJSON<PlacementResult | null>(KEY, null);
}

export function savePlacementResult(result: PlacementResult): void {
  writeJSON(KEY, result);
}
