/** Saves the best result per grammar topic. */
import { readJSON, writeJSON } from "../../core/storage.ts";

export const QUESTIONS_PER_ROUND = 6;
/** Share of correct answers needed to pass a topic. */
export const PASS_SHARE = 0.8;
const KEY = "grammar:best";

export type Result = { correct: number; total: number };
export type BestResults = Record<string, Result>;

const shareOf = (r: Result) => (r.total > 0 ? r.correct / r.total : 0);

/** The result in percent, e.g. 83. */
export const percentOf = (r: Result) => Math.round(shareOf(r) * 100);

export function isPassed(result: Result | undefined): boolean {
  return result !== undefined && shareOf(result) >= PASS_SHARE;
}

export function getBest(): BestResults {
  return readJSON<BestResults>(KEY, {});
}

/** Pure: keeps the better of the old and the new result. */
export function withResult(best: BestResults, topicId: string, result: Result): BestResults {
  const old = best[topicId];
  return old && shareOf(old) >= shareOf(result) ? best : { ...best, [topicId]: result };
}

export function saveResult(topicId: string, result: Result): void {
  writeJSON(KEY, withResult(getBest(), topicId, result));
}
