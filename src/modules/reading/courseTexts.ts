import { getCourse, type Course } from "../../core/course.ts";
import { TEXTS, type ReadingText } from "./texts.ts";
import { ENGLISH_TEXTS } from "./textsEnglish.ts";

/** The reading texts of a course (the current one by default). */
export function getTexts(course: Course = getCourse()): ReadingText[] {
  return course === "en" ? ENGLISH_TEXTS : TEXTS;
}
