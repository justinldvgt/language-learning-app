/**
 * How a word is shown in each course. The German course asks about the German word,
 * the English course about the English one; modules use these helpers instead of `word.german`.
 */
import { checkGermanAnswer, checkTranslation, type AnswerCheck } from "./answers.ts";
import { checkEnglishAnswer, checkEnglishDictation } from "./answersEnglish.ts";
import type { Word } from "./content/types.ts";
import { getCourse, otherLanguage, type Course } from "./course.ts";
import { firstMeaning, getEnglishPlural } from "./english.ts";

type Shown = Pick<Word, "article" | "german" | "english">;

/** "der Apfel" for nouns, "essen" for everything else. */
export function withArticle(word: Pick<Word, "article" | "german">): string {
  return word.article ? `${word.article} ${word.german}` : word.german;
}

/** The word in one language: "der Apfel" or "apple". */
export function textIn(language: Course, word: Shown): string {
  return language === "de" ? withArticle(word) : word.english;
}

/** The word in the language you learn. */
export const learnText = (word: Shown, course = getCourse()): string => textIn(course, word);

/** What it means, in the language you already speak. */
export const meaningText = (word: Shown, course = getCourse()): string => textIn(otherLanguage(course), word);

/** One word or phrase to say or write down: "der Freund", or only "friend" for "friend (male) / boyfriend". */
export const sayText = (word: Shown, course = getCourse()): string =>
  course === "de" ? withArticle(word) : firstMeaning(word.english);

/** "Plural: die Äpfel" / "Plural: apples", or null if there is none. */
export function pluralText(word: Word, course = getCourse()): string | null {
  if (word.type !== "noun") return null;
  const plural = course === "de" ? word.plural : getEnglishPlural(word);
  if (!plural) return null;
  return course === "de" ? `Plural: die ${plural}` : `Plural: ${plural}`;
}

/** The example sentence, its translation, and the word to highlight in it. */
export function exampleOf(word: Word, course = getCourse()): { text: string; translation: string; highlight: string } {
  const { german, english } = word.example;
  return course === "de"
    ? { text: german, translation: english, highlight: word.german }
    : { text: english, translation: german, highlight: firstMeaning(word.english).replace(/^to /, "") };
}

/** Checks a typed translation into the language you learn. `vocabulary`: all words of the app. */
export function checkTyped(input: string, word: Word, vocabulary: Word[], course = getCourse()): AnswerCheck {
  return course === "de" ? checkTranslation(input, word, vocabulary) : checkEnglishAnswer(input, word, vocabulary);
}

/** Checks what the learner wrote down after hearing `sayText(word)`. */
export function checkDictation(input: string, word: Word, course = getCourse()): AnswerCheck {
  return course === "de" ? checkGermanAnswer(input, word) : checkEnglishDictation(input, word);
}
