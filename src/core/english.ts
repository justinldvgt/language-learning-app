/** English grammar helpers for the English course. */
import type { WordEntry } from "./content/types.ts";

/** The regular plural: "book" → "books", "bus" → "buses", "city" → "cities", "day" → "days". */
export function regularPlural(noun: string): string {
  if (/(s|x|z|ch|sh)$/i.test(noun)) return `${noun}es`;
  if (/[^aeiou]y$/i.test(noun)) return `${noun.slice(0, -1)}ies`;
  return `${noun}s`;
}

/** The first English meaning without notes: "friend (male) / boyfriend" → "friend". */
export function firstMeaning(english: string): string {
  return english.split(" / ")[0].replace(/\s*\(.*?\)/g, "").trim();
}

/** The English plural of a noun, or null if it has none ("advice"). */
export function getEnglishPlural(word: Pick<WordEntry, "english" | "englishPlural">): string | null {
  return word.englishPlural === undefined ? regularPlural(firstMeaning(word.english)) : word.englishPlural;
}
