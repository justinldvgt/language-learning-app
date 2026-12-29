// Tests for the placement test. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Level, Word } from "./content/types.ts";
import { pickHarderWords, pickPlacementWords, recommend, type PlacementAnswer } from "./placement.ts";

const answers = (level: Level, right: number, total = 6): PlacementAnswer[] =>
  Array.from({ length: total }, (_, i) => ({ level, correct: i < right }));

test("strong at A1 and A2 → skip the basics (A2 only)", () => {
  assert.deepEqual(recommend([...answers("A1", 6), ...answers("A2", 4)]).levels, ["A2"]);
});

test("some A1 → both levels; little A1 → A1 only", () => {
  assert.deepEqual(recommend([...answers("A1", 4), ...answers("A2", 1)]).levels, ["A1", "A2"]);
  assert.deepEqual(recommend([...answers("A1", 6), ...answers("A2", 2)]).levels, ["A1", "A2"]);
  assert.deepEqual(recommend([...answers("A1", 2), ...answers("A2", 0)]).levels, ["A1"]);
});

test("picks the same number of words per level, A1 first", () => {
  const word = (id: string, level: "A1" | "A2") => ({ id, key: id, level } as Word);
  const pool = [...Array.from({ length: 10 }, (_, i) => word(`a${i}`, "A1")), ...Array.from({ length: 10 }, (_, i) => word(`b${i}`, "A2"))];
  const picked = pickPlacementWords(pool, 3);
  assert.deepEqual(picked.map((w) => w.level), ["A1", "A1", "A1", "A2", "A2", "A2"]);
});

test("English: B1 and B2 questions follow only when the basics are safe, and only once", () => {
  const pool = (["A1", "A2", "B1", "B2"] as const).flatMap((level) => Array.from({ length: 8 }, (_, i) => ({ id: level + i, key: level + i, level }) as Word));
  const good = [...answers("A1", 6), ...answers("A2", 5)];
  assert.deepEqual(pickHarderWords(pool, good).map((w) => w.level), [...Array(6).fill("B1"), ...Array(6).fill("B2")]);
  assert.equal(pickHarderWords(pool, [...answers("A1", 6), ...answers("A2", 2)]).length, 0);
  assert.equal(pickHarderWords(pool, [...good, ...answers("B1", 6), ...answers("B2", 6)]).length, 0);
  // The German course has no B1 words, so its test ends after 12 questions.
  assert.equal(pickHarderWords(pool.filter((w) => w.level < "B"), good).length, 0);
});

test("English: the second part recommends B1, B1 + B2 or B2, never A words", () => {
  const levels = (b1: number, b2: number) => recommend([...answers("A1", 6), ...answers("A2", 6), ...answers("B1", b1), ...answers("B2", b2)]).levels;
  assert.deepEqual(levels(2, 1), ["B1"]);
  assert.deepEqual(levels(4, 2), ["B1", "B2"]);
  assert.deepEqual(levels(6, 5), ["B2"]);
});
