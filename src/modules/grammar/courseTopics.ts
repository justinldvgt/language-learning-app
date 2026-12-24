import { getCourse, type Course } from "../../core/course.ts";
import { TOPICS, type GrammarTopic } from "./topics.ts";
import { ENGLISH_TOPICS } from "./topicsEnglish.ts";

/** The grammar topics of a course (the current one by default). */
export function getGrammarTopics(course: Course = getCourse()): GrammarTopic[] {
  return course === "en" ? ENGLISH_TOPICS : TOPICS;
}
