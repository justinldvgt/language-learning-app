// Tests for picking words at the right level. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Level, Word } from "./content/types.ts";
import { computeA2Share, fitWords, type LevelFit } from "./difficulty.ts";

const word = (id: string, level: Level) => ({ id, key: id, level } as Word);
const a1 = Array.from({ length: 20 }, (_, i) => word(`a1-${i}`, "A1"));
const a2 = Array.from({ length: 20 }, (_, i) => word(`a2-${i}`, "A2"));
const nothingLearned: LevelFit = { isLearned: () => false, a2Share: 0.3 };
const count = (words: Word[], level: string) => words.filter((w) => w.level === level).length;

test("beginners get mostly A1, a few A2", () => {
  const round = fitWords([...a1, ...a2], 10, nothingLearned);
  assert.equal(round.length, 10);
  assert.equal(count(round, "A2"), 3);
});

test("learned words: only about 1 in 5 places, for review", () => {
  const fit: LevelFit = { isLearned: (key) => key.startsWith("a1-"), a2Share: 0.3 };
  const round = fitWords([...a1, ...a2], 10, fit);
  assert.equal(count(round, "A1"), 2); // 2 review words
  assert.equal(count(round, "A2"), 8);
});

test("no review for new flashcards; learned words only when nothing else is left", () => {
  const fit: LevelFit = { isLearned: (key) => key !== "a1-0", a2Share: 0.3 };
  const round = fitWords(a1.slice(0, 5), 3, fit, { review: false });
  assert.ok(round.some((w) => w.key === "a1-0"));
  assert.equal(round.length, 3);
});

test("keeps the module's priority within a level", () => {
  const round = fitWords([...a1, ...a2], 4, { isLearned: () => false, a2Share: 0 });
  assert.deepEqual(round.map((w) => w.key).sort(), ["a1-0", "a1-1", "a1-2", "a1-3"]);
});

test("A2 share grows as A1 words are learned", () => {
  assert.equal(computeA2Share(0, null), 0.1);
  assert.equal(computeA2Share(0, 5), 0.4);
  assert.equal(computeA2Share(1, 6), 0.75);
  assert.ok(computeA2Share(0.5, null) > computeA2Share(0.1, null));
});

test("with a higher starting level, that level counts as the easy one", () => {
  const b1 = Array.from({ length: 20 }, (_, i) => word(`b1-${i}`, "B1"));
  const b2 = Array.from({ length: 20 }, (_, i) => word(`b2-${i}`, "B2"));
  const round = fitWords([...b1, ...b2], 10, { ...nothingLearned, base: "B1" });
  assert.equal(count(round, "B2"), 3);
  assert.equal(count(fitWords([...a2, ...b1], 10, { ...nothingLearned, base: "A2" }), "B1"), 3);
});
