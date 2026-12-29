import { getCourse, type Course } from "../../core/course.ts";
import { SCENARIOS, type Scenario } from "./scenarios.ts";
import { ENGLISH_SCENARIOS } from "./scenariosEnglish.ts";
import { SWEDISH_SCENARIOS } from "./scenariosSwedish.ts";

const ALL: Record<Course, Scenario[]> = { de: SCENARIOS, en: ENGLISH_SCENARIOS, sv: SWEDISH_SCENARIOS };

/** The chat scenes of a course (the current one by default). */
export function getScenarios(course: Course = getCourse()): Scenario[] {
  return ALL[course];
}

/** The scene with this id, or undefined. */
export function getScenario(id: string, course: Course = getCourse()): Scenario | undefined {
  return getScenarios(course).find((scenario) => scenario.id === id);
}
