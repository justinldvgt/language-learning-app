/**
 * Content loader: finds every JSON file in src/content/ and turns it into
 * typed topics and words. Adding a topic = adding a JSON file; nothing else to change.
 */
import type { GermanWord, Level, SwedishEntry, SwedishWord, Topic, TopicFile, Word, WordEntry } from "./types.ts";
import { getCourse, type Course } from "../course.ts";
import { getLevelFilter } from "../settings.ts";
import { validateTopic } from "./validate.ts";

// Vite reads all topic files at build time. Keys look like "../../content/food.json".
const files = import.meta.glob<TopicFile>("../../content/*.json", {
  eager: true,
  import: "default",
});
/** Words that only the English course has (B1 and B2), in the same format. */
const englishFiles = import.meta.glob<TopicFile>("../../content/en/*.json", {
  eager: true,
  import: "default",
});
const swedishFiles = import.meta.glob<TopicFile<SwedishEntry>>("../../content/sv/*.json", {
  eager: true,
  import: "default",
});

/** Fixed order for the built-in topics; any new topic is added after them, A–Z. */
const TOPIC_ORDER = [
  "greetings", "everyday", "family", "feelings", "food", "numbers", "time", "weather", "home", "city",
  "travel", "shopping", "clothes", "health", "work", "school", "hobbies", "nature", "technology",
  // Only in the English course: B1 and B2.
  "en-opinions", "en-linking-words", "en-phrasal-verbs", "en-career", "en-society", "en-environment", "en-media", "en-mind", "en-character", "en-money",
  // Swedish: B1 topics, everyday topics, B2 topics, then Business Swedish.
  "sv-work", "sv-society", "sv-feelings", "sv-everyday-life", "sv-nature-climate", "sv-health", "sv-linking-words", "sv-key-verbs",
  "sv-particle-verbs", "sv-housing", "sv-food", "sv-travel", "sv-relationships", "sv-personality", "sv-money", "sv-technology", "sv-culture", "sv-authorities",
  "sv-working-life", "sv-media", "sv-consumption", "sv-education", "sv-wellbeing", "sv-debate",
  "sv-business-interview", "sv-business-email", "sv-business-meetings", "sv-business-contract", "sv-business-negotiation",
];

function sortTopics(a: Topic, b: Topic): number {
  const rank = (id: string) => {
    const index = TOPIC_ORDER.indexOf(id);
    return index === -1 ? TOPIC_ORDER.length : index;
  };
  return rank(a.id) - rank(b.id) || a.title.localeCompare(b.title);
}

/** Adds the key and the topic to every word. */
const placed = <Entry extends WordEntry>(file: TopicFile<Entry>) =>
  file.words.map((entry) => ({ ...entry, key: `${file.id}:${entry.id}`, topicId: file.id }));

const readGermanEntries = (found: Record<string, TopicFile>): Topic[] => Object.entries(found)
  .map(([path, file]) => {
    // During development, report content mistakes in the browser console.
    if (import.meta.env.DEV) {
      const fileName = path.split("/").pop()!;
      for (const problem of validateTopic(file, fileName)) console.warn(`[content] ${problem}`);
    }
    const words: GermanWord[] = placed(file);
    return { ...file, words };
  })
  .sort(sortTopics);

const germanTopics = readGermanEntries(files);
const onlyEnglishTopics = readGermanEntries(englishFiles);

// Checked by scripts/check-content-sv.ts.
const swedishTopics: Topic[] = Object.values(swedishFiles)
  .map((file) => {
    const words: SwedishWord[] = placed(file);
    return { ...file, words };
  })
  .sort(sortTopics);

const COURSE_TOPICS: Record<Course, Topic[]> = { de: germanTopics, en: [...germanTopics, ...onlyEnglishTopics], sv: swedishTopics };
const wordsOf = (topics: Topic[]): Word[] => topics.flatMap((topic) => topic.words);
const COURSE_WORDS: Record<Course, Word[]> = { de: wordsOf(COURSE_TOPICS.de), en: wordsOf(COURSE_TOPICS.en), sv: wordsOf(COURSE_TOPICS.sv) };
const wordsByKey = new Map([...COURSE_WORDS.en, ...COURSE_WORDS.sv].map((word) => [word.key, word]));

/** All topics of the current course, in display order. English has all German ones and ten more. */
export function getTopics(): Topic[] {
  return COURSE_TOPICS[getCourse()];
}

/** One topic by id, e.g. getTopic("food"). */
export function getTopic(id: string): Topic | undefined {
  return getTopics().find((topic) => topic.id === id);
}

/** Every word of the current course. */
export function getAllWords(): Word[] {
  return COURSE_WORDS[getCourse()];
}

/** One word by its key, e.g. getWord("food:apfel"), from any course. */
export function getWord(key: string): Word | undefined {
  return wordsByKey.get(key);
}

/** Options for filtering words. Leave a field out to not filter by it. */
export type WordFilter = {
  topicIds?: string[];
  /** Leave out to use the learner's level setting. */
  levels?: Level[];
  /** Only nouns (they have an article and plural), e.g. for the der/die/das quiz. */
  nounsOnly?: boolean;
};

/**
 * Words matching all given filters.
 * If `levels` is left out, the learner's level setting (Settings screen) is used,
 * so every module respects it automatically.
 */
export function getWords(filter: WordFilter = {}): Word[] {
  const levels = filter.levels ?? getLevelFilter();
  return getAllWords().filter(
    (word) =>
      (!filter.topicIds || filter.topicIds.includes(word.topicId)) &&
      levels.includes(word.level) &&
      (!filter.nounsOnly || word.type === "noun"),
  );
}

export { isGermanWord, withArticle } from "../words.ts";
