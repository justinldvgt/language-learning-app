/**
 * The typed schema for learning content.
 * Every JSON file in src/content/ must match the `TopicFile` type below.
 */

/** CEFR level of a word. The German course covers A1 and A2, the English one A1 to B2, the Swedish one B1 and B2. */
export type Level = "A1" | "A2" | "B1" | "B2";

/** German grammatical gender, shown as the article. */
export type Article = "der" | "die" | "das";
export type SwedishArticle = "en" | "ett";

/** What kind of word an entry is. Only nouns have an article and a plural. */
export type WordType = "noun" | "verb" | "adjective" | "adverb" | "number" | "phrase" | "conjunction";

/** A German sentence that uses the word, with its English translation. */
export type Example = {
  german: string;
  english: string;
};

/** One German–English entry, exactly as written in src/content/*.json (German and English course) and src/content/en/*.json (only the English course). */
export type GermanEntry = {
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

/** One Swedish entry, exactly as written in src/content/sv/*.json. */
export type SwedishEntry = {
  /** Unique within its topic, lowercase ASCII (å ä ö → a a o). Never change it: progress is saved by id. */
  id: string;
  /** Without "en", "ett" or "att", e.g. "lön" or "ansöka". */
  swedish: string;
  /** "en" or "ett" for nouns; null for everything else. */
  article: SwedishArticle | null;
  /** "lönen"; null for other word types. */
  definite: string | null;
  /** "löner"; null if there is no usual plural (or not a noun). */
  plural: string | null;
  /** Several meanings are separated by " / ". */
  english: string;
  /** Other Swedish answers that are also right, nouns with their article, e.g. ["ett jobb"]. */
  synonyms?: string[];
  type: WordType;
  level: Level;
  example: { swedish: string; english: string };
};

/** A union on purpose: TypeScript then reports code that reads `word.german` without checking the course. */
export type WordEntry = GermanEntry | SwedishEntry;

/** The shape of one topic JSON file (German–English unless said otherwise). */
export type TopicFile<Entry extends WordEntry = GermanEntry> = {
  /** Unique kebab-case id; must match the file name (food.json → "food"). */
  id: string;
  title: string;
  /** An emoji. */
  icon: string;
  description: string;
  words: Entry[];
};

type WordPlace = {
  /** Globally unique key, "<topicId>:<wordId>", e.g. "food:apfel". Use this to save progress. */
  key: string;
  topicId: string;
};

/** A word as the app uses it: the entry plus where it comes from. */
export type GermanWord = GermanEntry & WordPlace;
export type SwedishWord = SwedishEntry & WordPlace;
export type Word = GermanWord | SwedishWord;

/** A topic as the app uses it. */
export type Topic = Omit<TopicFile, "words"> & {
  words: Word[];
};
