/**
 * Activity log: how many answers the learner gave on each day.
 * Every module calls `recordAnswer()` once per answered question or card.
 * The progress module (Phase 7) uses this for the daily goal and the streak.
 */
import { toDayKey, type DayKey } from "./dates.ts";
import { readJSON, writeJSON } from "./storage.ts";

const STORAGE_KEY = "activity";

/** Answers per day, e.g. { "2026-12-19": 25 }. */
export type ActivityLog = Record<DayKey, number>;

export function getActivity(): ActivityLog {
  return readJSON<ActivityLog>(STORAGE_KEY, {});
}

/** Counts one answer for today. */
export function recordAnswer(today: DayKey = toDayKey()): void {
  const log = getActivity();
  log[today] = (log[today] ?? 0) + 1;
  writeJSON(STORAGE_KEY, log);
}
