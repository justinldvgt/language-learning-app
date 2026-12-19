// Tests for planning mixed rounds. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Word } from "../content/index.ts";
import { planMixedRound } from "./plan.ts";

function word(id: string, type: Word["type"], article: Word["article"] = null): Word {
  return {
    id, key: `t:${id}`, topicId: "t", german: id, article, plural: null, english: id,
    type, level: "A1", example: { german: "", english: "" },
  };
}

const nouns = Array.from({ length: 8 }, (_, i) => word(`noun${i}`, "noun", "der"));
const verbs = Array.from({ length: 8 }, (_, i) => word(`verb${i}`, "verb"));

test("uses each word once and stops at the round size", () => {
  const round = planMixedRound([...nouns, ...verbs], 10);
  assert.equal(round.length, 10);
  assert.equal(new Set(round.map((e) => e.word.key)).size, 10);
  assert.equal(planMixedRound(verbs.slice(0, 3), 10).length, 3);
});

test("mixes all four exercise types evenly", () => {
  const round = planMixedRound(nouns, 8);
  const counts = new Map<string, number>();
  for (const e of round) counts.set(e.kind, (counts.get(e.kind) ?? 0) + 1);
  assert.deepEqual([...counts.values()].sort(), [2, 2, 2, 2]);
});

test("der/die/das is only used for nouns", () => {
  for (let i = 0; i < 20; i++) {
    assert.ok(planMixedRound(verbs, 8).every((e) => e.kind !== "article"));
  }
});
