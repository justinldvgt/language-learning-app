/**
 * Content loader: finds every JSON file in src/content/ and turns it into
 * typed topics and words. Adding a topic = adding a JSON file; nothing else to change.
 */
import type { Level, Topic, TopicFile, Word } from "./types.ts";
import { getLevelFilter } from "../settings.ts";
import { validateTopic } from "./validate.ts";

// Vite reads all topic files at build time. Keys look like "../../content/food.json".
const files = import.meta.glob<TopicFile>("../../content/*.json", {
  eager: true,
  import: "default",
});

/** Fixed order for the built-in topics; any new topic is added after them, A–Z. */
const TOPIC_ORDER = [
  "greetings", "everyday", "family", "feelings", "food", "numbers", "time", "weather", "home", "city",
  "travel", "shopping", "clothes", "health", "work", "school", "hobbies", "nature", "technology",
];

function sortTopics(a: Topic, b: Topic): number {
  const rank = (id: string) => {
    const index = TOPIC_ORDER.indexOf(id);
    return index === -1 ? TOPIC_ORDER.length : index;
  };
  return rank(a.id) - rank(b.id) || a.title.localeCompare(b.title);
}

const topics: Topic[] = Object.entries(files)
  .map(([path, file]) => {
    // During development, report content mistakes in the browser console.
    if (import.meta.env.DEV) {
      const fileName = path.split("/").pop()!;
      for (const problem of validateTopic(file, fileName)) console.warn(`[content] ${problem}`);
    }
    const words: Word[] = file.words.map((entry) => ({
      ...entry,
      key: `${file.id}:${entry.id}`,
      topicId: file.id,
    }));
    return { ...file, words };
  })
  .sort(sortTopics);

const allWords: Word[] = topics.flatMap((topic) => topic.words);
const wordsByKey = new Map(allWords.map((word) => [word.key, word]));

/** All topics, in display order. */
export function getTopics(): Topic[] {
  return topics;
}

/** One topic by id, e.g. getTopic("food"). */
export function getTopic(id: string): Topic | undefined {
  return topics.find((topic) => topic.id === id);
}

/** Every word from every topic. */
export function getAllWords(): Word[] {
  return allWords;
}

/** One word by its key, e.g. getWord("food:apfel"). */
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
  return allWords.filter(
    (word) =>
      (!filter.topicIds || filter.topicIds.includes(word.topicId)) &&
      levels.includes(word.level) &&
      (!filter.nounsOnly || word.type === "noun"),
  );
}

/** "der Apfel" for nouns, "essen" for everything else. */
export function withArticle(word: Pick<Word, "article" | "german">): string {
  return word.article ? `${word.article} ${word.german}` : word.german;
}
