/** Small rules about levels. Pure, so they can be tested. */
import type { Level } from "./content/types.ts";
import type { Course } from "./course.ts";

/** The level whose words come back now and then for learners who only practise higher ones, or null. */
export function refreshLevel(levels: Level[], course: Course): Level | null {
  return course === "en" && levels.every((level) => level === "B1" || level === "B2") ? "A2" : null;
}

/** Only the items at these levels ("B1+" counts as B1). If there are none, all of them: better than an empty page. */
export function atLevels<T extends { level: string }>(items: T[], levels: Level[]): T[] {
  const found = items.filter((item) => levels.some((level) => item.level.startsWith(level)));
  return found.length > 0 ? found : items;
}
