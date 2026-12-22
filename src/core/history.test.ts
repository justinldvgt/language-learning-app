import assert from "node:assert/strict";
import { test } from "node:test";
import { addToHistory, askedForEnglish, askedForGerman, MAX_ANSWERS, MAX_SESSIONS, type HistorySession } from "./history.ts";

const GAP = 10 * 60 * 1000;
const detail = { question: "bread", answer: "das Brot", given: "der Brot" };

test("answers in the same module belong to one session", () => {
  let history = addToHistory([], "flashcards", true, detail, 1000, GAP);
  history = addToHistory(history, "flashcards", false, detail, 5000, GAP);
  assert.equal(history.length, 1);
  assert.deepEqual([history[0].start, history[0].end], [1000, 5000]);
  assert.deepEqual(history[0].answers.map((a) => a.correct), [true, false]);
});

test("another module or a long break starts a new session", () => {
  let history = addToHistory([], "flashcards", true, detail, 0, GAP);
  history = addToHistory(history, "grammar", true, detail, 1000, GAP);
  history = addToHistory(history, "grammar", true, detail, 1000 + GAP + 1, GAP);
  assert.deepEqual(history.map((s) => s.moduleId), ["flashcards", "grammar", "grammar"]);
});

test("the oldest sessions are dropped at the limits, long texts are shortened", () => {
  let history: HistorySession[] = [];
  for (let i = 0; i < MAX_SESSIONS + 5; i++) history = addToHistory(history, `m${i}`, true, detail, i, GAP);
  assert.equal(history.length, MAX_SESSIONS);
  assert.equal(history[0].moduleId, "m5");

  history = addToHistory([], "old", true, detail, 0, GAP);
  for (let i = 0; i < MAX_ANSWERS + 10; i++) history = addToHistory(history, "new", true, detail, i, GAP);
  assert.deepEqual(history.map((s) => s.moduleId), ["new"]);
  assert.equal(history[0].answers.length, MAX_ANSWERS);

  const [long] = addToHistory([], "describe", true, { question: "q", given: "x".repeat(5000) }, 0, GAP);
  assert.equal(long.answers[0].given.length, 300);
});

test("a full history stays small", () => {
  let history: HistorySession[] = [];
  for (let i = 0; i < 600; i++) history = addToHistory(history, `m${Math.floor(i / 20)}`, true, detail, i, GAP);
  assert.ok(JSON.stringify(history).length < 60_000);
});

test("details for both directions", () => {
  const word = { german: "Brot", article: "das" as const, english: "bread" };
  assert.deepEqual(askedForGerman(word, "der Brot"), detail);
  assert.deepEqual(askedForEnglish(word, "milk"), { question: "das Brot", answer: "bread", given: "milk" });
});
