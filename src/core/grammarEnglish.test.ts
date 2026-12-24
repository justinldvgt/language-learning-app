// Tests for the notes and verb forms of the English course. Run with: npm test
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { ALL_QUESTIONS, countKnown, pickQuestions } from "../modules/irregular-verbs/questions.ts";
import type { TopicFile, Word } from "./content/types.ts";
import { firstMeaning, withoutNotes } from "./english.ts";
import { comparative, getEnglishNotes, NOTED_WORDS, thirdPerson } from "./grammarEnglish.ts";
import { formOptions, ingForm, IRREGULAR_VERBS, regularPast } from "./irregularVerbs.ts";

const folder = new URL("../content/", import.meta.url);
const words = readdirSync(folder)
  .filter((file) => file.endsWith(".json"))
  .flatMap((file) => (JSON.parse(readFileSync(new URL(file, folder), "utf8")) as TopicFile).words as Word[]);
const noteOf = (english: string, type: Word["type"], more: Partial<Word> = {}) => getEnglishNotes({ english, type, ...more } as Word)[0];

test("regular forms are spelled correctly", () => {
  const past = { work: "worked", like: "liked", try: "tried", play: "played", stop: "stopped", visit: "visited", rain: "rained", fix: "fixed", snow: "snowed" };
  for (const [base, form] of Object.entries(past)) assert.equal(regularPast(base), form);
  const ing = { make: "making", sit: "sitting", lie: "lying", see: "seeing", be: "being", begin: "beginning", work: "working" };
  for (const [base, form] of Object.entries(ing)) assert.equal(ingForm(base), form);
  assert.deepEqual(["go", "try", "watch", "play", "have"].map(thirdPerson), ["goes", "tries", "watches", "plays", "has"]);
  assert.deepEqual(["big", "happy", "nice", "new", "clean", "shy"].map(comparative), ["bigger", "happier", "nicer", "newer", "cleaner", "shyer"]);
});

test("notes fit the word", () => {
  assert.equal(noteOf("to go / to walk", "verb"), "Irregular: go, went, gone.");
  assert.equal(noteOf("to get up / to stand up", "verb"), "Irregular: get up, got up, gotten up.");
  assert.equal(noteOf("to tidy up / to clean up", "verb"), "Regular: she tidies up, tidying up, tidied up.");
  assert.match(noteOf("child", "noun", { englishPlural: "children" }), /one child, two children/);
  assert.match(noteOf("apple", "noun"), /an apple/);
  assert.match(noteOf("expensive", "adjective"), /more expensive/);
  assert.match(noteOf("to be hungry", "phrase"), /I am hungry/);
});

test("unknown words, e.g. the learner's own, get no wrong rule", () => {
  assert.equal(noteOf("to ride", "verb"), undefined);
  assert.match(noteOf("fun", "adjective"), /never change/);
});

test("every special note belongs to a word of the vocabulary", () => {
  const all = new Set(words.flatMap((w) => [firstMeaning(w.english), withoutNotes(w.english).split(" / ")[0]]).map((text) => text.replace(/^to /, "")));
  assert.deepEqual(NOTED_WORDS.filter((word) => !all.has(word)), []);
});

test("every verb of the vocabulary has a note", () => {
  assert.deepEqual(words.filter((w) => w.type === "verb" && getEnglishNotes(w).length === 0).map((w) => w.english), []);
});

test("irregular verbs: one gap, three different options, the right one first", () => {
  assert.equal(new Set(IRREGULAR_VERBS.map((v) => v.base)).size, IRREGULAR_VERBS.length);
  for (const v of IRREGULAR_VERBS) {
    for (const form of ["past", "participle"] as const) {
      const options = formOptions(v, form);
      assert.equal(v.sentences[form].split("___").length, 2, v.base);
      assert.equal(options[0], v[form]);
      assert.equal(new Set(options).size, 3, v.base);
      assert.ok(!v.alsoRight?.some((other) => options.slice(1).includes(other)), v.base);
    }
  }
});

test("a round has every verb once, and mistakes come first", () => {
  const stats = Object.fromEntries(ALL_QUESTIONS.map((q) => [q.key, { correct: 1, wrong: 0, streak: 1 }]));
  stats["go:past"] = { correct: 0, wrong: 1, streak: 0 };
  const round = pickQuestions(stats, 10);
  assert.equal(round[0].key, "go:past");
  assert.equal(new Set(round.map((q) => q.verb.base)).size, 10);
  assert.equal(countKnown(stats), IRREGULAR_VERBS.length - 1);
});
