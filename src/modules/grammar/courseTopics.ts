import { getCourse, type Course } from "../../core/course.ts";
import { TOPICS, type GrammarTopic } from "./topics.ts";
import { ENGLISH_TOPICS } from "./topicsEnglish.ts";
import { SWEDISH_TOPICS } from "./topicsSwedish.ts";

const COURSE_TOPICS: Record<Course, GrammarTopic[]> = { de: TOPICS, en: ENGLISH_TOPICS, sv: SWEDISH_TOPICS };

/** The grammar topics of a course (the current one by default). */
export function getGrammarTopics(course: Course = getCourse()): GrammarTopic[] {
  return COURSE_TOPICS[course];
}
