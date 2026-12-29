// Tests that the Swedish course never touches the progress of the other courses. Run with: npm test
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { beforeEach, test } from "node:test";
import { pickNouns } from "../modules/articles-quiz/questions.ts";
import { getActivity, getDayPlan, recordAnswer } from "./activity.ts";
import { createBackup, deleteAllData, restoreBackup } from "./backup.ts";
import { ALL_COURSES, getCourse, getDirections, otherLanguage, setCourse } from "./course.ts";
import { getDailyPlan } from "./dailyPlan.ts";
import { addDays, toDayKey } from "./dates.ts";
import type { SwedishEntry, SwedishWord, TopicFile } from "./content/types.ts";
import { getGrammarNotes } from "./grammar.ts";
import { articleEnding } from "./grammarSwedish.ts";
import { pronunciationScore, scoreLabel } from "./listening.ts";
import { getLevelFilter, setLevelFilter } from "./settings.ts";
import { listKeys, readStored, writeJSON } from "./storage.ts";
import { getWordOfDay } from "./wordOfDay.ts";
import { getWordProgress } from "./wordProgress.ts";
import { badgeNames, dayXp, getReward, PLAN_XP } from "./xp.ts";
import { checkTyped, exampleOf, learnText, meaningText, pluralText } from "./words.ts";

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

test("Swedish answers leave German and English progress alone", () => {
  recordAnswer({ moduleId: "flashcards", correct: true, wordKey: "food:apfel" });
  setCourse("en");
  recordAnswer({ moduleId: "flashcards", correct: true, wordKey: "food:brot" });
  const german = readStored("words", null);
  const english = readStored("en:words", null);

  setCourse("sv");
  assert.equal(getCourse(), "sv");
  assert.deepEqual(getWordProgress(TODAY), {});
  recordAnswer({ moduleId: "flashcards", correct: false, wordKey: "sv-work:lon" });

  assert.deepEqual(readStored("words", null), german);
  assert.deepEqual(readStored("en:words", null), english);
  assert.deepEqual(Object.keys(readStored<object>("sv:words", {})), ["sv-work:lon"]);
  // Answers count for the shared goal and streak, but only for the Swedish plan.
  const day = getActivity()[TODAY];
  assert.equal(day.answers, 3);
  assert.deepEqual(day.modules, { flashcards: 1 });
  assert.deepEqual(day.en?.modules, { flashcards: 1 });
  assert.deepEqual(getDayPlan(day).modules, { flashcards: 1 });
});

test("each finished daily plan earns its own bonus XP", () => {
  const day = { answers: 0, correct: 0, ms: 0, sessions: 0, planDone: true, en: { planDone: true }, sv: { planDone: true } };
  assert.equal(dayXp(day), 3 * PLAN_XP);
});

test("listKeys, meanings and backups know the Swedish course", () => {
  writeJSON("words", { a: 1 });
  setCourse("sv");
  writeJSON("srs", { b: 1 });
  assert.deepEqual(listKeys().sort(), ["course", "srs"]);
  assert.equal(otherLanguage("sv"), "en");
  assert.ok(getLevelFilter().length > 0);

  const backup = createBackup();
  assert.ok("words" in backup.data && "sv:srs" in backup.data);
  deleteAllData();
  restoreBackup(backup);
  assert.deepEqual(createBackup().data, backup.data);
});

test("the Swedish course has its own levels", () => {
  setCourse("sv");
  assert.deepEqual(getLevelFilter(), ["B1", "B2"]);
  setLevelFilter(["B2"]);
  assert.deepEqual(getLevelFilter(), ["B2"]);
  setCourse("de");
  assert.deepEqual(getLevelFilter(), ["A1", "A2"]);
});

