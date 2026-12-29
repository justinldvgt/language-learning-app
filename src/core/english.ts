/** English grammar helpers for the English course. */
import type { GermanEntry } from "./content/types.ts";

/** The regular plural: "book" → "books", "bus" → "buses", "city" → "cities", "day" → "days". */
export function regularPlural(noun: string): string {
  if (/(s|x|z|ch|sh)$/i.test(noun)) return `${noun}es`;
  if (/[^aeiou]y$/i.test(noun)) return `${noun.slice(0, -1)}ies`;
  return `${noun}s`;
}

/** Without the notes in brackets: "friend (male) / boyfriend" → "friend / boyfriend". */
export function withoutNotes(english: string): string {
  return english.replace(/\s*\(.*?\)/g, "").trim();
}

/** The single meanings without notes: "friend (male) / boyfriend" → ["friend", "boyfriend"]. */
export function meaningsOf(english: string): string[] {
  return withoutNotes(english).split("/").map((meaning) => meaning.trim()).filter(Boolean);
}

/** The first meaning without notes: "friend (male) / boyfriend" → "friend". */
export function firstMeaning(english: string): string {
  return meaningsOf(english)[0] ?? "";
}

/** The English plural of a noun, or null if it has none ("advice"). */
export function getEnglishPlural(word: Pick<GermanEntry, "english" | "englishPlural">): string | null {
  return word.englishPlural === undefined ? regularPlural(firstMeaning(word.english)) : word.englishPlural;
}
