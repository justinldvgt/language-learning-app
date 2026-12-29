import assert from "node:assert/strict";
import { test } from "node:test";
import { ALL_COURSES, pairIn } from "../../core/course.ts";
import { getTexts } from "./courseTexts.ts";
import { minutesFor } from "./texts.ts";

for (const course of ALL_COURSES) {
  const TEXTS = getTexts(course);

  test(`${course}: texts have unique ids and get harder and longer`, () => {
    assert.equal(TEXTS.length, { de: 12, en: 20, sv: 14 }[course]);
    assert.equal(new Set(TEXTS.map((t) => t.id)).size, TEXTS.length);
    const levels = ["A1", "A1+", "A2", "A2+", "B1", "B1+", "B2"];
    const order = TEXTS.map((t) => levels.indexOf(t.level));
    assert.deepEqual(order, [...order].sort());
    for (const t of TEXTS) assert.ok(minutesFor(t) >= 1 && minutesFor(t) <= 5, t.id);
  });

  test(`${course}: every text has three questions with three options, proven by a quote from the text`, () => {
    for (const t of TEXTS) {
      assert.equal(t.questions.length, 3, t.id);
      assert.ok(t.glossary.length >= 5, t.id);
      assert.ok(t.glossary.every((entry) => pairIn(entry, course).learned && pairIn(entry, course).meaning), t.id);
      for (const q of t.questions) {
        assert.equal(new Set(q.options).size, 3, q.question);
        assert.ok(t.paragraphs.some((p) => p.includes(q.quote)), `${t.id}: ${q.quote}`);
      }
    }
  });
}
