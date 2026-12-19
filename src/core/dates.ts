/**
 * Date helpers based on calendar days in the learner's own time zone.
 * A "day key" is a string like "2026-12-19". Day keys sort correctly as text,
 * so `a <= b` works for comparing them.
 */

export type DayKey = string;

/** Today's (or the given date's) day key in local time. */
export function toDayKey(date: Date = new Date()): DayKey {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Turns a day key back into a Date at local midnight. */
function fromDayKey(dayKey: DayKey): Date {
  const [year, month, day] = dayKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** The day key `days` days after (or before, if negative) the given one. */
export function addDays(dayKey: DayKey, days: number): DayKey {
  const date = fromDayKey(dayKey);
  date.setDate(date.getDate() + days);
  return toDayKey(date);
}

/** Number of days from `from` to `to` (positive if `to` is later). */
export function daysBetween(from: DayKey, to: DayKey): number {
  const [y1, m1, d1] = from.split("-").map(Number);
  const [y2, m2, d2] = to.split("-").map(Number);
  // UTC avoids off-by-one errors around daylight saving time changes.
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}
