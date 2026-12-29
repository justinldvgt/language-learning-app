/** Dates of holidays that move every year, as day keys ("2027-03-28"). Months count from 1, weekdays from 0 = Sunday. */
import { addDays, toDayKey, type DayKey } from "./dates.ts";

/** Easter Sunday (Gregorian calendar), plus or minus some days: -2 = Good Friday. */
export function easter(year: number, plusDays = 0): DayKey {
  // The "anonymous Gregorian algorithm": finds the Sunday after the first full moon of spring.
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7;
  const f = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114;
  return addDays(toDayKey(new Date(year, Math.floor(f / 31) - 1, (f % 31) + 1)), plusDays);
}

/** nthWeekday(2027, 1, 1, 3) = the third Monday in January 2027. */
export function nthWeekday(year: number, month: number, weekday: number, n: number): DayKey {
  const first = new Date(year, month - 1, 1).getDay();
  return toDayKey(new Date(year, month - 1, 1 + ((weekday - first + 7) % 7) + (n - 1) * 7));
}

/** lastWeekday(2027, 5, 1) = the last Monday in May; with `upTo` 24: the last Monday on or before May 24. */
export function lastWeekday(year: number, month: number, weekday: number, upTo = new Date(year, month, 0).getDate()): DayKey {
  const end = new Date(year, month - 1, upTo).getDay();
  return toDayKey(new Date(year, month - 1, upTo - ((end - weekday + 7) % 7)));
}
