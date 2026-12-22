/**
 * Saves the spaced-repetition state of every word in localStorage.
 * Words are identified by their key, e.g. "food:apfel" (see core/content).
 */
import { recordAnswer } from "../activity.ts";
import { toDayKey } from "../dates.ts";
import type { AnswerDetail } from "../history.ts";
import { readJSON, writeJSON } from "../storage.ts";
import { review, type CardState, type Rating } from "./leitner.ts";

const STORAGE_KEY = "srs";

/** State of all words that have been reviewed at least once. */
export type SrsData = Record<string, CardState>;

export function getAllCardStates(): SrsData {
  return readJSON<SrsData>(STORAGE_KEY, {});
}

export function getCardState(wordKey: string): CardState | undefined {
  return getAllCardStates()[wordKey];
}

/**
 * Applies a rating to a word, saves it and counts it in today's activity.
 * "Knew it" and "Hard" count as correct; "Didn't know" counts as a mistake.
 */
export function rateCard(wordKey: string, rating: Rating, moduleId = "flashcards", detail?: AnswerDetail): CardState {
  const today = toDayKey();
  const data = getAllCardStates();
  const next = review(data[wordKey], rating, today);
  data[wordKey] = next;
  writeJSON(STORAGE_KEY, data);
  recordAnswer({ moduleId, correct: rating !== "again", wordKey, detail });
  return next;
}
