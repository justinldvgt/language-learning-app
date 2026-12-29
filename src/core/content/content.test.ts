// Tests for the validator and for all real topic files. Run with: npm test
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { getArticleHint, getGrammarNotes } from "../grammar.ts";
import type { TopicFile, Word, WordEntry } from "./types.ts";
import { findDuplicates, validateTopic } from "./validate.ts";

const dir = join(import.meta.dirname, "..", "..", "content");
const topics: TopicFile[] = readdirSync(dir)
  .filter((name) => name.endsWith(".json"))
  .map((name) => JSON.parse(readFileSync(join(dir, name), "utf8")));
const words = topics.flatMap((topic) => topic.words);
const onlyEnglish: TopicFile[] = readdirSync(join(dir, "en")).map((name) => JSON.parse(readFileSync(join(dir, "en", name), "utf8")));

const entry = (extra: Partial<WordEntry> = {}): WordEntry => ({
  id: "wohnung", german: "Wohnung", article: "die", plural: "Wohnungen", english: "apartment",
  type: "noun", level: "A1", example: { german: "Die Wohnung ist neu.", english: "The apartment is new." }, ...extra,
});
const topic = (id: string, ...list: WordEntry[]): TopicFile => ({ id, title: id, icon: "🏠", description: id, words: list });

test("all topic files are valid, without words that appear twice", () => {
  const all = [...topics, ...onlyEnglish];
  for (const file of all) assert.deepEqual(validateTopic(file, `${file.id}.json`), []);
  assert.deepEqual(findDuplicates(all), []);
  assert.ok(words.length >= 1000);
});

test("the German course stays at A1 and A2; the extra English words are B1 and B2", () => {
  assert.ok(words.every((word) => word.level === "A1" || word.level === "A2"));
  assert.ok(onlyEnglish.length === 10 && onlyEnglish.every((topic) => topic.words.length === 24));
  assert.ok(onlyEnglish.flatMap((topic) => topic.words).every((word) => word.level === "B1" || word.level === "B2"));
});

test("every verb has its own grammar note, and no noun gets a wrong article rule", () => {
  for (const word of words as Word[]) {
    if (word.type === "verb") assert.doesNotMatch(getGrammarNotes(word)[0], /infinitive/, word.german);
    if (/always die/.test(getArticleHint(word) ?? "")) assert.equal(word.article, "die", word.german);
  }
});

test("fields for the English course are checked", () => {
  assert.deepEqual(validateTopic(topic("home", entry({ englishSynonyms: ["flat"], englishPlural: null })), "home.json"), []);
  assert.match(validateTopic(topic("home", entry({ englishSynonyms: ["Apartment"] })), "home.json")[0], /duplicate/);
  assert.match(validateTopic(topic("home", entry({ englishSynonyms: [] })), "home.json")[0], /leave it out/);
  assert.match(validateTopic(topic("home", entry({ type: "verb", article: null, plural: null, englishPlural: "x" })), "home.json")[0], /only nouns/);
});

test("the same word in two topics is reported", () => {
  assert.match(findDuplicates([topic("home", entry()), topic("city", entry({ id: "x" }))])[0], /already in home/);
});
