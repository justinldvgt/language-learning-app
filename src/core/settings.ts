/**
 * App-wide settings chosen on the Settings screen (besides the daily goal in goal.ts):
 * - which levels to practise (German: A1 and A2, English: A1 to B2, Swedish: B1 and B2)
 * - light, dark or system colour theme
 */
import type { Level } from "./content/types.ts";
import { getCourse, type Course } from "./course.ts";
import { readJSON, writeJSON } from "./storage.ts";

const COURSE_LEVELS: Record<Course, Level[]> = { de: ["A1", "A2"], en: ["A1", "A2", "B1", "B2"], sv: ["B1", "B2"] };
const LEVELS_KEY = "settings:levels";

/** All levels of a course, easier one first. */
export function getCourseLevels(course: Course = getCourse()): Level[] {
  return COURSE_LEVELS[course];
}

/** The levels before the learner chooses. English starts with the basics; B1 and B2 are switched on in Settings or by the level test. */
const startLevels = (): Level[] => getCourseLevels().slice(0, 2);

/** "A1–B2": all levels of the course in short. */
export function getLevelRange(): string {
  const levels = getCourseLevels();
  return `${levels[0]}–${levels.at(-1)}`;
}

/** The levels the learner wants to practise. Never empty. */
export function getLevelFilter(): Level[] {
  const all = getCourseLevels();
  const stored = readJSON<unknown>(LEVELS_KEY, null);
  const levels = Array.isArray(stored) ? all.filter((level) => stored.includes(level)) : [];
  return levels.length > 0 ? levels : startLevels();
}

export function setLevelFilter(levels: Level[]): void {
  writeJSON(LEVELS_KEY, levels.length > 0 ? levels : startLevels());
}

export type Theme = "system" | "light" | "dark";
const THEME_KEY = "settings:theme";

export function getTheme(): Theme {
  const theme = readJSON<unknown>(THEME_KEY, "system");
  return theme === "light" || theme === "dark" ? theme : "system";
}

/** Saves the theme and applies it right away. */
export function setTheme(theme: Theme): void {
  writeJSON(THEME_KEY, theme);
  applyTheme();
}

/**
 * Adds or removes the `dark` class on <html>, which switches all `dark:` styles.
 * "system" follows the device setting (and changes with it).
 * index.html runs a tiny copy of this before the app loads, to avoid a white flash.
 */
export function applyTheme(): void {
  const theme = getTheme();
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = theme === "dark" || (theme === "system" && prefersDark);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

/** Call once at start-up: applies the theme and follows device changes. */
export function initTheme(): void {
  applyTheme();
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
}
