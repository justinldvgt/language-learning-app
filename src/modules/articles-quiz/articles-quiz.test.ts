// Tests for question picking and hints. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Word } from "../../core/content/index.ts";
import { getArticleHint } from "./hints.ts";
import { accuracy, pickQuestions, type ArticleStats } from "./questions.ts";

/** Makes a minimal noun for testing. */
function noun(german: string, article: "der" | "die" | "das", plural: string | null = null): Word {
  return {
    id: german.toLowerCase(),
    key: `test:${german.toLowerCase()}`,
    topicId: "test",
    german,
    article,
    plural,
    english: "",
    type: "noun",
    level: "A1",
    example: { german: "", english: "" },
  };
}

test("hints match the real article", () => {
  assert.match(getArticleHint(noun("Mädchen", "das", "Mädchen"))!, /-chen/);
  assert.match(getArticleHint(noun("Wohnung", "die", "Wohnungen"))!, /-ung/);
  assert.match(getArticleHint(noun("Lehrerin", "die", "Lehrerinnen"))!, /-in/);
  assert.match(getArticleHint(noun("Montag", "der", "Montage"))!, /Days/);
  assert.match(getArticleHint(noun("Küche", "die", "Küchen"))!, /-e/);
});

test("no hint when the rule would be wrong or none applies", () => {
  assert.equal(getArticleHint(noun("Junge", "der", "Jungen")), null); // -e but der
  assert.equal(getArticleHint(noun("Tisch", "der", "Tische")), null);
});

test("pickQuestions asks low-streak words first and mistakes before new words", () => {
  const words = [noun("Tisch", "der"), noun("Lampe", "die"), noun("Bett", "das")];
  const stats: ArticleStats = {
    "test:tisch": { correct: 5, wrong: 0, streak: 5 },
    "test:lampe": { correct: 0, wrong: 2, streak: 0 },
  };
  const picked = pickQuestions(words, stats, 2).map((w) => w.german);
  assert.deepEqual(picked, ["Lampe", "Bett"]);
});

test("accuracy counts all answers for the given words", () => {
  const words = [noun("Tisch", "der"), noun("Lampe", "die")];
  assert.equal(accuracy(words, {}), null);
  const stats: ArticleStats = { "test:tisch": { correct: 3, wrong: 1, streak: 1 } };
  assert.deepEqual(accuracy(words, stats), { percent: 75, answers: 4 });
});
