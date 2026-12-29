import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { SWEDISH_TOPICS } from "../../modules/grammar/topicsSwedish.ts";
import { SWEDISH_TEXTS } from "../../modules/reading/textsSwedish.ts";
import { SWEDISH_SCENARIOS } from "../../modules/tutor/scenariosSwedish.ts";
import { B2_PATH, BUSINESS_PATH, currentStep, getStepProgress, PATHS, pathPercent } from "./steps.ts";

test("every step has its own words, grammar topic and text, and they exist", () => {
  assert.deepEqual(PATHS.map((path) => path.steps.length), [6, 4]);
  for (const { steps } of PATHS) {
    for (const key of ["topicId", "grammarId", "textId"] as const) assert.equal(new Set(steps.map((s) => s[key])).size, steps.length);
    for (const step of steps) {
      const topic = JSON.parse(readFileSync(new URL(`../../content/sv/${step.topicId}.json`, import.meta.url), "utf8"));
      assert.equal(topic.id, step.topicId);
      assert.ok(SWEDISH_TOPICS.some((t) => t.id === step.grammarId), step.grammarId);
      assert.ok(SWEDISH_TEXTS.some((t) => t.id === step.textId), step.textId);
    }
  }
  const chats = BUSINESS_PATH.steps.map((step) => step.chatId);
  assert.equal(new Set(chats).size, 4);
  for (const id of chats) assert.ok(SWEDISH_SCENARIOS.some((scene) => scene.id === id), id);
  assert.ok(B2_PATH.steps.every((step) => SWEDISH_TOPICS.find((t) => t.id === step.grammarId)?.level === "B2"));
});

test("a step is finished with 80% of the words (10 of 12), 80% in grammar and 2 of 3 answers about the text", () => {
  const [step] = B2_PATH.steps;
  const wordKeys = Array.from({ length: 12 }, (_, i) => `w${i}`);
  const progress = (learned: number, grammar: number, text: number) =>
    getStepProgress(step, {
      wordKeys,
      isLearned: (key) => wordKeys.indexOf(key) < learned,
      grammar: { [step.grammarId]: { correct: grammar, total: 6 } },
      texts: { [step.textId]: { correct: text, total: 3 } },
      chats: {},
    });
  assert.equal(progress(10, 5, 2).done, true);
  assert.deepEqual([progress(9, 5, 2).words, progress(10, 4, 2).grammar, progress(10, 5, 1).text], [false, false, false]);
  const untouched = getStepProgress(step, { wordKeys, isLearned: () => false, grammar: {}, texts: {}, chats: {} });
  assert.equal(currentStep([progress(12, 6, 3), untouched]), 1);
  assert.equal(currentStep([progress(12, 6, 3)]), -1);
  assert.equal(pathPercent([progress(12, 6, 3), untouched]), 50);
  assert.equal(pathPercent([untouched]), 0);
});

test("a Business Swedish step also needs its conversation, which counts as a fourth part", () => {
  const [step] = BUSINESS_PATH.steps;
  const progress = (chats: Record<string, { count: number; lastDay: string }>) =>
    getStepProgress(step, { wordKeys: ["w"], isLearned: () => true, grammar: { [step.grammarId]: { correct: 6, total: 6 } }, texts: { [step.textId]: { correct: 3, total: 3 } }, chats });
  const open = progress({});
  assert.deepEqual([open.chat, open.done, pathPercent([open])], [false, false, 75]);
  const finished = progress({ [step.chatId!]: { count: 1, lastDay: "2026-12-29" } });
  assert.deepEqual([finished.chat, finished.done, pathPercent([finished])], [true, true, 100]);
});
