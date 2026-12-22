import assert from "node:assert/strict";
import { test } from "node:test";
import { minutesFor, TEXTS } from "./texts.ts";

test("texts have unique ids and get harder and longer", () => {
  assert.equal(new Set(TEXTS.map((t) => t.id)).size, TEXTS.length);
  const levels = ["A1", "A1+", "A2", "A2+"];
  const order = TEXTS.map((t) => levels.indexOf(t.level));
  assert.deepEqual(order, [...order].sort());
  for (const t of TEXTS) assert.ok(minutesFor(t) >= 1 && minutesFor(t) <= 5, t.id);
});

test("every text has three questions with three options, proven by a quote from the text", () => {
  for (const t of TEXTS) {
    assert.equal(t.questions.length, 3, t.id);
    assert.ok(t.glossary.length >= 5, t.id);
    for (const q of t.questions) {
      assert.equal(new Set(q.options).size, 3, q.question);
      assert.ok(t.paragraphs.some((p) => p.includes(q.quote)), `${t.id}: ${q.quote}`);
    }
  }
});
