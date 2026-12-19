// Tests for per-word progress ("words learned"). Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { applyWordAnswer, isWordLearned, type WordProgress } from "./wordProgress.ts";

function play(answers: [day: string, correct: boolean][]): WordProgress | undefined {
  let entry: WordProgress | undefined;
  for (const [day, correct] of answers) entry = applyWordAnswer(entry, correct, day);
  return entry;
}

test("many correct answers on one day are not enough", () => {
  const entry = play([["2026-12-19", true], ["2026-12-19", true], ["2026-12-19", true]]);
  assert.equal(entry?.goodDays, 1);
  assert.equal(isWordLearned(entry), false);
});

test("correct on two different days = learned", () => {
  assert.equal(isWordLearned(play([["2026-12-19", true], ["2026-12-21", true]])), true);
});

test("a mistake starts the count again", () => {
  const entry = play([["2026-12-18", true], ["2026-12-19", false], ["2026-12-20", true]]);
  assert.deepEqual(entry, { correct: 2, wrong: 1, goodDays: 1, lastGoodDay: "2026-12-20" });
  assert.equal(isWordLearned(entry), false);
  assert.equal(isWordLearned(undefined), false);
});
