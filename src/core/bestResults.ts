/** The best result per topic or text, e.g. for Grammar and Reading. Each module has its own storage key. */
import { readJSON, writeJSON } from "./storage.ts";

export type Result = { correct: number; total: number };
export type BestResults = Record<string, Result>;

export const shareOf = (r: Result) => (r.total > 0 ? r.correct / r.total : 0);

/** The result in percent, e.g. 83. */
export const percentOf = (r: Result) => Math.round(shareOf(r) * 100);

export function getBest(storageKey: string): BestResults {
  return readJSON<BestResults>(storageKey, {});
}

/** Pure: keeps the better of the old and the new result. */
export function withResult(best: BestResults, id: string, result: Result): BestResults {
  const old = best[id];
  return old && shareOf(old) >= shareOf(result) ? best : { ...best, [id]: result };
}

export function saveResult(storageKey: string, id: string, result: Result): void {
  writeJSON(storageKey, withResult(getBest(storageKey), id, result));
}
