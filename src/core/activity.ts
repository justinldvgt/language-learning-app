/**
 * Activity log: what the learner did on each day, plus which words they got wrong.
 * Every module calls `recordAnswer()` once per answered question or card.
 * The progress module uses this for the daily goal, streak, practice time and charts.
 *
 * Practice time is counted from the gaps between answers, capped at 1 minute each,
 * so leaving the app open doesn't count as practice. A gap of more than 10 minutes,
 * or switching to another module, starts a new practice session.
 */
import { getCourse, type Course } from "./course.ts";
import { isPlanDone } from "./dailyPlan.ts";
import { toDayKey, type DayKey } from "./dates.ts";
import { recordHistory, type AnswerDetail } from "./history.ts";
import { readJSON, writeJSON } from "./storage.ts";
import { recordWordAnswer } from "./wordProgress.ts";

/** A gap longer than this starts a new session. */
export const SESSION_GAP_MS = 10 * 60 * 1000;
/** No single answer counts for more than this much practice time. */
export const MAX_ANSWER_MS = 60 * 1000;
/** Time credited for the first answer of a session (we don't know when it started). */
export const FIRST_ANSWER_MS = 10 * 1000;

/** The daily plan on one day, kept per course. */
export type DayPlan = {
  /** Answers per module (since December 2026), for the daily plan. */
  modules?: Record<string, number>;
  /** True once the daily plan was finished on this day. Earns XP (see xp.ts). */
  planDone?: boolean;
};

/** Totals for one day, all courses together. `modules` and `planDone` belong to the German course. */
export type DayActivity = DayPlan & {
  answers: number;
  correct: number;
  /** Practice time in milliseconds. */
  ms: number;
  sessions: number;
  /** The plan of the English course. */
  en?: DayPlan;
  /** The plan of the Swedish course. */
  sv?: DayPlan;
};

/** Activity per day, e.g. { "2026-12-19": { answers: 25, correct: 20, ms: 540000, sessions: 2 } }. */
export type ActivityLog = Record<DayKey, DayActivity>;

/** How often each word was answered wrong, by word key. */
export type MistakeLog = Record<string, { count: number; lastDay: DayKey }>;

/** The previous answer, used to measure gaps and detect new sessions. */
export type LastAnswer = { at: number; moduleId: string };

export type Answer = {
  /** Which module the answer came from, e.g. "flashcards". */
  moduleId: string;
  correct: boolean;
  /** The word's key ("food:apfel"), so mistakes can be counted per word. */
  wordKey?: string;
  /** Question and answer, for the practice history. */
  detail?: AnswerDetail;
};

const KEYS = { activity: "activity", mistakes: "mistakes", last: "activity:last" };

const emptyDay = (): DayActivity => ({ answers: 0, correct: 0, ms: 0, sessions: 0 });

/**
 * Reads the log. Builds before Phase 7 (never published) stored only a number per day,
 * without right/wrong info; those entries are skipped so they can't show a wrong accuracy.
 */
export function getActivity(): ActivityLog {
  const raw = readJSON<Record<DayKey, DayActivity | number>>(KEYS.activity, {});
  const log: ActivityLog = {};
  for (const [day, value] of Object.entries(raw)) {
    if (typeof value === "object" && value !== null) log[day] = { ...emptyDay(), ...value };
  }
  return log;
}

export function getMistakes(): MistakeLog {
  return readJSON<MistakeLog>(KEYS.mistakes, {});
}

/** The daily plan of one course on one day. */
export function getDayPlan(day: DayActivity | undefined, course: Course = getCourse()): DayPlan {
  return (course === "de" ? day : day?.[course]) ?? {};
}

/**
 * Pure version of recordAnswer: returns the updated data without saving.
 * Kept separate so it can be tested without a browser.
 */
export function applyAnswer(
  log: ActivityLog,
  mistakes: MistakeLog,
  last: LastAnswer | null,
  answer: Answer,
  now: number,
  course: Course = getCourse(),
): { log: ActivityLog; mistakes: MistakeLog; last: LastAnswer } {
  const day = toDayKey(new Date(now));
  const gap = last ? now - last.at : Infinity;
  const isNewSession = gap > SESSION_GAP_MS || last?.moduleId !== answer.moduleId;

  const today = { ...emptyDay(), ...log[day] };
  today.answers += 1;
  today.correct += answer.correct ? 1 : 0;
  today.ms += isNewSession ? FIRST_ANSWER_MS : Math.min(gap, MAX_ANSWER_MS);
  today.sessions += isNewSession ? 1 : 0;
  const plan = getDayPlan(today, course);
  const modules = { ...plan.modules, [answer.moduleId]: (plan.modules?.[answer.moduleId] ?? 0) + 1 };
  const nextPlan: DayPlan = { modules, ...((plan.planDone || isPlanDone(day, modules, course)) && { planDone: true }) };
  if (course === "de") Object.assign(today, nextPlan);
  else today[course] = nextPlan;

  const nextMistakes = { ...mistakes };
  if (!answer.correct && answer.wordKey) {
    nextMistakes[answer.wordKey] = { count: (mistakes[answer.wordKey]?.count ?? 0) + 1, lastDay: day };
  }

  return { log: { ...log, [day]: today }, mistakes: nextMistakes, last: { at: now, moduleId: answer.moduleId } };
}

/** Records one answer: counts it for today, adds practice time and logs mistakes. */
export function recordAnswer(answer: Answer, now: number = Date.now()): void {
  const result = applyAnswer(
    getActivity(),
    getMistakes(),
    readJSON<LastAnswer | null>(KEYS.last, null),
    answer,
    now,
  );
  writeJSON(KEYS.activity, result.log);
  writeJSON(KEYS.mistakes, result.mistakes);
  writeJSON(KEYS.last, result.last);
  if (answer.detail) recordHistory(answer.moduleId, answer.correct, answer.detail, now, SESSION_GAP_MS);
  // Per-word progress for "words learned" (all modes count).
  if (answer.wordKey) recordWordAnswer(answer.wordKey, answer.correct, toDayKey(new Date(now)));
}

/** Today's totals (zeros if nothing happened yet). */
export function getToday(log: ActivityLog = getActivity()): DayActivity {
  return log[toDayKey()] ?? emptyDay();
}
