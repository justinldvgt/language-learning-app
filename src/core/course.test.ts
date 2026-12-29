// Tests for the two courses: separate progress, old data and packing for the account. Run with: npm test
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { beforeEach, test } from "node:test";
import { getActivity, getDayPlan, getMistakes, recordAnswer } from "./activity.ts";
import { createBackup, deleteAllData, restoreBackup, type Backup } from "./backup.ts";
import { pack, unpack } from "./cloud/pack.ts";
import type { SwedishEntry, TopicFile, Word } from "./content/types.ts";
import { ALL_COURSES, getCourse, needsCourseChoice, setCourse } from "./course.ts";
import { getDailyPlan } from "./dailyPlan.ts";
import { addDays, toDayKey } from "./dates.ts";
import { getHistory } from "./history.ts";
import { getLevelFilter, setLevelFilter } from "./settings.ts";
import { listKeys, readJSON, writeJSON } from "./storage.ts";
import { getWordProgress } from "./wordProgress.ts";
import { totalXp } from "./xp.ts";

/** A small copy of the browser's localStorage. */
class FakeStorage {
  [key: string]: unknown;
  getItem(key: string) {
    return Object.hasOwn(this, key) ? (this[key] as string) : null;
  }
  setItem(key: string, value: string) {
    this[key] = value;
  }
  removeItem(key: string) {
    delete this[key];
  }
}

beforeEach(() => {
  Object.defineProperty(globalThis, "localStorage", { value: new FakeStorage(), configurable: true, writable: true });
});

const TODAY = toDayKey();

/** Progress as it was stored before there were two courses. */
const OLD_DATA = {
  activity: { "2026-12-19": { answers: 20, correct: 16, ms: 300000, sessions: 2, modules: { "multiple-choice": 10, grammar: 6 }, planDone: true } },
  "activity:last": { at: 1, moduleId: "grammar" },
  words: { "food:apfel": { correct: 3, wrong: 1, goodDays: 2, lastGoodDay: "2026-12-19" } },
  mistakes: { "food:brot": { count: 2, lastDay: "2026-12-19" } },
  srs: { "food:apfel": { box: 3, due: "2026-12-22", lastReviewed: "2026-12-19", reviews: 3, lapses: 0 } },
  "multiple-choice:stats": { "food:apfel": { correct: 3, wrong: 1, streak: 2 } },
  "settings:levels": ["A2"],
  "settings:theme": "dark",
  "placement:result": { day: "2026-12-19", levels: ["A2"], a1: 6, a2: 5 },
  "grammar:best": { articles: { correct: 5, total: 6 } },
};
const load = (data: Record<string, unknown>) => {
  for (const [key, value] of Object.entries(data)) localStorage.setItem(`lla:${key}`, JSON.stringify(value));
};

test("old progress stays untouched and belongs to the German course", () => {
  load(OLD_DATA);
  assert.equal(getCourse(), "de");
  assert.equal(needsCourseChoice(), false);
  assert.deepEqual(createBackup().data, OLD_DATA);

  setCourse("en");
  assert.deepEqual(getWordProgress(TODAY), {});
  assert.deepEqual(getMistakes(), {});
  assert.deepEqual(getLevelFilter(), ["A1", "A2"]);
  assert.equal(readJSON("grammar:best", null), null);
  // Shared: XP and theme.
  assert.equal(totalXp(getActivity()), 16 * 5 + 50);
  assert.equal(readJSON("settings:theme", ""), "dark");

  setCourse("de");
  for (const [key, value] of Object.entries(OLD_DATA)) assert.deepEqual(readJSON(key, null), value, key);
});

test("answers in the English course only change the English progress, but count for the shared totals", () => {
  load(OLD_DATA);
  setCourse("en");
  setLevelFilter(["A1"]);
  recordAnswer({ moduleId: "multiple-choice", correct: false, wordKey: "food:apfel", detail: { question: "der Apfel", given: "bread" } });
  recordAnswer({ moduleId: "multiple-choice", correct: true, wordKey: "food:brot" });
  assert.deepEqual(Object.keys(getMistakes()), ["food:apfel"]);
  assert.equal(getHistory().length, 1);
  assert.equal(getActivity()[TODAY].answers, 2);
  assert.deepEqual(getDayPlan(getActivity()[TODAY]).modules, { "multiple-choice": 2 });

  setCourse("de");
  assert.deepEqual(getWordProgress(TODAY), OLD_DATA.words);
  assert.deepEqual(getMistakes(), OLD_DATA.mistakes);
  assert.deepEqual(getHistory(), []);
  assert.deepEqual(getLevelFilter(), ["A2"]);
  assert.equal(getActivity()[TODAY].answers, 2);
  assert.deepEqual(getDayPlan(getActivity()[TODAY]), getActivity()[TODAY]);
  assert.equal(getActivity()[TODAY].modules, undefined);
});

test("each course has its own daily plan and plan XP", () => {
  for (const course of ALL_COURSES) {
    setCourse(course);
    for (const { moduleId, target } of getDailyPlan(TODAY)) {
      for (let i = 0; i < target; i++) recordAnswer({ moduleId, correct: false });
    }
    assert.equal(getDayPlan(getActivity()[TODAY]).planDone, true, course);
  }
  assert.equal(totalXp(getActivity()), 150);
  for (let i = 0; i < 30; i++) {
    const day = addDays(TODAY, i);
    for (const course of ["en", "sv"] as const) assert.notDeepEqual(getDailyPlan(day, course), getDailyPlan(addDays(day, 1), course));
  }
});

