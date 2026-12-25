import { getCourse, type Course } from "../../core/course.ts";
import { SCENARIOS, type Scenario } from "./scenarios.ts";
import { ENGLISH_SCENARIOS } from "./scenariosEnglish.ts";

/** The chat scenes of a course (the current one by default). */
export function getScenarios(course: Course = getCourse()): Scenario[] {
  return course === "en" ? ENGLISH_SCENARIOS : SCENARIOS;
}

/** The scene with this id, or undefined. */
export function getScenario(id: string, course: Course = getCourse()): Scenario | undefined {
  return getScenarios(course).find((scenario) => scenario.id === id);
}
