// Tests for the audio lesson. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Word } from "../../core/content/index.ts";
import { buildLesson, maxSpeechMs, wordsForMinutes } from "./lesson.ts";

const apfel: Word = {
  id: "apfel", key: "food:apfel", topicId: "food", german: "Apfel", article: "der", plural: "Äpfel",
  english: "apple / apples", type: "noun", level: "A1", example: { german: "Der Apfel ist rot.", english: "The apple is red." },
};

test("a 5-minute lesson has about 25 words", () => {
  assert.equal(wordsForMinutes(5), 25);
});

test("each word: German, pause, English, German, example", () => {
  const says = buildLesson([apfel]).filter((s) => s.kind === "say").map((s) => (s.kind === "say" ? `${s.language}:${s.text}` : ""));
  assert.deepEqual(says, ["de:der Apfel", "en:apple / apples", "de:der Apfel", "de:Der Apfel ist rot."]);
});

test("the safety time grows with length and slower speed", () => {
  assert.ok(maxSpeechMs("der Apfel", 1) < maxSpeechMs("Der Apfel ist rot und süß.", 1));
  assert.ok(maxSpeechMs("der Apfel", 0.7) > maxSpeechMs("der Apfel", 1));
});

test("no example sentence → no example step", () => {
  const steps = buildLesson([{ ...apfel, example: { german: "", english: "" } }]);
  assert.equal(steps.filter((s) => s.kind === "say").length, 3);
});
