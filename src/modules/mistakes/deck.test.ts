import assert from "node:assert/strict";
import { test } from "node:test";
import type { Word } from "../../core/content/types.ts";
import { applyWordAnswer, type WordProgressLog } from "../../core/wordProgress.ts";
import { getDeck } from "./deck.ts";

const find = (key: string) => (key.startsWith("food:") ? ({ key } as Word) : undefined);
const keys = (deck: ReturnType<typeof getDeck>) => deck.map((c) => c.word.key);

test("most mistakes first; deleted words are skipped", () => {
  const mistakes = {
    "food:brot": { count: 1, lastDay: "2026-12-20" },
    "food:milch": { count: 3, lastDay: "2026-12-01" },
    "food:apfel": { count: 1, lastDay: "2026-12-21" },
    "gone:word": { count: 9, lastDay: "2026-12-21" },
  };
  assert.deepEqual(keys(getDeck(mistakes, {}, find, "2026-12-22")), ["food:milch", "food:apfel", "food:brot"]);
});

test("a word leaves after right answers on 2 days, and a new mistake brings it back", () => {
  const mistakes = { "food:brot": { count: 1, lastDay: "2026-12-20" } };
  const progress: WordProgressLog = {};
  const answer = (correct: boolean, day: string) => {
    progress["food:brot"] = applyWordAnswer(progress["food:brot"], correct, day);
    return getDeck(mistakes, progress, find, day)[0];
  };
  assert.equal(answer(false, "2026-12-20").daysLeft, 2);
  assert.deepEqual([answer(true, "2026-12-20").daysLeft, answer(true, "2026-12-20").doneToday], [1, true]);
  assert.equal(getDeck(mistakes, progress, find, "2026-12-21")[0].doneToday, false);
  assert.equal(answer(true, "2026-12-21"), undefined);
  assert.equal(answer(false, "2026-12-22").daysLeft, 2);
});
