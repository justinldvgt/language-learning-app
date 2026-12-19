// Tests for flexible pacing and reminders. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { buildReminderIcs, getWeekStats, weekStart } from "./pacing.ts";

test("weeks start on Monday", () => {
  assert.equal(weekStart("2026-12-19"), "2026-12-14"); // Saturday → Monday
  assert.equal(weekStart("2026-12-14"), "2026-12-14");
  assert.equal(weekStart("2026-12-20"), "2026-12-14"); // Sunday
});

test("weekly streak: weeks in a row with enough practice days", () => {
  const days = [
    "2026-11-30", "2026-12-02", "2026-12-04", // 3 days
    "2026-12-07", "2026-12-09", "2026-12-11", // 3 days
    "2026-12-15", // this week, only 1 so far
  ];
  const stats = getWeekStats(days, "2026-12-19", 3);
  assert.equal(stats.thisWeek, 1);
  assert.equal(stats.current, 2); // this week isn't finished, so the streak isn't broken
  assert.equal(stats.best, 2);
});

test("a missed week breaks the streak", () => {
  const stats = getWeekStats(["2026-11-30", "2026-12-01"], "2026-12-19", 2);
  assert.equal(stats.current, 0);
  assert.equal(stats.best, 1);
});

test("reminder file repeats on the chosen days at the chosen time", () => {
  const ics = buildReminderIcs({ days: [0, 2, 4], time: "07:30" }, "https://example.org/", "2026-12-19");
  assert.match(ics, /RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR/);
  assert.match(ics, /DTSTART:20261221T073000\r\n/); // Sat 19 Dec → first planned day: Mon 21 Dec
  assert.match(ics, /BEGIN:VALARM/);
});