test("a backup holds both courses, wherever it is made or restored", () => {
  load(OLD_DATA);
  setCourse("en");
  recordAnswer({ moduleId: "flashcards", correct: true, wordKey: "food:apfel" });
  const backup = createBackup();
  assert.ok("words" in backup.data && "en:words" in backup.data);

  deleteAllData();
  assert.equal(Object.keys(localStorage).length, 0);
  assert.equal(needsCourseChoice(), true);
  restoreBackup(backup);
  assert.deepEqual(createBackup().data, backup.data);

  // An old backup, restored while in the English course: back to the German course with all progress.
  restoreBackup({ app: "language-learning-app", version: 1, exportedAt: "2026-12-19T10:00:00Z", data: OLD_DATA } as Backup);
  assert.equal(getCourse(), "de");
  assert.deepEqual(createBackup().data, OLD_DATA);
});

test("listKeys gives the keys of the current course", () => {
  writeJSON("words", { a: 1 });
  setCourse("en");
  writeJSON("srs", { b: 1 });
  assert.deepEqual(listKeys().sort(), ["course", "srs"]);
});

test("all courses completely practised fit into the account (1 MB), and unpacking gives the same data", () => {
  const folder = new URL("../content/", import.meta.url);
  const wordsIn = (folder: URL) => readdirSync(folder)
    .filter((file) => file.endsWith(".json"))
    .flatMap((file) => {
      const topic: TopicFile = JSON.parse(readFileSync(new URL(file, folder), "utf8"));
      return topic.words.map((w) => ({ ...w, key: `${topic.id}:${w.id}` }) as Word);
    });
  const words = wordsIn(folder);
  const englishKeys = [...words, ...wordsIn(new URL("en/", folder))].map((w) => w.key);
  const swedishFolder = new URL("sv/", folder);
  const swedishKeys = readdirSync(swedishFolder).flatMap((file) => {
    const topic: TopicFile<SwedishEntry> = JSON.parse(readFileSync(new URL(file, swedishFolder), "utf8"));
    return topic.words.map((w) => `${topic.id}:${w.id}`);
  });
  const course = (prefix: string, keys = words.map((w) => w.key)) => {
    const perWord = (value: unknown) => Object.fromEntries(keys.map((key) => [key, value]));
    return {
    [`${prefix}words`]: perWord({ correct: 123, wrong: 45, goodDays: 12, lastGoodDay: "2026-12-22" }),
    [`${prefix}srs`]: perWord({ box: 5, due: "2027-01-05", lastReviewed: "2026-12-22", reviews: 123, lapses: 45 }),
    [`${prefix}mistakes`]: perWord({ count: 45, lastDay: "2026-12-22" }),
    [`${prefix}multiple-choice:stats`]: perWord({ correct: 123, wrong: 45, streak: 12 }),
    [`${prefix}type-the-answer:stats`]: perWord({ correct: 123, wrong: 45, streak: 12 }),
    [`${prefix}articles-quiz:stats`]: perWord({ correct: 123, wrong: 45, streak: 12 }),
    [`${prefix}history`]: Array.from({ length: 30 }, (_, start) => ({
      moduleId: "type-the-answer", start, end: start,
      answers: Array.from({ length: 13 }, () => ({ question: "x".repeat(60), given: "ü".repeat(60), answer: "y".repeat(60), correct: false })),
    })),
    };
  };
  const day = { answers: 100, correct: 90, ms: 1234567, sessions: 9, planDone: true };
  const activity = Object.fromEntries(Array.from({ length: 730 }, (_, i) => [addDays("2026-12-22", i), i % 2 ? day : { ...day, en: { planDone: true }, sv: { planDone: true } }]));
  const data = { activity, ...course(""), ...course("en:", englishKeys), ...course("sv:", swedishKeys) };

  const packed = pack(data);
  const bytes = new Blob([JSON.stringify(packed)]).size;
  assert.ok(bytes < 850_000, `${bytes} bytes`);
  assert.deepEqual(unpack(packed), data);
  // Days are packed next to null, and progress saved before days were packed can still be read.
  const some = { words: { a: { n: 1, day: "2026-12-22" }, b: { n: 2, day: null } }, srs: { b: { day: "2026-12-23", text: "x" } } };
  assert.deepEqual(unpack(pack(some, 0, 0)), some);
  const older = JSON.stringify({ keys: ["a"], tables: { words: { fields: ["n", "day"], rows: [[0, 1, "2026-12-22"]] } }, rest: { goal: 20 } });
  assert.deepEqual(unpack({ "packed-v2": older }), { goal: 20, words: { a: { n: 1, day: "2026-12-22" } } });
  // Up to about 700 KB, the format that older app versions can read is still used.
  const twoCourses = { activity, ...course("en:"), ...course("sv:", swedishKeys) };
  assert.deepEqual(Object.keys(pack(twoCourses)), ["packed-v1"]);
  assert.deepEqual(unpack(pack(twoCourses)), twoCourses);
  // Small progress isn't packed, and unpacked data is left alone.
  assert.equal(pack(OLD_DATA), OLD_DATA);
  assert.equal(unpack(OLD_DATA), OLD_DATA);
});
