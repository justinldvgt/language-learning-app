/**
 * The daily plan: four short exercises (three in the English course), chosen by the date (the same all day, different tomorrow).
 * activity.ts checks it after every answer and marks the day as done, which earns the plan XP.
 *
 * Every exercise here must always be available. Flashcards are left out on purpose:
 * they can run out of due cards, and then the plan could not be finished.
 */
import { getCourse, type Course } from "./course.ts";
import { type DayKey } from "./dates.ts";
import { msg } from "./i18n/index.ts";

export type PlanTask = {
  /** Module id from the registry. */
  moduleId: string;
  /** Answers needed today in this module. */
  target: number;
  /** What the learner does, e.g. "Answer 10 questions". Show it with t(). */
  text: string;
};

const VOCABULARY: PlanTask[] = [
  { moduleId: "multiple-choice", target: 10, text: msg("Choose 10 translations") },
  { moduleId: "type-the-answer", target: 10, text: msg("Type 10 answers") },
];
const ARTICLES: PlanTask = { moduleId: "articles-quiz", target: 10, text: msg("Pick 10 articles: der, die or das") };
/** One round of a grammar topic (QUESTIONS_PER_ROUND in the grammar module; a test compares them). */
const GRAMMAR: PlanTask = { moduleId: "grammar", target: 6, text: msg("Do 1 exercise with 6 questions") };
const LANGUAGE_USE: PlanTask[] = [
  { moduleId: "listen-speak", target: 5, text: msg("Listen or speak 5 times") },
  { moduleId: "describe", target: 1, text: msg("Describe 1 picture") },
  { moduleId: "tutor", target: 3, text: msg("Send 3 chat replies") },
];

/** Whole days since 1970, so consecutive days get consecutive numbers. */
export function dayNumber(day: DayKey): number {
  const [y, m, d] = day.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** English course: only modes that exist there already. Alternates between choosing and typing more. */
const ENGLISH_PLANS: PlanTask[][] = [
  [
    { moduleId: "multiple-choice", target: 10, text: msg("Choose 10 translations") },
    { moduleId: "type-the-answer", target: 5, text: msg("Type 5 answers") },
    { moduleId: "listen-speak", target: 5, text: msg("Listen or speak 5 times") },
  ],
  [
    { moduleId: "type-the-answer", target: 10, text: msg("Type 10 answers") },
    { moduleId: "multiple-choice", target: 5, text: msg("Choose 5 translations") },
    { moduleId: "listen-speak", target: 5, text: msg("Listen or speak 5 times") },
  ],
];

export function getDailyPlan(day: DayKey, course: Course = getCourse()): PlanTask[] {
  const n = dayNumber(day);
  if (course === "en") return ENGLISH_PLANS[n % ENGLISH_PLANS.length];
  return [VOCABULARY[n % VOCABULARY.length], ARTICLES, GRAMMAR, LANGUAGE_USE[n % LANGUAGE_USE.length]];
}

/** `counts`: answers per module on that day, in that course. */
export function isPlanDone(day: DayKey, counts: Record<string, number>, course: Course = getCourse()): boolean {
  return getDailyPlan(day, course).every((task) => (counts[task.moduleId] ?? 0) >= task.target);
}
