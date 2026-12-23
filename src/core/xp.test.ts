import assert from "node:assert/strict";
import { test } from "node:test";
import { applyAnswer, type ActivityLog, type LastAnswer } from "./activity.ts";
import { getDailyPlan, isPlanDone } from "./dailyPlan.ts";
import { QUESTIONS_PER_ROUND } from "../modules/grammar/progress.ts";
import { addDays, toDayKey } from "./dates.ts";
import { pickOfDay } from "./wordOfDay.ts";
import { dayXp, getLevel, getReward, totalXp } from "./xp.ts";

const day = (correct: number, planDone?: boolean) => ({ answers: 20, correct, sessions: 1, ms: 60_000, planDone });

test("correct answer = 5 XP, finished plan = 50 XP, wrong answers and time give nothing", () => {
  assert.equal(dayXp(undefined), 0);
  assert.equal(dayXp(day(0)), 0);
  assert.equal(dayXp(day(1)), 5);
  assert.equal(dayXp(day(10, true)), 100);
  assert.equal(totalXp({ "2026-12-20": day(1), "2026-12-21": day(0, true) }), 55);
});

test("everyone starts at level 1; every 500 XP is a level up with a badge", () => {
  assert.deepEqual(getLevel(0), { level: 1, xpInLevel: 0 });
  assert.deepEqual(getLevel(499), { level: 1, xpInLevel: 499 });
  assert.deepEqual(getLevel(500), { level: 2, xpInLevel: 0 });
  assert.equal(getReward(1), null);
  assert.equal(getReward(2)?.german, "die Brezel");
  assert.equal(getReward(99)?.german, "die Medaille");
});

test("answering everything in the daily plan marks the day as done, once", () => {
  const start = new Date(2026, 11, 22, 10).getTime();
  const today = toDayKey(new Date(start));
  let log: ActivityLog = {};
  let last: LastAnswer | null = null;
  let at = start;
  const answers = getDailyPlan(today).flatMap((t) => Array<string>(t.target).fill(t.moduleId));
  answers.forEach((moduleId, i) => {
    ({ log, last } = applyAnswer(log, {}, last, { moduleId, correct: false }, (at += 1000)));
    assert.equal(log[today].planDone === true, i === answers.length - 1);
  });
  assert.equal(dayXp(log[today]), 50); // all answers were wrong: only the plan counts
  ({ log } = applyAnswer(log, {}, last, { moduleId: answers[0], correct: true }, at + 1));
  assert.equal(dayXp(log[today]), 55);
});

test("the plan has four different modules every day, always one grammar round, and isn't done when empty", () => {
  for (let i = 0; i < 12; i++) {
    const d = addDays("2026-12-22", i);
    const plan = getDailyPlan(d);
    assert.equal(new Set(plan.map((t) => t.moduleId)).size, 4);
    assert.equal(plan.find((t) => t.moduleId === "grammar")?.target, QUESTIONS_PER_ROUND);
    assert.equal(isPlanDone(d, {}), false);
  }
});

test("word of the day: same all day, no repeat until every word was shown", () => {
  for (const size of [1, 2, 36, 100, 346, 1069]) {
    const items = Array.from({ length: size }, (_, i) => i);
    const seen = items.map((i) => pickOfDay(items, addDays("2026-12-22", i)));
    assert.equal(new Set(seen).size, size);
  }
  assert.equal(pickOfDay([], "2026-12-22"), undefined);
});
