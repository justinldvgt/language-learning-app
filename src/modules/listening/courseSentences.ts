import { getLessonCourse, type LessonCourse } from "../../core/course.ts";
import { SENTENCES, type Sentence } from "./sentences.ts";
import { ENGLISH_SENTENCES } from "./sentencesEnglish.ts";

/** The listening sentences of a course (the current one by default). */
export function getSentences(course: LessonCourse = getLessonCourse()): Sentence[] {
  return course === "en" ? ENGLISH_SENTENCES : SENTENCES;
}
