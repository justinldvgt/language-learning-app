import assert from "node:assert/strict";
import { test } from "node:test";
import { percentOf, withResult } from "../../core/bestResults.ts";
import { isPassed, QUESTIONS_PER_ROUND } from "./progress.ts";
import { TOPICS } from "./topics.ts";
import { ENGLISH_TOPICS } from "./topicsEnglish.ts";
import { SWEDISH_TOPICS } from "./topicsSwedish.ts";

const COURSES = [
  { language: "de", topics: TOPICS, count: 12, levels: ["A1", "A2"] },
  { language: "en", topics: ENGLISH_TOPICS, count: 22, levels: ["A1", "A2", "B1", "B2"] },
  { language: "sv", topics: SWEDISH_TOPICS, count: 14, levels: ["B1", "B2"] },
] as const;
const ALL = [...TOPICS, ...ENGLISH_TOPICS, ...SWEDISH_TOPICS];

test("every topic is complete", () => {
  for (const { language, topics, count, levels } of COURSES) {
    assert.equal(topics.length, count);
    assert.ok(topics.every((t) => (levels as readonly string[]).includes(t.level)));
    assert.ok(topics.every((t) => t.examples.every((e) => e[language] && e.en)));
    assert.equal(new Set(topics.map((t) => t.id)).size, topics.length);
  }
  for (const t of ALL) {
    assert.ok(t.rules.length >= 3 && t.examples.length >= 3, t.id);
    assert.ok(t.questions.length >= 2 * QUESTIONS_PER_ROUND, t.id); // enough for two different rounds
    assert.equal(new Set(t.questions.map((q) => q.text)).size, t.questions.length, t.id);
  }
});

test("every question has one gap, different options, a translation and a reason", () => {
  for (const q of ALL.flatMap((t) => t.questions)) {
    assert.equal(q.text.split("___").length, 2, q.text);
    assert.ok(q.options.length >= 2, q.text);
    assert.equal(new Set(q.options).size, q.options.length, q.text);
    assert.ok(q.translation && q.why, q.text);
    // An answer at the start of a sentence is capitalised, and all options look alike.
    const upper = (s: string) => s[0] === s[0].toUpperCase();
    if (q.text.startsWith("___")) assert.ok(q.options.every(upper), q.text);
  }
});

test("no exercise sentence is already solved in the examples", () => {
  for (const { language, topics } of COURSES) for (const t of topics) {
    const examples = t.examples.map((e) => e[language]!.replaceAll("*", ""));
    for (const q of t.questions) assert.ok(!examples.includes(q.text.replace("___", q.options[0])), q.text);
  }
});

test("80% passes a topic, and only a better result replaces the old one", () => {
  assert.equal(isPassed(undefined), false);
  assert.equal(isPassed({ correct: 4, total: 6 }), false);
  assert.equal(isPassed({ correct: 5, total: 6 }), true);
  assert.equal(percentOf({ correct: 5, total: 6 }), 83);
  const best = withResult({}, "a", { correct: 5, total: 6 });
  assert.equal(withResult(best, "a", { correct: 3, total: 6 }), best);
  assert.equal(withResult(best, "a", { correct: 6, total: 6 }).a.correct, 6);
});
