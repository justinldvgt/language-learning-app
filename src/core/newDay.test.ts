// Checks that a new day really brings something new. Run with: npm test
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { applyAnswer } from "./activity.ts";
import type { TopicFile, Word } from "./content/types.ts";
import { getDailyPlan, isPlanDone } from "./dailyPlan.ts";
import { addDays } from "./dates.ts";
import { pickQuizWords, type QuizStats } from "./quizStats.ts";

test("the plan is never the same two days in a row", () => {
  for (let i = 0; i < 366; i++) {
    const day = addDays("2026-12-22", i);
    assert.notDeepEqual(getDailyPlan(day), getDailyPlan(addDays(day, 1)), day);
  }
});

test("a finished plan starts at zero after midnight", () => {
  const evening = new Date(2026, 11, 22, 23, 59).getTime();
  const modules = Object.fromEntries(getDailyPlan("2026-12-22").map((t) => [t.moduleId, t.target]));
  const before = { "2026-12-22": { answers: 27, correct: 27, ms: 0, sessions: 1, modules, planDone: true } };
  const { log } = applyAnswer(before, {}, null, { moduleId: "grammar", correct: true }, evening + 2 * 60_000);
  assert.deepEqual(log["2026-12-23"].modules, { grammar: 1 });
  assert.equal(log["2026-12-23"].planDone, undefined);
  assert.equal(isPlanDone("2026-12-23", log["2026-12-23"].modules!), false);
  assert.equal(log["2026-12-22"].planDone, true);
});

test("words from the day before only come back after a mistake", () => {
  const folder = new URL("../content/", import.meta.url);
  const words = readdirSync(folder)
    .filter((file) => file.endsWith(".json"))
    .flatMap((file) => {
      const topic: TopicFile = JSON.parse(readFileSync(new URL(file, folder), "utf8"));
      return topic.words.map((w): Word => ({ ...w, key: `${topic.id}:${w.id}`, topicId: topic.id }));
    });
  const fit = { isLearned: () => false, a2Share: 0.1 };
  const stats: QuizStats = {};
  let correctYesterday: string[] = [];
  for (let day = 0; day < 14; day++) {
    const round = pickQuizWords(words, stats, 10, fit);
    assert.ok(round.every((w) => !correctYesterday.includes(w.key)));
    correctYesterday = [];
    round.forEach((w, i) => {
      const correct = i % 3 !== 0;
      const old = stats[w.key] ?? { correct: 0, wrong: 0, streak: 0 };
      stats[w.key] = correct ? { ...old, streak: old.streak + 1 } : { ...old, wrong: old.wrong + 1, streak: 0 };
      if (correct) correctYesterday.push(w.key);
    });
  }
});
