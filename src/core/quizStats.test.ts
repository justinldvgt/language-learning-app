// Tests for shared quiz stats. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Word } from "./content/index.ts";
import { pickQuizWords, quizAccuracy, type QuizStats } from "./quizStats.ts";

/** Makes a minimal word for testing. */
function word(german: string): Word {
  const id = german.toLowerCase();
  return {
    id, key: `test:${id}`, topicId: "test", german, article: null, plural: null,
    english: "", type: "noun", level: "A1", example: { german: "", english: "" },
  };
}

test("pickQuizWords asks low-streak words first and mistakes before new words", () => {
  const words = [word("Tisch"), word("Lampe"), word("Bett")];
  const stats: QuizStats = {
    "test:tisch": { correct: 5, wrong: 0, streak: 5 },
    "test:lampe": { correct: 0, wrong: 2, streak: 0 },
  };
  assert.deepEqual(pickQuizWords(words, stats, 2).map((w) => w.german), ["Lampe", "Bett"]);
});

test("quizAccuracy counts all answers for the given words", () => {
  const words = [word("Tisch"), word("Lampe")];
  assert.equal(quizAccuracy(words, {}), null);
  const stats: QuizStats = { "test:tisch": { correct: 3, wrong: 1, streak: 1 } };
  assert.deepEqual(quizAccuracy(words, stats), { percent: 75, answers: 4 });
});
