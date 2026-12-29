import { getCourse, type Course } from "../../core/course.ts";
import { SENTENCES, type Sentence } from "./sentences.ts";
import { ENGLISH_SENTENCES } from "./sentencesEnglish.ts";
import { SWEDISH_SENTENCES } from "./sentencesSwedish.ts";
import { ENGLISH_STORIES } from "./storiesEnglish.ts";
import { SWEDISH_STORIES } from "./storiesSwedish.ts";
import type { Story } from "./stories.ts";

const ALL: Record<Course, Sentence[]> = { de: SENTENCES, en: ENGLISH_SENTENCES, sv: SWEDISH_SENTENCES };

/** The listening sentences of a course (the current one by default). */
export function getSentences(course: Course = getCourse()): Sentence[] {
  return ALL[course];
}

/** The spoken texts with questions, from B1 on. The German course has none. */
const STORIES: Record<Course, Story[]> = { de: [], en: ENGLISH_STORIES, sv: SWEDISH_STORIES };

/** The spoken texts with questions; an empty list if the course has none. */
export function getStories(course: Course = getCourse()): Story[] {
  return STORIES[course];
}
