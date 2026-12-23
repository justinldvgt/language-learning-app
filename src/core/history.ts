/**
 * Practice history: the last sessions with every question and answer, to review later.
 * `recordAnswer({ …, detail })` fills it. Saved in this browser (key "lla:history"), so it is
 * part of the backup file and, for logged-in learners, of their account.
 */
import type { Word } from "./content/types.ts";
import { otherLanguage, type Course } from "./course.ts";
import { readJSON, writeJSON } from "./storage.ts";
import { textIn } from "./words.ts";

/** Limits, so the data stays small enough to sync quickly. The oldest sessions are dropped first. */
export const MAX_SESSIONS = 30;
export const MAX_ANSWERS = 400;
const MAX_TEXT = 300;
const KEY = "history";

/** What was asked and answered. */
export type AnswerDetail = {
  question: string;
  /** What the learner answered. */
  given: string;
  /** The right answer, if there is exactly one. */
  answer?: string;
  /** A tip or correction. */
  note?: string;
};

export type HistoryAnswer = AnswerDetail & { correct: boolean };

export type HistorySession = {
  moduleId: string;
  /** First and last answer, in milliseconds. */
  start: number;
  end: number;
  answers: HistoryAnswer[];
};

/** Oldest session first. */
export function getHistory(): HistorySession[] {
  const history = readJSON<HistorySession[]>(KEY, []);
  return Array.isArray(history) ? history : [];
}

const shorten = (text: string) => (text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT - 1)}…` : text);

/** Pure: adds an answer to the last session, or starts a new one after a long gap or in another module. */
export function addToHistory(
  history: HistorySession[],
  moduleId: string,
  correct: boolean,
  detail: AnswerDetail,
  now: number,
  gapMs: number,
): HistorySession[] {
  const answer: HistoryAnswer = { question: shorten(detail.question), given: shorten(detail.given), correct };
  if (detail.answer) answer.answer = shorten(detail.answer);
  if (detail.note) answer.note = shorten(detail.note);

  const last = history.at(-1);
  const next =
    last && last.moduleId === moduleId && now - last.end <= gapMs
      ? [...history.slice(0, -1), { ...last, end: now, answers: [...last.answers, answer].slice(-MAX_ANSWERS) }]
      : [...history, { moduleId, start: now, end: now, answers: [answer] }];

  // Keep the newest sessions that fit into the limits.
  const kept: HistorySession[] = [];
  let answers = 0;
  for (const session of next.slice(-MAX_SESSIONS).reverse()) {
    answers += session.answers.length;
    if (answers > MAX_ANSWERS) break;
    kept.unshift(session);
  }
  return kept;
}

export function recordHistory(moduleId: string, correct: boolean, detail: AnswerDetail, now: number, gapMs: number): void {
  writeJSON(KEY, addToHistory(getHistory(), moduleId, correct, detail, now, gapMs));
}

type Asked = Pick<Word, "article" | "german" | "english">;

/** Detail for a question whose answer is in this language; the question shows the word in the other one. */
export const askedFor = (language: Course, word: Asked, given: string): AnswerDetail => ({
  question: textIn(otherLanguage(language), word),
  answer: textIn(language, word),
  given,
});

/** Detail for a question whose answer is the German word. */
export const askedForGerman = (word: Asked, given: string): AnswerDetail => askedFor("de", word, given);

/** Detail for a question whose answer is the English meaning. */
export const askedForEnglish = (word: Asked, given: string): AnswerDetail => askedFor("en", word, given);
