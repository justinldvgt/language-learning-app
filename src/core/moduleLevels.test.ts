// Tests for the level of a single module and the A2 refresher words. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Level, Word } from "./content/types.ts";
import { mixInRefreshers } from "./difficulty.ts";
import { atLevels, refreshLevel } from "./levels.ts";

const words = (level: Level, count: number) => Array.from({ length: count }, (_, i) => ({ key: level + i, level }) as Word);

test("A2 words refresh the memory of learners who practise only B1 and B2", () => {
  assert.equal(refreshLevel(["B1"], "en"), "A2");
  assert.equal(refreshLevel(["B2"], "en"), "A2");
  assert.equal(refreshLevel(["B1", "B2"], "en"), "A2");
  assert.equal(refreshLevel(["A2", "B1"], "en"), null); // A2 is practised anyway
  assert.equal(refreshLevel(["A1"], "en"), null);
  assert.equal(refreshLevel(["B1", "B2"], "sv"), null); // Swedish has no A2 words
});

test("only 1 word in 10 is a refresher, and the round keeps its size", () => {
  const round = mixInRefreshers(words("B1", 10), words("A2", 50));
  assert.equal(round.length, 10);
  assert.equal(round.filter((w) => w.level === "A2").length, 1);
  assert.equal(mixInRefreshers(words("B1", 30), words("A2", 50)).filter((w) => w.level === "A2").length, 3);
  assert.equal(mixInRefreshers(words("B1", 3), words("A2", 50)).filter((w) => w.level === "A2").length, 0);
  assert.deepEqual(mixInRefreshers(words("B1", 10), []), words("B1", 10));
  assert.deepEqual(mixInRefreshers([], words("A2", 50)), []);
});

test("lists show the chosen level; B1+ counts as B1, and an empty level shows everything", () => {
  const items = [{ level: "A1" }, { level: "B1" }, { level: "B1+" }, { level: "B2" }];
  assert.deepEqual(atLevels(items, ["B1"]).map((i) => i.level), ["B1", "B1+"]);
  assert.deepEqual(atLevels(items, ["A2"]), items);
});
