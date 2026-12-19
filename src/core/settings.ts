/**
 * App-wide settings chosen on the Settings screen (besides the daily goal in goal.ts):
 * - which levels to practise (A1, A2 or both)
 * - light, dark or system colour theme
 */
import type { Level } from "./content/types.ts";
import { readJSON, writeJSON } from "./storage.ts";

export const ALL_LEVELS: Level[] = ["A1", "A2"];
const LEVELS_KEY = "settings:levels";

/** The levels the learner wants to practise. Never empty. */
export function getLevelFilter(): Level[] {
  const stored = readJSON<unknown>(LEVELS_KEY, ALL_LEVELS);
  const levels = Array.isArray(stored) ? ALL_LEVELS.filter((level) => stored.includes(level)) : [];
  return levels.length > 0 ? levels : ALL_LEVELS;
}

export function setLevelFilter(levels: Level[]): void {
  writeJSON(LEVELS_KEY, levels.length > 0 ? levels : ALL_LEVELS);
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
