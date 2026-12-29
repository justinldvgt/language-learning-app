/**
 * Word of the day: the date picks the word, so it is new every day and the same all day.
 *
 * getWordOfDay(day) looks in this order:
 * 1. a holiday that moves every year (src/content/months/, `holidays`)
 * 2. the word for this day of the month (src/content/months/; in December the course's Christmas words)
 * 3. months without a list yet: a course word at the learner's level
 *
 * pickOfDay (for 3): jumping through the list in big steps mixes the topics, and no word repeats
 * until every word has had its turn.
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

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export function pickOfDay<T>(items: T[], day: DayKey): T | undefined {
  const count = items.length;
  if (count === 0) return undefined;
  // The step must share no divisor with the count, otherwise some words would never come.
  let step = Math.max(1, Math.floor(count * 0.382));
  while (gcd(step, count) !== 1) step += 1;
  return items[(dayNumber(day) * step) % count];
}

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
  /** Month number (1–12) if the word fits the month, null for a normal course word. */
  month: number | null;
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

/** `words`: all course words. `levelWords`: only those at the learner's level (for months without a list). */
export function getWordOfDay(day: DayKey, words: Word[], levelWords: Word[], course: Course = getCourse()): WordOfDay | undefined {
  const [year, month, date] = day.split("-").map(Number);
  const { months, holidays } = course === "en" ? ENGLISH_YEAR : GERMAN_YEAR;
  const holiday = holidays.find((h) => h.date(year) === day);
  if (holiday) {
    const { word, meaning, example, translation, icon } = holiday;
    return { word, meaning, example, translation, icon, isPhrase: isPhrase(word), month };
  }

  const icon = MONTH_ICONS[month - 1];
  const monthWord = months[month]?.[date - 1];
  if (monthWord) return { ...monthWord, icon, isPhrase: isPhrase(monthWord.word), month };

  const christmasWord = month === 12 ? words.find((w) => w.key === `christmas:${DECEMBER[date - 1]}`) : undefined;
  if (christmasWord) return { ...fromCourseWord(christmasWord, course), icon, month };

  const word = pickOfDay(levelWords.filter((w) => w.topicId !== "christmas" && w.type !== "number"), day);
  return word && { ...fromCourseWord(word, course), icon: "☀️", month: null };
}
