/**
 * Checks that a topic JSON file follows the schema in types.ts.
 * Returns a list of readable problems (empty list = all good).
 * Used by the loader during development and by `npm run check-content`.
 * Plain TypeScript with no imports at runtime, so Node can run it directly.
 */
import type { TopicFile } from "./types.ts";

const ARTICLES = ["der", "die", "das"];
const LEVELS = ["A1", "A2"];
const TYPES = ["noun", "verb", "adjective", "adverb", "number", "phrase"];
const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const isText = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

/**
 * @param data      the parsed JSON
 * @param fileName  e.g. "food.json", used for messages and to check the topic id
 */
export function validateTopic(data: unknown, fileName: string): string[] {
  const problems: string[] = [];
  const add = (message: string) => problems.push(`${fileName}: ${message}`);

  if (typeof data !== "object" || data === null) {
    add("file must contain a JSON object");
    return problems;
  }
  const topic = data as Partial<TopicFile>;

  // Topic fields
  const expectedId = fileName.replace(/\.json$/, "");
  if (topic.id !== expectedId) add(`"id" must be "${expectedId}" (same as the file name)`);
  for (const field of ["title", "icon", "description"] as const) {
    if (!isText(topic[field])) add(`"${field}" is missing or empty`);
  }
  if (!Array.isArray(topic.words) || topic.words.length === 0) {
    add(`"words" must be a non-empty list`);
    return problems;
  }

  // Word fields
  const seenIds = new Set<string>();
  topic.words.forEach((word, index) => {
    const where = `word ${index + 1} (${word?.german ?? "?"})`;

    if (!isText(word.id) || !ID_PATTERN.test(word.id)) {
      add(`${where}: "id" must be kebab-case ASCII, e.g. "bread-roll"`);
    } else if (seenIds.has(word.id)) {
      add(`${where}: duplicate id "${word.id}"`);
    } else {
      seenIds.add(word.id);
    }

    if (!isText(word.german)) add(`${where}: "german" is missing`);
    if (!isText(word.english)) add(`${where}: "english" is missing`);
    if (!TYPES.includes(word.type)) add(`${where}: "type" must be one of ${TYPES.join(", ")}`);
    if (!LEVELS.includes(word.level)) add(`${where}: "level" must be one of ${LEVELS.join(", ")}`);

    if (word.synonyms !== undefined) {
      const main = word.article ? `${word.article} ${word.german}` : word.german;
      if (!Array.isArray(word.synonyms) || word.synonyms.length === 0 || !word.synonyms.every(isText)) {
        add(`${where}: "synonyms" must be a list of texts (leave it out if there are none)`);
      } else {
        if (new Set([main, ...word.synonyms]).size !== word.synonyms.length + 1) add(`${where}: duplicate in "synonyms"`);
        if (word.type === "noun" && !word.synonyms.every((s) => /^(der|die|das) \S/.test(s)))
          add(`${where}: synonyms of nouns need their article, e.g. "der Lift"`);
      }
    }

    // Nouns need an article; other word types must not have one.
    if (word.type === "noun") {
      if (!ARTICLES.includes(word.article as string)) add(`${where}: nouns need "article": der, die or das`);
      if (word.plural !== null && !isText(word.plural)) add(`${where}: "plural" must be text or null`);
    } else {
      if (word.article !== null) add(`${where}: only nouns have an article (use null)`);
      if (word.plural !== null) add(`${where}: only nouns have a plural (use null)`);
    }

    if (!isText(word.example?.german) || !isText(word.example?.english)) {
      add(`${where}: "example" needs both "german" and "english"`);
    }
  });

  return problems;
}
