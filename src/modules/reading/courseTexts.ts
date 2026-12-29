import { getCourse, type Course } from "../../core/course.ts";
import { TEXTS, type ReadingText } from "./texts.ts";
import { ENGLISH_TEXTS } from "./textsEnglish.ts";
import { SWEDISH_TEXTS } from "./textsSwedish.ts";

const COURSE_TEXTS: Record<Course, ReadingText[]> = { de: TEXTS, en: ENGLISH_TEXTS, sv: SWEDISH_TEXTS };

/** The reading texts of a course (the current one by default). */
export function getTexts(course: Course = getCourse()): ReadingText[] {
  return COURSE_TEXTS[course];
}
