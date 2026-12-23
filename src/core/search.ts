/** Finds modules and pages by what the learner types. Pure, so it can be tested. */
import { normalizeGerman } from "./answers.ts";

export type Searchable = {
  title: string;
  description: string;
  /** More words that should find it, e.g. "articles gender". */
  keywords?: string;
};

/** "**Übung** der/die" → ["uebung", "der", "die"] */
const toWords = (text: string) => normalizeGerman(text).split(/[^a-z0-9]+/).filter(Boolean);

/**
 * Every typed word must start a word of the title, the keywords or the description.
 * Title matches come first, then keywords, then descriptions; ties keep the list order.
 */
export function search<T extends Searchable>(items: T[], query: string): T[] {
  const typed = toWords(query);
  if (typed.length === 0) return [];
  return items
    .map((item) => {
      const fields = [toWords(item.title), toWords(item.keywords ?? ""), toWords(item.description)];
      // Per typed word: the best field it was found in (0 = title), or -1.
      const found = typed.map((word) => fields.findIndex((words) => words.some((w) => w.startsWith(word))));
      return { item, rank: found.includes(-1) ? Infinity : found.reduce((sum, field) => sum + field, 0) };
    })
    .filter(({ rank }) => rank < Infinity)
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item);
}
