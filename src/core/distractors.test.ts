// Tests for multiple-choice distractors. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Word } from "./content/index.ts";
import { pickDistractors } from "./distractors.ts";

function word(german: string, english: string, type: Word["type"] = "noun", topicId = "a"): Word {
  const id = german.toLowerCase();
  return {
    id, key: `${topicId}:${id}`, topicId, german, article: null, plural: null,
    english, type, level: "A1", example: { german: "", english: "" },
  };
}

const ehemann = word("Ehemann", "husband");
const pool = [
  ehemann,
  word("Mann", "man / husband"),
  word("Freund", "friend (male) / boyfriend"),
  word("Freundin", "friend (female) / girlfriend"),
  word("Tisch", "table"),
  word("Stuhl", "chair"),
  word("essen", "to eat", "verb"),
  word("Lampe", "lamp", "noun", "b"),
];

test("never picks a word with the same meaning", () => {
  for (let i = 0; i < 20; i++) {
    const picked = pickDistractors(ehemann, pool).map((w) => w.german);
    assert.equal(picked.length, 3);
    assert.ok(!picked.includes("Mann"));
    assert.ok(!picked.includes("Ehemann"));
  }
});

test("distractors don't overlap with each other", () => {
  for (let i = 0; i < 20; i++) {
    const picked = pickDistractors(word("Tasche", "bag"), pool, 5).map((w) => w.german);
    assert.ok(!(picked.includes("Freund") && picked.includes("Freundin")));
  }
});

test("prefers the same word type", () => {
  const picked = pickDistractors(word("Bett", "bed"), pool, 3);
  assert.ok(picked.every((w) => w.type === "noun"));
});

test("a synonym is never offered as a wrong option", () => {
  const tree = { ...word("Weihnachtsbaum", "Christmas tree"), synonyms: ["der Tannenbaum"] };
  const options = [word("Tannenbaum", "fir tree"), word("Stern", "star"), word("Engel", "angel")];
  assert.deepEqual(pickDistractors(tree, options).map((w) => w.german).sort(), ["Engel", "Stern"]);
});
