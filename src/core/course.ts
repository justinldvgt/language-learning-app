/**
 * The courses: "de" = learn German (for English speakers), "en" = learn English (for German speakers).
 * Both use the same words, shown the other way round. "sv" = learn Swedish (for English speakers) has its own words.
 * Progress is kept per course (see storage.ts).
 */
import { onStorageChange, readJSON, writeJSON } from "./storage.ts";

/** Named after the language you learn. */
export type Course = "de" | "en" | "sv";
/** The courses shown in the course switch. */
export const ALL_COURSES: Course[] = ["de", "en", "sv"];

/** Everything that differs between the courses, apart from the content itself. */
export type CourseInfo = {
  flag: string;
  /** The language you learn, in English and in its own words. */
  language: string;
  nativeName: string;
  /** For the browser's voice and speech recognition. */
  speechLang: string;
  /** The articles learners pick for a noun; none in the English course. */
  articles: string[];
  /** Letters that English keyboards don't have. */
  letters: string[];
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
    articles: ["der", "die", "das"],
    letters: ["ä", "ö", "ü", "ß"],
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
    articles: [],
    letters: [],
    right: "Correct! ✓",
    perfect: "Perfect!",
    wellDone: "Well done!",
    seeYouTomorrow: "See you tomorrow!",
  },
  sv: {
    flag: "🇸🇪",
    language: "Swedish",
    nativeName: "Svenska",
    speechLang: "sv-SE",
    articles: ["en", "ett"],
    letters: ["å", "ä", "ö"],
    right: "Rätt! ✓",
    perfect: "Perfekt!",
    wellDone: "Bra jobbat!",
    seeYouTomorrow: "Vi ses i morgon!",
  },
};

const KEY = "course";

/** The course the learner is in. Learners from before there were two courses are in the German one. */
export function getCourse(): Course {
  const stored = readJSON<unknown>(KEY, "de");
  return stored === "en" || stored === "sv" ? stored : "de";
}

/** The courses that every module knows. Some have no Swedish lessons yet (Listening, Guidebook, …). */
export type LessonCourse = Exclude<Course, "sv">;

/** For modules with only German and English content. Their `courses` list keeps them out of the Swedish course. */
export function getLessonCourse(): LessonCourse {
  return getCourse() === "en" ? "en" : "de";
}

export function setCourse(course: Course): void {
  writeJSON(KEY, course);
}

/** Name, flag and cheers of the current course. */
export function courseInfo(): CourseInfo {
  return COURSES[getCourse()];
}

/** The language of the meanings: German for the English course, English for the German and Swedish ones. */
export function otherLanguage(language: Course): "de" | "en" {
  return language === "en" ? "de" : "en";
}

/** A quiz direction, "from-to": "de-en" shows German and asks for English. */
export type Direction = `${Course}-${Course}`;

/** Both directions of a course, the easier one first (the learned word is shown). */
export function getDirections(course: Course = getCourse()): [Direction, Direction] {
  const own = otherLanguage(course);
  return [`${course}-${own}`, `${own}-${course}`];
}

/** "de-en" → ["de", "en"] */
export const languagesOf = (direction: Direction) => direction.split("-") as [Course, Course];

/**
 * A lesson text in the learned language and its meaning in the language the learner already speaks:
 * { de, en } serves the German and the English course, { sv, en } the Swedish one.
 */
export type LessonPair = { en: string } & Partial<Record<Course, string>>;

/** Both sides of a lesson text in a course. */
export function pairIn(pair: LessonPair, course: Course = getCourse()): { learned: string; meaning: string } {
  return { learned: pair[course] ?? "", meaning: pair[otherLanguage(course)] ?? "" };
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
