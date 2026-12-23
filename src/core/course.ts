/**
 * The two courses: "de" = learn German (for English speakers), "en" = learn English (for German speakers).
 * Both use the same words, shown the other way round. Progress is kept per course (see storage.ts).
 */
import { onStorageChange, readJSON, writeJSON } from "./storage.ts";

/** Named after the language you learn. */
export type Course = "de" | "en";
export const ALL_COURSES: Course[] = ["de", "en"];

/** Everything that differs between the courses, apart from the content itself. */
export type CourseInfo = {
  flag: string;
  /** The language you learn, in English and in its own words. */
  language: string;
  nativeName: string;
  /** For the browser's voice and speech recognition. */
  speechLang: string;
  /** Not finished yet: some modes are missing. */
  beta?: boolean;
  /** Short cheers in the language you learn. */
  right: string;
  perfect: string;
  wellDone: string;
  seeYouTomorrow: string;
};

export const COURSES: Record<Course, CourseInfo> = {
  de: {
    flag: "🇩🇪",
    language: "German",
    nativeName: "Deutsch",
    speechLang: "de-DE",
    right: "Richtig! ✓",
    perfect: "Perfekt!",
    wellDone: "Gut gemacht!",
    seeYouTomorrow: "Bis morgen!",
  },
  en: {
    flag: "🇺🇸",
    language: "English",
    nativeName: "English",
    speechLang: "en-US",
    beta: true,
    right: "Correct! ✓",
    perfect: "Perfect!",
    wellDone: "Well done!",
    seeYouTomorrow: "See you tomorrow!",
  },
};

const KEY = "course";

/** The course the learner is in. Learners from before there were two courses are in the German one. */
export function getCourse(): Course {
  return readJSON<unknown>(KEY, "de") === "en" ? "en" : "de";
}

export function setCourse(course: Course): void {
  writeJSON(KEY, course);
}

/** Name, flag and cheers of the current course. */
export function courseInfo(): CourseInfo {
  return COURSES[getCourse()];
}

/** The other language: the one the learner already speaks. */
export function otherLanguage(language: Course): Course {
  return language === "de" ? "en" : "de";
}

/** True for new visitors: no course chosen and nothing practised yet. */
export function needsCourseChoice(): boolean {
  if (readJSON<unknown>(KEY, null) !== null) return false;
  return Object.keys(readJSON<object>("activity", {}) ?? {}).length === 0;
}

/** Calls `listener` when the course changes. Returns a function that stops listening. */
export function onCourseChange(listener: () => void): () => void {
  return onStorageChange((key) => {
    if (key === KEY) listener();
  });
}
