import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ENGLISH_YEAR } from "../content/months/english.ts";
import { GERMAN_YEAR } from "../content/months/german.ts";
import type { TopicFile, Word } from "./content/types.ts";
import { addDays } from "./dates.ts";
import { easter, lastWeekday, nthWeekday } from "./holidays.ts";
import { DECEMBER, getWordOfDay } from "./wordOfDay.ts";

const load = (id: string): Word[] => {
  const topic = JSON.parse(readFileSync(new URL(`../content/${id}.json`, import.meta.url), "utf8")) as TopicFile;
  return topic.words.map((w) => ({ ...w, key: `${id}:${w.id}`, topicId: id }));
};
const words = load("christmas");
const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const COURSES = [
  { course: "de", year: GERMAN_YEAR },
  { course: "en", year: ENGLISH_YEAR },
] as const;
const onDay = (day: string, course: "de" | "en" = "de") => getWordOfDay(day, words, course)!;

test("holidays that move are on the right day", () => {
  assert.deepEqual([2024, 2025, 2026, 2027, 2028, 2038].map((y) => easter(y)), ["2024-03-31", "2025-04-20", "2026-04-05", "2027-03-28", "2028-04-16", "2038-04-25"]);
  assert.equal(easter(2027, -48), "2027-02-08"); // Rosenmontag
  assert.equal(nthWeekday(2027, 1, 1, 3), "2027-01-18"); // Martin Luther King Jr. Day
  assert.equal(nthWeekday(2027, 3, 0, 2), "2027-03-14"); // U.S. daylight saving time
  assert.equal(nthWeekday(2026, 2, 0, 1), "2026-02-01"); // the month starts on that weekday
  assert.equal(easter(2027, 39), "2027-05-06"); // Ascension Day
  assert.equal(nthWeekday(2027, 5, 0, 2), "2027-05-09"); // Mother's Day
  assert.deepEqual([2026, 2027].map((y) => lastWeekday(y, 5, 1)), ["2026-05-25", "2027-05-31"]); // Memorial Day
  assert.deepEqual([2026, 2027].map((y) => lastWeekday(y, 5, 1, 24)), ["2026-05-18", "2027-05-24"]); // Victoria Day
  assert.deepEqual([2026, 2027, 2028].map((y) => lastWeekday(y, 3, 0)), ["2026-03-29", "2027-03-28", "2028-03-26"]);
});

test("each month has one word per day, and no word comes twice in a year", () => {
  assert.equal(new Set(DECEMBER).size, 31);
  for (const { course, year } of COURSES) {
    const december = DECEMBER.map((_, i) => onDay(`2027-12-${String(i + 1).padStart(2, "0")}`, course));
    assert.ok(december.every((w) => w.month === 12));
    const all = [...december, ...year.holidays];
    for (const [month, list] of Object.entries(year.months)) {
      assert.equal(list!.length, DAYS[Number(month) - 1], `${course} month ${month}`);
      all.push(...list!.map((w) => ({ ...w, icon: "", isPhrase: false, month: Number(month) })));
    }
    const names = all.map((w) => w.word.toLowerCase().replace(/^(der|die|das|to) /, ""));
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], course);
  }
});

test("every word is complete: one bold word in a short example", () => {
  for (const { course, year } of COURSES) {
    for (const w of [...year.holidays, ...Object.values(year.months).flatMap((list) => list!)]) {
      assert.equal(w.example.split("**").length, 3, w.word);
      assert.ok(w.example.split(" ").length <= 13, `too long: ${w.example}`);
      assert.ok(/[.!?]$/.test(w.example) && /[.!?]$/.test(w.translation), w.word);
      assert.ok(!w.translation.includes("*") && w.meaning !== "", w.word);
      // German nouns have an article; words without one are verbs, adjectives or phrases.
      if (course === "de" && /^\p{Lu}/u.test(w.word)) assert.ok(/!$| /.test(w.word), w.word);
    }
  }
});

test("fixed days, holidays and December", () => {
  assert.equal(onDay("2027-01-01").word, "das Neujahr");
  assert.equal(onDay("2027-01-01", "en").word, "New Year's Day");
  assert.equal(onDay("2027-02-14").word, "der Valentinstag");
  assert.equal(onDay("2028-02-29").word, "der Schalttag");
  assert.equal(onDay("2027-02-08").word, "der Rosenmontag");
  assert.equal(onDay("2027-03-28").word, "Frohe Ostern!"); // Easter wins over the clock change
  assert.equal(onDay("2027-02-02", "en").word, "Groundhog Day");
  assert.equal(onDay("2027-01-18", "en").word, "Martin Luther King Jr. Day");
  assert.equal(onDay("2027-03-17", "en").word, "St. Patrick's Day");
  assert.equal(onDay("2027-05-01").word, "der Tag der Arbeit");
  assert.equal(onDay("2027-05-16").word, "Frohe Pfingsten!");
  assert.equal(onDay("2027-06-24").word, "der Johannistag");
  assert.equal(onDay("2027-04-15", "en").word, "Tax Day");
  assert.equal(onDay("2027-06-19", "en").word, "Juneteenth");
  assert.equal(onDay("2027-06-20", "en").word, "Father's Day");
  assert.equal(onDay("2026-12-06").word, "der Nikolaus");
  assert.equal(onDay("2026-12-24", "en").word, "Christmas Eve");
  assert.equal(onDay("2026-12-31").word, "das Silvester");
  assert.equal(onDay("2027-07-04", "en").word, "Independence Day");
  assert.equal(onDay("2027-09-06", "en").word, "Labor Day");
  assert.equal(onDay("2027-09-12", "en").word, "Grandparents Day");
  assert.equal(onDay("2026-09-19").word, "O'zapft is!");
  assert.equal(onDay("2027-09-18").word, "O'zapft is!");
  assert.equal(onDay("2027-10-03").word, "der Tag der Deutschen Einheit");
  assert.equal(onDay("2027-10-31").word, "die Winterzeit"); // last Sunday in October
  assert.equal(onDay("2026-10-31").word, "der Reformationstag");
  assert.equal(onDay("2027-11-11").word, "der Martinstag");
  assert.equal(onDay("2027-11-17").word, "der Buß- und Bettag");
  assert.deepEqual(["2026-11-29", "2027-11-28", "2028-12-03"].map((d) => onDay(d).word), Array(3).fill("der erste Advent"));
  assert.equal(onDay("2027-10-11", "en").word, "Canadian Thanksgiving");
  assert.equal(onDay("2027-10-31", "en").word, "Halloween");
  assert.equal(onDay("2028-11-07", "en").word, "Election Day");
  assert.deepEqual([onDay("2027-11-25", "en").word, onDay("2027-11-26", "en").word], ["Happy Thanksgiving!", "Black Friday"]);
});

test("every day of two years has a word, never the same two days in a row", () => {
  for (const { course } of COURSES) {
    let before = "";
    for (let i = 0; i < 731; i++) {
      const word = onDay(addDays("2027-01-01", i), course);
      assert.ok(word.word && word.meaning && word.example && word.translation, `${course} +${i}`);
      assert.notEqual(word.word, before);
      before = word.word;
    }
  }
});
