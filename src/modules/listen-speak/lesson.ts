/**
 * Builds a hands-free audio lesson ("audio-first mode"): a list of things to say and pauses.
 * Per word: the learned word → pause (say it yourself) → its meaning → the word again → example sentence.
 * Pure logic, so it can be tested; AudioLesson.tsx plays it.
 */
import type { Word } from "../../core/content/types.ts";
import { getCourse, otherLanguage, type Course } from "../../core/course.ts";
import { exampleOf, learnText, meaningText } from "../../core/words.ts";

export type LessonStep =
  | { kind: "say"; text: string; language: Course; rate: number; wordIndex: number }
  | { kind: "pause"; ms: number; wordIndex: number };

/** Rough length of one word in the lesson, in seconds (speech + pauses). */
export const SECONDS_PER_WORD = 12;

/** How many words fit into a lesson of this many minutes. */
export function wordsForMinutes(minutes: number): number {
  return Math.max(1, Math.round((minutes * 60) / SECONDS_PER_WORD));
}

/**
 * How long saying a text should take at most, in ms. Used as a safety net: some browsers
 * never report the end of speech, and the lesson must not get stuck.
 */
export function maxSpeechMs(text: string, rate: number): number {
  return Math.round((text.length * 90) / rate) + 1500;
}

export function buildLesson(words: Word[], course: Course = getCourse()): LessonStep[] {
  return words.flatMap((word, wordIndex): LessonStep[] => {
    const learned = learnText(word, course);
    const example = exampleOf(word, course).text;
    const steps: LessonStep[] = [
      { kind: "say", text: learned, language: course, rate: 0.85, wordIndex },
      { kind: "pause", ms: 2000, wordIndex }, // time to repeat it out loud
      { kind: "say", text: meaningText(word, course), language: otherLanguage(course), rate: 1, wordIndex },
      { kind: "pause", ms: 600, wordIndex },
      { kind: "say", text: learned, language: course, rate: 0.7, wordIndex },
      { kind: "pause", ms: 800, wordIndex },
    ];
    if (example.trim()) {
      steps.push({ kind: "say", text: example, language: course, rate: 0.85, wordIndex }, { kind: "pause", ms: 1500, wordIndex });
    }
    return steps;
  });
}
