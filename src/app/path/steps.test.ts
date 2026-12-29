import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { SWEDISH_TOPICS } from "../../modules/grammar/topicsSwedish.ts";
import { SWEDISH_TEXTS } from "../../modules/reading/textsSwedish.ts";
import { currentStep, getStepProgress, PATH, pathPercent } from "./steps.ts";

test("every step has its own words, grammar topic and text, and they exist", () => {
  assert.equal(PATH.length, 6);
  for (const key of ["topicId", "grammarId", "textId"] as const) assert.equal(new Set(PATH.map((s) => s[key])).size, 6);
  for (const step of PATH) {
    const topic = JSON.parse(readFileSync(new URL(`../../content/sv/${step.topicId}.json`, import.meta.url), "utf8"));
    assert.equal(topic.id, step.topicId);
    assert.ok(topic.words.every((w: { level: string }) => w.level === "B2"), step.topicId);
    assert.equal(SWEDISH_TOPICS.find((t) => t.id === step.grammarId)?.level, "B2");
    assert.ok(SWEDISH_TEXTS.some((t) => t.id === step.textId), step.textId);
  }
});

test("a step is finished with 10 of 12 words, 80% in grammar and 2 of 3 answers about the text", () => {
  const [step] = PATH;
  const wordKeys = Array.from({ length: 12 }, (_, i) => `w${i}`);
  const progress = (learned: number, grammar: number, text: number) =>
    getStepProgress(step, {
      wordKeys,
      isLearned: (key) => wordKeys.indexOf(key) < learned,
      grammar: { [step.grammarId]: { correct: grammar, total: 6 } },
      texts: { [step.textId]: { correct: text, total: 3 } },
    });
  assert.equal(progress(10, 5, 2).done, true);
  assert.deepEqual([progress(9, 5, 2).words, progress(10, 4, 2).grammar, progress(10, 5, 1).text], [false, false, false]);
  const untouched = getStepProgress(step, { wordKeys, isLearned: () => false, grammar: {}, texts: {} });
  assert.equal(currentStep([progress(12, 6, 3), untouched]), 1);
  assert.equal(currentStep([progress(12, 6, 3)]), -1);
  assert.equal(pathPercent([progress(12, 6, 3), untouched]), 50);
  assert.equal(pathPercent([untouched]), 0);
});
