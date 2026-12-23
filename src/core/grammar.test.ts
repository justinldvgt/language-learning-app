// Tests for grammar notes. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Word } from "./content/index.ts";
import { getArticleHint, getGrammarNotes } from "./grammar.ts";

/** Makes a minimal word of any type for testing. */
function word(german: string, type: Word["type"], english = ""): Word {
  return { ...noun(german, "der"), article: null, type, english };
}

/** Makes a minimal noun for testing. */
function noun(german: string, article: "der" | "die" | "das", plural: string | null = null): Word {
  return {
    id: german.toLowerCase(),
    key: `test:${german.toLowerCase()}`,
    topicId: "test",
    german,
    article,
    plural,
    english: "",
    type: "noun",
    level: "A1",
    example: { german: "", english: "" },
  };
}

test("hints match the real article", () => {
  assert.match(getArticleHint(noun("Mädchen", "das", "Mädchen"))!, /-chen/);
  assert.match(getArticleHint(noun("Wohnung", "die", "Wohnungen"))!, /-ung/);
  assert.match(getArticleHint(noun("Lehrerin", "die", "Lehrerinnen"))!, /-in/);
  assert.match(getArticleHint(noun("Montag", "der", "Montage"))!, /Days/);
  assert.match(getArticleHint(noun("Küche", "die", "Küchen"))!, /-e/);
});

test("no hint when the rule would be wrong or none applies", () => {
  assert.equal(getArticleHint(noun("Junge", "der", "Jungen")), null); // -e but der
  assert.equal(getArticleHint(noun("Tisch", "der", "Tische")), null);
});

test("regular verbs get their forms; special verbs get their own note", () => {
  assert.deepEqual(getGrammarNotes(word("trinken", "verb")), ["Regular in the present tense: ich trinke, du trinkst, er/sie trinkt."]);
  assert.match(getGrammarNotes(word("fahren", "verb"))[0], /du fährst/);
  assert.match(getGrammarNotes(word("anrufen", "verb"))[0], /Separable/);
  assert.match(getGrammarNotes(word("knabbern", "verb"))[0], /infinitive/); // unknown verb → general note
});

test("numbers, phrases and adverbs", () => {
  assert.match(getGrammarNotes(word("einundzwanzig", "number"))[0], /ones come first/);
  assert.match(getGrammarNotes(word("dreizehn", "number"))[0], /\+ zehn/);
  assert.match(getGrammarNotes(word("Auf Wiedersehen", "phrase", "goodbye (formal)"))[0], /Sie/);
  assert.deepEqual(getGrammarNotes(word("ja", "phrase", "yes")), []);
  assert.match(getGrammarNotes(word("heute", "adverb"))[0], /Heute lerne ich/);
});

test("mistakes add an explanation", () => {
  // No rule for Tisch: only after a mistake the general gender note appears.
  assert.deepEqual(getGrammarNotes(noun("Tisch", "der", "Tische")), []);
  const notes = getGrammarNotes(noun("Tisch", "der", "Tische"), { mistake: "article" });
  assert.match(notes[0], /der \(masculine\)/);
  assert.match(notes[1], /Plural: die Tische/);
  assert.match(getGrammarNotes(noun("Küche", "die", "Küchen"), { mistake: "spelling" })[0], /ä, ö, ü/);
});

test("plural-only nouns explain the article and don't repeat the plural", () => {
  const notes = getGrammarNotes(noun("Leute", "die", "Leute"), { mistake: "article" });
  assert.equal(notes.length, 1);
  assert.match(notes[0], /plural article is always die/);
});

test("time words use a tense that fits; question words get their own note", () => {
  assert.match(getGrammarNotes(word("gestern", "adverb"))[0], /Gestern habe ich Deutsch gelernt/);
  assert.match(getGrammarNotes(word("wo", "adverb"))[0], /Question word/);
  assert.match(getGrammarNotes(word("nächste", "adjective"))[0], /nächstes Jahr/);
});
