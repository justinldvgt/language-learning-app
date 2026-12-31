// Tests for the progress dashboard numbers. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import type { ActivityLog } from "../../core/activity.ts";
import { formatDuration, getDueDays, getImprovement, getLastDays, getStreaks, getTotals } from "./stats.ts";

const day = (answers: number, correct = answers, ms = 60_000, sessions = 1) => ({ answers, correct, ms, sessions });
const TODAY = "2026-12-19";

test("streak counts back from today", () => {
  const log: ActivityLog = { "2026-12-17": day(5), "2026-12-18": day(5), "2026-12-19": day(1) };
  assert.deepEqual(getStreaks(log, TODAY), { current: 3, best: 3 });
});

test("streak is still alive if today has no practice yet", () => {
  const log: ActivityLog = { "2026-12-17": day(5), "2026-12-18": day(5) };
  assert.equal(getStreaks(log, TODAY).current, 2);
});

test("a missed day breaks the streak; best streak is remembered", () => {
  const log: ActivityLog = {
    "2026-11-28": day(1), "2026-11-29": day(1), "2026-11-30": day(1), "2026-12-01": day(1),
    "2026-12-17": day(1), "2026-12-19": day(1),
  };
  assert.deepEqual(getStreaks(log, TODAY), { current: 1, best: 4 });
  assert.deepEqual(getStreaks({}, TODAY), { current: 0, best: 0 });
});

test("totals add up time and sessions", () => {
  const log: ActivityLog = { "2026-12-18": day(10, 8, 300_000, 2), "2026-12-19": day(4, 4, 120_000, 1) };
  assert.deepEqual(getTotals(log), { answers: 14, correct: 12, ms: 420_000, sessions: 3, days: 2 });
});

test("improvement compares this week's accuracy with last week's", () => {
  const log: ActivityLog = { "2026-12-08": day(20, 12), "2026-12-18": day(20, 18) };
  assert.deepEqual(getImprovement(log, TODAY), { thisWeek: 90, lastWeek: 60, change: 30 });
  // Too few answers last week → no score.
  assert.equal(getImprovement({ "2026-12-08": day(3, 1), "2026-12-18": day(20, 18) }, TODAY).change, null);
});

test("last days fills in empty days, oldest first", () => {
  const days = getLastDays({ "2026-12-19": day(4, 3) }, TODAY, 3);
  assert.deepEqual(days.map((d) => [d.day, d.answers, d.accuracy]), [
    ["2026-12-17", 0, null],
    ["2026-12-18", 0, null],
    ["2026-12-19", 4, 75],
  ]);
});

test("durations are easy to read", () => {
  assert.equal(formatDuration(0), "0 min");
  assert.equal(formatDuration(20_000), "< 1 min");
  assert.equal(formatDuration(12 * 60_000), "12 min");
  assert.equal(formatDuration(312 * 60_000), "5 h 12 min");
});

test("due days: overdue cards count for today, and a card due in 14 days is still shown", () => {
  const card = (due: string) => ({ box: 2, due, lastReviewed: "2026-12-01", reviews: 1, lapses: 0 });
  const srs = { a: card("2026-12-10"), b: card(TODAY), c: card("2026-12-20"), d: card("2027-01-02"), e: card("2027-01-03"), other: card(TODAY) };
  const days = getDueDays(["a", "b", "c", "d", "e", "new"], srs, TODAY, 14);
  assert.equal(days.length, 15);
  assert.deepEqual(days[0], { day: TODAY, cards: 2 });
  assert.equal(days[1].cards, 1);
  assert.deepEqual(days[14], { day: "2027-01-02", cards: 1 });
  assert.equal(days.reduce((sum, d) => sum + d.cards, 0), 4);
});
