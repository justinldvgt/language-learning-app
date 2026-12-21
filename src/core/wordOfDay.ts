/**
 * Word of the day: the date picks the word, so it is new every day and the same all day.
 * Jumping through the list in big steps mixes the topics, and no word repeats
 * until every word has had its turn.
 */
import { dayNumber } from "./dailyPlan.ts";
import type { DayKey } from "./dates.ts";

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export function pickOfDay<T>(items: T[], day: DayKey): T | undefined {
  const count = items.length;
  if (count === 0) return undefined;
  // The step must share no divisor with the count, otherwise some words would never come.
  let step = Math.max(1, Math.floor(count * 0.382));
  while (gcd(step, count) !== 1) step += 1;
  return items[(dayNumber(day) * step) % count];
}
