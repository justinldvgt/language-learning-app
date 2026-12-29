/**
 * The learner's own exercise sets: lists of words with their meaning, kept per course.
 * Saved in this browser (key "lla:my-exercises:sets") and included in backups.
 */
import type { Article, GermanWord, WordType } from "./content/index.ts";
import { getCourse, type Course } from "./course.ts";
import { readJSON, writeJSON } from "./storage.ts";
import { t } from "./i18n/index.ts";

const KEY = "my-exercises:sets";

/** Word types the learner can choose from (numbers and adverbs fall under "other"). */
export type ItemType = "noun" | "verb" | "adjective" | "phrase";

export type MyItem = {
  id: string;
  german: string;
  /** Only for nouns. */
  article: Article | null;
  english: string;
  type: ItemType;
  /** Optional example sentence. */
  exampleGerman: string;
  exampleEnglish: string;
};

export type MySet = {
  id: string;
  name: string;
  items: MyItem[];
};

/** A short random id, e.g. "lq3k9x2a". */
export function newId(): string {
  return Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 6);
}

export function loadSets(): MySet[] {
  const sets = readJSON<MySet[]>(KEY, []);
  return Array.isArray(sets) ? sets : [];
}

export function saveSets(sets: MySet[]): void {
  writeJSON(KEY, sets);
}

export type ItemInput = {
  german: string;
  english: string;
  type: ItemType;
  article: Article | null;
  exampleGerman?: string;
  exampleEnglish?: string;
};

/**
 * Checks and tidies a new word. Returns the item, or an error in plain English.
 * "der Apfel" typed as a noun is understood as article "der" + "Apfel".
 * German speakers know their articles, so the English course doesn't ask for one.
 */
export function makeItem(input: ItemInput, id: string = newId(), course: Course = getCourse()): { item: MyItem } | { error: string } {
  let german = input.german.trim().replace(/\s+/g, " ");
  let article = input.type === "noun" ? input.article : null;
  const english = input.english.trim().replace(/\s+/g, " ");

  if (input.type === "noun") {
    const match = german.match(/^(der|die|das)\s+(.+)$/i);
    if (match) {
      article = article ?? (match[1].toLowerCase() as Article);
      german = match[2];
    }
    // German nouns start with a capital letter.
    german = german.charAt(0).toUpperCase() + german.slice(1);
  }

  if (!german) return { error: t("Please enter the German word.") };
  if (!english) return { error: t("Please enter what it means in English.") };
  if (course === "de" && input.type === "noun" && !article) return { error: t("Please choose der, die or das for this noun.") };

  return {
    item: {
      id,
      german,
      article,
      english,
      type: input.type,
      exampleGerman: input.exampleGerman?.trim() ?? "",
      exampleEnglish: input.exampleEnglish?.trim() ?? "",
    },
  };
}

/** Turns a set into words that the exercises understand. */
export function setToWords(set: MySet): GermanWord[] {
  return set.items.map((item) => ({
    id: item.id,
    key: `my-${set.id}:${item.id}`,
    topicId: `my-${set.id}`,
    german: item.german,
    article: item.article,
    plural: null,
    english: item.english,
    type: item.type as WordType,
    level: "A1",
    example: { german: item.exampleGerman, english: item.exampleEnglish },
  }));
}
