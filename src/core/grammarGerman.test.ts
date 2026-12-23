/** Every grammar note of every word in the course must be complete in German. */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import type { Word } from "./content/index.ts";
import { getGrammarNotes } from "./grammar.ts";
import { germanNote } from "./grammarGerman.ts";

const DIR = new URL("../content/", import.meta.url);
const words = readdirSync(DIR)
  .filter((file) => file.endsWith(".json"))
  .flatMap((file) => (JSON.parse(readFileSync(new URL(file, DIR), "utf8")) as { words: Word[] }).words);

const ENGLISH =
  /(?<!\p{L})(the|this|that|and|or|of|to|for|with|is|are|it|its|you|your|use|used|add|adds|only|goes|ends|ending|end|noun|nouns|verb|verbs|form|before|after|always|never|first|change|changes|means|word|words|plural article|asking|careful|irregular|regular|separable|reflexive|formal|informal|not|but)(?!\p{L})/u;

test("German grammar notes contain no English", () => {
  assert.ok(words.length > 1000);
  const notes = new Set(words.flatMap((word) => [undefined, "article", "spelling", "other"].flatMap((m) => getGrammarNotes(word, { mistake: m as "article" }))));
  assert.ok(notes.size > 150);
  const left = [...notes].map(germanNote).filter((note) => ENGLISH.test(note.replace(/„I will“/, "")));
  assert.deepEqual(left, []);
});
