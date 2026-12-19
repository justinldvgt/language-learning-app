/**
 * The daily goal: how many answers per day the learner aims for.
 * The progress module shows it; the settings module (Phase 8) lets the learner change it.
 */
import { readJSON, writeJSON } from "./storage.ts";

export const DEFAULT_DAILY_GOAL = 20;
const KEY = "settings:daily-goal";

export function getDailyGoal(): number {
  const goal = readJSON<number>(KEY, DEFAULT_DAILY_GOAL);
  return Number.isFinite(goal) && goal > 0 ? goal : DEFAULT_DAILY_GOAL;
}

export function setDailyGoal(goal: number): void {
  writeJSON(KEY, Math.max(1, Math.round(goal)));
}
