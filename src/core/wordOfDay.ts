/**
 * Word of the day: the date picks the word, so it is new every day and the same all day.
 *
 * getWordOfDay(day, words) looks in this order:
 * 1. a holiday that moves every year (src/content/months/, `holidays`)
 * 2. the word for this day of the month (src/content/months/)
 * 3. in December: a Christmas word of the course
 * The Swedish course has no words for the months yet: there the date picks one of its course words.
 */
import { ENGLISH_YEAR } from "../content/months/english.ts";
import { GERMAN_YEAR } from "../content/months/german.ts";
import type { DayWord } from "../content/months/types.ts";
import type { Word } from "./content/types.ts";
import { getCourse, type Course } from "./course.ts";
import { dayNumber } from "./dailyPlan.ts";
import type { DayKey } from "./dates.ts";
import { markWord } from "./emphasis.ts";
import { exampleOf, learnText, meaningText } from "./words.ts";

/** Ids in christmas.json, from December 1 to 31. */
export const DECEMBER = [
  "adventskalender", "plaetzchen", "backen", "adventskranz", "kerze", "nikolaus", "schnee",
  "weihnachtsmarkt", "gluehwein", "lebkuchen", "wunschzettel", "stern", "lichterkette", "schmuecken",
  "verschneit", "weihnachtskugel", "engel", "geschenkpapier", "einpacken", "weihnachtslied", "rentier",
  "krippe", "weihnachtsbaum", "heiligabend", "frohe-weihnachten", "gans", "familienfest", "schneemann",
  "guten-rutsch", "feuerwerk", "silvester",
];

/** ❄️ January … 🎄 December */
const MONTH_ICONS = ["❄️", "🧣", "🌷", "🌦️", "🌼", "☀️", "🏖️", "🌻", "🍎", "🎃", "🍂", "🎄"];

export type WordOfDay = DayWord & {
  icon: string;
  /** A whole phrase ("Gute Besserung!") instead of a word. */
  isPhrase: boolean;
  /** 1–12 */
  month: number;
};

const isPhrase = (text: string) => text.endsWith("!");

function fromCourseWord(word: Word, course: Course): DayWord & { isPhrase: boolean } {
  const example = exampleOf(word, course);
  return {
    word: learnText(word, course),
    meaning: meaningText(word, course),
    example: markWord(example.text, example.highlight),
    translation: example.translation,
    isPhrase: word.type === "phrase",
  };
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** A different word every day until all were shown. Big steps, so the topic changes from day to day. */
function pickByDay(day: DayKey, words: Word[]): Word | undefined {
  let step = 61;
  while (gcd(step, words.length) > 1) step++;
  return words[(dayNumber(day) * step) % words.length];
}

/** `words`: all course words, for the Christmas words in December and the Swedish course. */
export function getWordOfDay(day: DayKey, words: Word[], course: Course = getCourse()): WordOfDay | undefined {
  const [year, month, date] = day.split("-").map(Number);
  if (course === "sv") {
    const word = pickByDay(day, words);
    return word && { ...fromCourseWord(word, course), icon: MONTH_ICONS[month - 1], month };
  }
  const { months, holidays } = course === "en" ? ENGLISH_YEAR : GERMAN_YEAR;
  const holiday = holidays.find((h) => h.date(year) === day);
  if (holiday) {
    const { word, meaning, example, translation, icon } = holiday;
    return { word, meaning, example, translation, icon, isPhrase: isPhrase(word), month };
  }

  const icon = MONTH_ICONS[month - 1];
  if (month === 12) {
    const word = words.find((w) => w.key === `christmas:${DECEMBER[date - 1]}`);
    return word && { ...fromCourseWord(word, course), icon, month };
  }
  const word = months[month as keyof typeof months][date - 1];
  return { ...word, icon, isPhrase: isPhrase(word.word), month };
}
