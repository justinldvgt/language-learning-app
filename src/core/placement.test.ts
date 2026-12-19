// Tests for the placement test. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Word } from "./content/types.ts";
import { pickPlacementWords, recommend, type PlacementAnswer } from "./placement.ts";

const answers = (level: "A1" | "A2", right: number, total = 6): PlacementAnswer[] =>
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
