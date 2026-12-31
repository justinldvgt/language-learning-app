/**
 * The numbers behind the progress dashboard.
 * Pure functions (no storage, no React), so they are easy to test.
 */
import type { ActivityLog, DayActivity } from "../../core/activity.ts";
import { addDays, daysBetween, type DayKey } from "../../core/dates.ts";
import type { SrsData } from "../../core/srs/index.ts";

/** A day counts towards the streak if the learner answered at least one question. */
const practiced = (day: DayActivity | undefined) => (day?.answers ?? 0) > 0;

/**
 * Current and best streak in days.
 * If today has no practice yet, the streak from yesterday is still "alive".
 */
export function getStreaks(log: ActivityLog, today: DayKey): { current: number; best: number } {
  let current = 0;
  let day = practiced(log[today]) ? today : addDays(today, -1);
  while (practiced(log[day])) {
    current += 1;
    day = addDays(day, -1);
  }

  let best = 0;
  let run = 0;
  let previous: DayKey | null = null;
  for (const key of Object.keys(log).filter((k) => practiced(log[k])).sort()) {
    run = previous !== null && daysBetween(previous, key) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = key;
  }
  return { current, best: Math.max(best, current) };
}

export type Totals = {
  answers: number;
  correct: number;
  ms: number;
  sessions: number;
  /** Days with at least one answer. */
  days: number;
};

/** Adds up all days, or only the days from `from` to `to` (inclusive). */
export function getTotals(log: ActivityLog, from?: DayKey, to?: DayKey): Totals {
  const totals: Totals = { answers: 0, correct: 0, ms: 0, sessions: 0, days: 0 };
  for (const [key, day] of Object.entries(log)) {
    if ((from && key < from) || (to && key > to)) continue;
    totals.answers += day.answers;
    totals.correct += day.correct;
    totals.ms += day.ms;
    totals.sessions += day.sessions;
    totals.days += practiced(day) ? 1 : 0;
  }
  return totals;
}

/** Share of correct answers, 0–100, or null if there were no answers. */
export function accuracy(totals: Pick<Totals, "answers" | "correct">): number | null {
  return totals.answers > 0 ? Math.round((totals.correct / totals.answers) * 100) : null;
}

/**
 * Improvement score: accuracy in the last 7 days minus accuracy in the 7 days before,
 * in percentage points. Null if either week has fewer than 10 answers (too little to compare).
 */
export function getImprovement(log: ActivityLog, today: DayKey): { thisWeek: number | null; lastWeek: number | null; change: number | null } {
  const MIN_ANSWERS = 10;
  const thisWeekTotals = getTotals(log, addDays(today, -6), today);
  const lastWeekTotals = getTotals(log, addDays(today, -13), addDays(today, -7));
  const thisWeek = accuracy(thisWeekTotals);
  const lastWeek = accuracy(lastWeekTotals);
  const enough = thisWeekTotals.answers >= MIN_ANSWERS && lastWeekTotals.answers >= MIN_ANSWERS;
  return { thisWeek, lastWeek, change: enough && thisWeek !== null && lastWeek !== null ? thisWeek - lastWeek : null };
}

export type ChartDay = { day: DayKey; answers: number; accuracy: number | null; minutes: number };

/** One entry per day for the last `count` days, oldest first (days without practice included). */
export function getLastDays(log: ActivityLog, today: DayKey, count: number): ChartDay[] {
  return Array.from({ length: count }, (_, i) => {
    const day = addDays(today, i - count + 1);
    const entry = log[day];
    return {
      day,
      answers: entry?.answers ?? 0,
      accuracy: entry ? accuracy(entry) : null,
      // One decimal, so short practice (e.g. 0.4 min) still shows up.
      minutes: Math.round((entry?.ms ?? 0) / 6_000) / 10,
    };
  });
}

/** "5 h 12 min", "12 min" or "< 1 min". */
export function formatDuration(ms: number): string {
  const minutes = Math.round(ms / 60_000);
  if (minutes < 1) return ms > 0 ? "< 1 min" : "0 min";
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours} h ${minutes % 60} min` : `${minutes} min`;
}

/** How many flashcards come back on one day. */
export type DueDay = { day: DayKey; cards: number };

/** Cards due today (including overdue ones) and on each of the `next` days after it. */
export function getDueDays(wordKeys: string[], srs: SrsData, today: DayKey, next: number): DueDay[] {
  const days = Array.from({ length: next + 1 }, (_, i) => ({ day: addDays(today, i), cards: 0 }));
  for (const key of wordKeys) {
    const card = srs[key];
    if (!card) continue;
    const day = days[Math.max(0, daysBetween(today, card.due))];
    if (day) day.cards += 1;
  }
  return days;
}
