// Tests for the activity log. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { applyAnswer, FIRST_ANSWER_MS, MAX_ANSWER_MS, type ActivityLog, type LastAnswer, type MistakeLog } from "./activity.ts";
import { toDayKey } from "./dates.ts";

const START = new Date(2026, 11, 19, 10, 0, 0).getTime(); // 19 Dec 2026, 10:00 local
const DAY = toDayKey(new Date(START));
const SECOND = 1000;

/** Plays a list of answers (seconds after START) through applyAnswer. */
function play(answers: { at: number; moduleId?: string; correct?: boolean; wordKey?: string }[]) {
  let log: ActivityLog = {};
  let mistakes: MistakeLog = {};
  let last: LastAnswer | null = null;
  for (const a of answers) {
    ({ log, mistakes, last } = applyAnswer(
      log,
      mistakes,
      last,
      { moduleId: a.moduleId ?? "flashcards", correct: a.correct ?? true, wordKey: a.wordKey },
      START + a.at * SECOND,
    ));
  }
  return { log, mistakes };
}

test("counts answers, correct answers and one session", () => {
  const { log } = play([{ at: 0 }, { at: 5, correct: false }, { at: 12 }]);
  assert.deepEqual(log[DAY], { answers: 3, correct: 2, ms: FIRST_ANSWER_MS + 5 * SECOND + 7 * SECOND, sessions: 1, modules: { flashcards: 3 } });
});

test("long pauses are capped, very long pauses start a new session", () => {
  const { log } = play([{ at: 0 }, { at: 300 }, { at: 300 + 11 * 60 }]);
  assert.equal(log[DAY].ms, FIRST_ANSWER_MS + MAX_ANSWER_MS + FIRST_ANSWER_MS);
  assert.equal(log[DAY].sessions, 2);
});

test("switching modules starts a new session", () => {
  const { log } = play([{ at: 0 }, { at: 5, moduleId: "articles-quiz" }]);
  assert.equal(log[DAY].sessions, 2);
});

test("mistakes are counted per word", () => {
  const { mistakes } = play([
    { at: 0, correct: false, wordKey: "food:apfel" },
    { at: 5, correct: false, wordKey: "food:apfel" },
    { at: 9, correct: true, wordKey: "food:apfel" },
    { at: 12, correct: false, wordKey: "home:tisch" },
  ]);
  assert.deepEqual(mistakes["food:apfel"], { count: 2, lastDay: DAY });
  assert.equal(mistakes["home:tisch"].count, 1);
});
