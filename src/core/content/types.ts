/**
 * The typed schema for learning content.
 * Every JSON file in src/content/ must match the `TopicFile` type below.
 */

/** CEFR level of a word. The app currently covers A1 and A2. */
export type Level = "A1" | "A2";

/** German grammatical gender, shown as the article. */
export type Article = "der" | "die" | "das";

/** What kind of word an entry is. Only nouns have an article and a plural. */
export type WordType = "noun" | "verb" | "adjective" | "adverb" | "number" | "phrase";

/** A German sentence that uses the word, with its English translation. */
export type Example = {
  german: string;
  english: string;
};

/** One vocabulary entry, exactly as written in a topic JSON file. */
export type WordEntry = {
  /** Unique within its topic, kebab-case ASCII, e.g. "apfel". Never change it: progress is saved by id. */
  id: string;
  /** The German word or phrase, without the article, e.g. "Apfel". */
  german: string;
  /** "der", "die" or "das" for nouns; null for everything else. */
  article: Article | null;
  /**
   * Plural form without the article, e.g. "Äpfel"; null if there is none (or not a noun).
   * Words that only exist in the plural repeat it: "Eltern" → plural "Eltern", article "die".
   */
  plural: string | null;
  /** English meaning, American English first. Several meanings are separated by " / ", e.g. "please / you're welcome". */
  english: string;
  /**
   * Other German words that are also right for the English meaning, nouns with their article,
   * e.g. ["dekorieren"] or ["der Lift"]. Accepted when translating, but not in a dictation.
   */
  synonyms?: string[];
  /** For the English course: other right English answers, including British ones, e.g. ["flat"] for "apartment". */
  englishSynonyms?: string[];
  /**
   * For the English course: the plural of the first English meaning, only if it is irregular
   * ("children") or missing (null, e.g. "advice"). Regular plurals come from getEnglishPlural() in core/english.ts.
   */
  englishPlural?: string | null;
  type: WordType;
  level: Level;
  example: Example;
};

/** The shape of one topic JSON file. */
export type TopicFile = {
  /** Unique kebab-case id; must match the file name (food.json → "food"). */
  id: string;
  title: string;
  /** An emoji. */
  icon: string;
  description: string;
  words: WordEntry[];
};

/** A word as the app uses it: the entry plus where it comes from. */
export type Word = WordEntry & {
  /** Globally unique key, "<topicId>:<wordId>", e.g. "food:apfel". Use this to save progress. */
  key: string;
  topicId: string;
};

/** A topic as the app uses it. */
export type Topic = Omit<TopicFile, "words"> & {
  words: Word[];
};