test("Swedish words are shown with en, ett or att, and mean the English word", () => {
  const word = (extra: Partial<SwedishWord>): SwedishWord => ({
    id: "lon", key: "sv-work:lon", topicId: "sv-work", swedish: "lön", article: "en", definite: "lönen", plural: "löner",
    english: "salary", type: "noun", level: "B1", example: { swedish: "Lönen är låg.", english: "The salary is low." }, ...extra,
  });
  const salary = word({});
  const apply = word({ swedish: "ansöka", article: null, definite: null, plural: null, english: "to apply", type: "verb" });
  assert.deepEqual([learnText(salary, "sv"), meaningText(salary, "sv"), pluralText(salary, "sv")], ["en lön", "salary", "Plural: löner"]);
  assert.equal(learnText(apply, "sv"), "att ansöka");
  assert.equal(exampleOf(salary, "sv").text, "Lönen är låg.");
  assert.equal(checkTyped("ett lön", salary, [salary, apply], "sv").verdict, "wrong-article");
  assert.equal(checkTyped("ansoka", apply, [salary, apply], "sv").verdict, "typo");
  assert.deepEqual(getGrammarNotes(salary), ["“The” goes at the end: en lön → lönen."]);
});

const swedishWords: SwedishWord[] = readdirSync(new URL("../content/sv/", import.meta.url)).flatMap((file) => {
  const topic = JSON.parse(readFileSync(new URL(`../content/sv/${file}`, import.meta.url), "utf8")) as TopicFile<SwedishEntry>;
  return topic.words.map((w) => ({ ...w, key: `${topic.id}:${w.id}`, topicId: topic.id }));
});

test("the ending rule for en words is right for every Swedish noun", () => {
  const nouns = swedishWords.filter((w) => w.type === "noun" && articleEnding(w));
  assert.ok(nouns.length > 5);
  for (const word of nouns) assert.equal(word.article, "en", word.swedish);
});

test("half of an en/ett round is ett, and small topics still fill the round", () => {
  const nouns = swedishWords.filter((w) => w.type === "noun");
  const round = pickNouns(nouns, {});
  assert.equal(round.length, 10);
  assert.equal(new Set(round.map((w) => w.key)).size, 10);
  assert.equal(round.filter((w) => w.article === "ett").length, 5);
  const [en, ett] = [nouns.filter((w) => w.article === "en"), nouns.filter((w) => w.article === "ett")];
  assert.equal(pickNouns([...en.slice(0, 9), ett[0]], {}).length, 10);
  assert.equal(pickNouns([en[0], ...ett.slice(0, 12)], {}).length, 10);
  assert.equal(pickNouns(en.slice(0, 3), {}).length, 3);
});

test("the Swedish word of the day is new every day until all words were shown", () => {
  const shown = Array.from({ length: swedishWords.length }, (_, i) => getWordOfDay(addDays("2026-12-29", i), swedishWords, "sv")!.word);
  assert.equal(new Set(shown).size, new Set(swedishWords.map((w) => learnText(w, "sv"))).size);
});

test("quizzes, speaking and badges use Swedish", () => {
  assert.deepEqual(getDirections("sv"), ["sv-en", "en-sv"]);
  assert.deepEqual(getDirections("en"), ["en-de", "de-en"]);
  assert.equal(pronunciationScore(["lön"], "en lön"), 100);
  assert.equal(scoreLabel(95, "sv").text, "Utmärkt!");
  assert.deepEqual(badgeNames(getReward(2)!, "sv"), ["en kringla", "pretzel"]);
});

test("a backup restores all three courses", () => {
  for (const course of ALL_COURSES) {
    setCourse(course);
    recordAnswer({ moduleId: "flashcards", correct: true, wordKey: `${course}:x` });
  }
  const backup = createBackup();
  deleteAllData();
  restoreBackup(backup);
  for (const course of ALL_COURSES) {
    setCourse(course);
    assert.deepEqual(Object.keys(getWordProgress(TODAY)), [`${course}:x`]);
  }
});

test("the Swedish plan has four exercises with Swedish content, in all four combinations", () => {
  const plans = Array.from({ length: 4 }, (_, i) => getDailyPlan(addDays("2026-12-29", i), "sv").map((task) => task.moduleId));
  for (const file of new Set(plans.flat())) {
    const code = readFileSync(new URL(`../modules/${file}/index.ts`, import.meta.url), "utf8");
    assert.match(code, /courses: \[.*"sv".*\]/, file);
  }
  for (const plan of plans) assert.equal(new Set(plan).size, 4);
  assert.equal(new Set(plans.map(String)).size, 4);
});
