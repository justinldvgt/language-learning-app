/**
 * The app language: the language of menus, buttons and explanations ("en" or "de").
 * It is a setting of its own, independent of the course (see course.ts).
 *
 *   t("Start the test")                     → "Test starten" if the app is in German
 *   t("{n} of {total} correct", { n, total }) → fills the gaps
 *   msg("Start the test")                   → marks a text in a constant; call t() when showing it
 *
 * The English text is the key. The German texts are in german.ts (screens) and
 * germanLessons.ts (grammar explanations); lessons of the English course use both() instead (both.ts). A test checks that none is missing.
 * {language} is always available: "German" / "Deutsch", for the current course.
 * German texts can also use {adj}: "deutsch" or "englisch", e.g. "das {adj}e Wort".
 */
import { getCourse, needsCourseChoice, type Course } from "../course.ts";
import { onStorageChange, readStored, writeStored } from "../storage.ts";
import { LESSON_PAIRS } from "./both.ts";
import { GERMAN } from "./german.ts";
import { GERMAN_LESSONS } from "./germanLessons.ts";

export type AppLanguage = "en" | "de";
export const APP_LANGUAGES: { id: AppLanguage; name: string }[] = [
  { id: "en", name: "English" },
  { id: "de", name: "Deutsch" },
];

const KEY = "settings:app-language";
let current: AppLanguage = "en";

/** The language of the app. Learners from before this setting existed keep English. */
export function getAppLanguage(): AppLanguage {
  const stored = readStored<unknown>(KEY, null);
  // If the setting was deleted ("Delete all progress"), the language stays until the app is reopened.
  if (stored === "en" || stored === "de") current = stored;
  return current;
}

export function setAppLanguage(language: AppLanguage): void {
  current = language;
  writeStored(KEY, language);
}

/** Call once at start-up: new visitors get the language of their browser. */
export function initAppLanguage(browserLanguage: string): void {
  if (readStored<unknown>(KEY, null) === null && needsCourseChoice()) {
    setAppLanguage(browserLanguage.toLowerCase().startsWith("de") ? "de" : "en");
  }
}

/** Calls `listener` when the app language changes. Returns a function that stops listening. */
export function onAppLanguageChange(listener: () => void): () => void {
  return onStorageChange((key) => {
    if (key === KEY) listener();
  });
}

/** For dates and times: "24 Dec 2026" or "24. Dez. 2026". */
export function locale(): string {
  return getAppLanguage() === "de" ? "de-DE" : "en-GB";
}

const LANGUAGE_NAMES: Record<AppLanguage, Record<Course, string>> = {
  en: { de: "German", en: "English", sv: "Swedish" },
  de: { de: "Deutsch", en: "Englisch", sv: "Schwedisch" },
};

/** "German" or "Deutsch": the name of a language, in the app language. */
export function languageName(language: Course = getCourse()): string {
  return LANGUAGE_NAMES[getAppLanguage()][language];
}

/** For the on-device AI: the language its tips should be written in, in English. */
export function tipLanguage(): string {
  return getAppLanguage() === "de" ? "German" : "English";
}

type Values = Record<string, string | number>;

/** A text in the app language. */
export function t(text: string, values: Values = {}): string {
  const template = getAppLanguage() === "de" ? (GERMAN[text] ?? GERMAN_LESSONS[text] ?? LESSON_PAIRS[text] ?? text) : text;
  if (!template.includes("{")) return template;
  return template.replace(/\{(\w+)\}/g, (gap: string, name: string) => {
    if (name in values) return String(values[name]);
    if (name === "language") return languageName();
    if (name === "adj") return LANGUAGE_NAMES.de[getCourse()].toLowerCase();
    return gap;
  });
}

/** Marks a text in a constant for translation. Show it with t(). */
export function msg(text: string): string {
  return text;
}
