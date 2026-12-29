/**
 * Words of the day for each month. They are only shown on the start page and are not part of the course words.
 *
 * How to write one:
 * - The position in the list is the day: the 14th word of February is shown on February 14.
 *   So a month needs exactly as many words as it has days (February: 29).
 * - `word`: German nouns with their article. No word may come twice in a year (a test checks it).
 * - `example`: one short, easy sentence with the word in **bold**.
 * - Holidays that move every year go into `holidays` with a rule instead of a fixed day.
 */
export type DayWord = {
  /** The word or phrase in the language you learn. */
  word: string;
  /** Its meaning in the language you speak. */
  meaning: string;
  example: string;
  translation: string;
};

/** When a holiday is, e.g. (year) => nthWeekday(year, 1, 1, 3) for the third Monday in January. */
export type Holiday = DayWord & { icon: string; date: (year: number) => string };

export type YearOfWords = {
  /** By month number, 1 = January. December uses the Christmas words of the course (DECEMBER in core/wordOfDay.ts). */
  months: Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11, DayWord[]>;
  /** Shown instead of the month's word on that day. The first match wins. */
  holidays: Holiday[];
};

export const w = (word: string, meaning: string, example: string, translation: string): DayWord => ({ word, meaning, example, translation });
