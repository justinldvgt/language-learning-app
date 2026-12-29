/**
 * How a word is shown in each course. The German course asks about the German word,
 * the English course about the English one, the Swedish course about the Swedish one; modules use these helpers instead of `word.german`.
 */
import { checkGermanAnswer, checkTranslation, type AnswerCheck } from "./answers.ts";
import { checkEnglishAnswer, checkEnglishDictation } from "./answersEnglish.ts";
import { checkSwedishAnswer, checkSwedishTranslation, swedishText } from "./answersSwedish.ts";
import type { GermanWord, SwedishWord, Word } from "./content/types.ts";
import { getCourse, otherLanguage, type Course } from "./course.ts";
import { firstMeaning, getEnglishPlural } from "./english.ts";

type ShownGerman = Pick<GermanWord, "article" | "german" | "english">;
type ShownSwedish = Pick<SwedishWord, "article" | "swedish" | "english" | "type">;
/** What is needed to show a word. */
export type Shown = ShownGerman | ShownSwedish;

/** True for the German–English words, false for the Swedish ones. */
export const isGermanWord = (word: Word): word is GermanWord => "german" in word;
const isSwedishWord = (word: Word): word is SwedishWord => "swedish" in word;

/** "der Apfel" or "en lön" for nouns, "essen" or "att ansöka" for everything else. */
export function withArticle(word: Pick<GermanWord, "article" | "german"> | ShownSwedish): string {
  if ("swedish" in word) return swedishText(word);
  return word.article ? `${word.article} ${word.german}` : word.german;
}

/** The word without its article: "Apfel" or "lön". */
export const bareText = (word: Word): string => (isGermanWord(word) ? word.german : word.swedish);

/** The word in one language: "der Apfel" or "apple". Swedish words only have an English meaning. */
export function textIn(language: Course, word: Shown): string {
  if ("swedish" in word) return language === "sv" ? withArticle(word) : word.english;
  return language === "en" ? word.english : withArticle(word);
}

/** The word in the language you learn. */
export const learnText = (word: Shown, course = getCourse()): string => textIn(course, word);

/** What it means, in the language you already speak. */
export const meaningText = (word: Shown, course = getCourse()): string => textIn(otherLanguage(course), word);

/** One word or phrase to say or write down: "der Freund", or only "friend" for "friend (male) / boyfriend". */
export const sayText = (word: Shown, course = getCourse()): string =>
  course === "en" ? firstMeaning(word.english) : withArticle(word);

/** "Plural: die Äpfel" / "Plural: apples", or null if there is none. */
export function pluralText(word: Word, course = getCourse()): string | null {
  if (word.type !== "noun") return null;
  if (!isGermanWord(word)) return word.plural && `Plural: ${word.plural}`;
  const plural = course === "de" ? word.plural : getEnglishPlural(word);
  if (!plural) return null;
  return course === "de" ? `Plural: die ${plural}` : `Plural: ${plural}`;
}

/** The example sentence, its translation, and the word to highlight in it. */
export function exampleOf(word: Word, course = getCourse()): { text: string; translation: string; highlight: string } {
  if (!isGermanWord(word)) return { text: word.example.swedish, translation: word.example.english, highlight: word.swedish };
  const { german, english } = word.example;
  return course === "de"
    ? { text: german, translation: english, highlight: word.german }
    : { text: english, translation: german, highlight: firstMeaning(word.english).replace(/^to /, "") };
}

/** Checks a typed translation into the language you learn. `vocabulary`: all words of the app. */
export function checkTyped(input: string, word: Word, vocabulary: Word[], course = getCourse()): AnswerCheck {
  if (!isGermanWord(word)) return checkSwedishTranslation(input, word, vocabulary.filter(isSwedishWord));
  const words = vocabulary.filter(isGermanWord);
  return course === "de" ? checkTranslation(input, word, words) : checkEnglishAnswer(input, word, words);
}

/** Checks what the learner wrote down after hearing `sayText(word)`. */
export function checkDictation(input: string, word: Word, course = getCourse()): AnswerCheck {
  if (!isGermanWord(word)) return checkSwedishAnswer(input, word);
  return course === "de" ? checkGermanAnswer(input, word) : checkEnglishDictation(input, word);
}
