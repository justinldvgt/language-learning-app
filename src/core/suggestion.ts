/** Suggests one item (grammar topic, chat, …) per day, for the daily plan. */
import type { Level } from "./content/types.ts";
import type { DayKey } from "./dates.ts";
import { readJSON, writeJSON } from "./storage.ts";

/** How often each item was finished, and when last. */
export type DoneLog = Record<string, { count: number; lastDay: DayKey }>;

export function getDone(storageKey: string): DoneLog {
  return readJSON<DoneLog>(storageKey, {});
}

export function markDone(storageKey: string, id: string, today: DayKey): void {
  const log = getDone(storageKey);
  writeJSON(storageKey, { ...log, [id]: { count: (log[id]?.count ?? 0) + 1, lastDay: today } });
}

type Options = {
  today: DayKey;
  /** The levels the learner practises; other levels come last. */
  levels: Level[];
  /** Items that don't need more practice; they come after the others. */
  isPassed?: (id: string) => boolean;
};

/**
 * Today's item. Pure, and the same all day:
 * - An item finished today stays today's item.
 * - Otherwise: the learner's level first, then not passed, then never done or done longest ago, then list order.
 * - The item done last is skipped, so two days in a row are never the same.
 */
export function pickForToday<T extends { id: string; level: Level }>(items: T[], done: DoneLog, options: Options): T | undefined {
  const { today, levels, isPassed = () => false } = options;
  const lastDay = (item: T) => done[item.id]?.lastDay ?? "";
  const doneToday = items.find((item) => lastDay(item) === today);
  if (doneToday) return doneToday;

  const newest = items.map(lastDay).reduce((a, b) => (a > b ? a : b), "");
  const fresh = items.filter((item) => newest === "" || lastDay(item) !== newest);
  const rank = (item: T) => (levels.includes(item.level) ? 0 : 2) + (isPassed(item.id) ? 1 : 0);
  return [...(fresh.length > 0 ? fresh : items)].sort(
    (a, b) => rank(a) - rank(b) || (lastDay(a) < lastDay(b) ? -1 : lastDay(a) > lastDay(b) ? 1 : 0),
  )[0];
}
