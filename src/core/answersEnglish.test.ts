// Tests for checking typed English answers. Run with: npm test
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { checkEnglishAnswer, checkEnglishDictation } from "./answersEnglish.ts";
import type { TopicFile, WordEntry } from "./content/types.ts";
import { firstMeaning, meaningsOf } from "./english.ts";

const folder = new URL("../content/", import.meta.url);
const words: WordEntry[] = readdirSync(folder)
  .filter((file) => file.endsWith(".json"))
  .flatMap((file) => (JSON.parse(readFileSync(new URL(file, folder), "utf8")) as TopicFile).words);

const word = (german: string) => words.find((w) => w.german === german)!;
const verdict = (german: string, input: string) => checkEnglishAnswer(input, word(german), words).verdict;

test("every meaning and synonym of every word is right", () => {
  for (const w of words) {
    for (const answer of [w.english, ...meaningsOf(w.english), ...(w.englishSynonyms ?? [])]) {
      if (answer === w.english && w.english.includes(" / ")) continue; // nobody types the slash
      assert.equal(checkEnglishAnswer(answer, w, words).verdict, "correct", `${w.german}: ${answer}`);
    }
    assert.equal(checkEnglishDictation(firstMeaning(w.english), w).verdict, "correct", w.german);
  }
});

test("to, a and the are optional", () => {
  assert.equal(verdict("Weg", "the path"), "correct");
  assert.equal(verdict("Weg", "way"), "correct");
  assert.equal(verdict("gehen", "walk"), "correct");
  assert.equal(verdict("gehen", "to go"), "correct");
});

test("British words and spellings are right; the taught word is shown", () => {
  assert.deepEqual(checkEnglishAnswer("flat", word("Wohnung"), words), {
    verdict: "correct", isCorrect: true, expected: "apartment", taughtWord: "apartment",
  });
  assert.equal(verdict("Farbe", "colour"), "correct");
  assert.equal(verdict("grau", "grey"), "correct");
});

test("short and long forms, punctuation and accents", () => {
  assert.equal(verdict("Ich verstehe nicht", "I do not understand"), "correct");
  assert.equal(verdict("Ich verstehe nicht", "i dont understand."), "correct");
  assert.equal(verdict("Wie heißt du?", "What’s your name"), "correct");
  assert.equal(verdict("Ich möchte …", "I would like"), "correct");
  assert.equal(verdict("Lebenslauf", "resume"), "correct");
  assert.equal(verdict("Eis", "icecream"), "correct");
});

test("small typos are forgiven, other words of the app are not typos", () => {
  assert.equal(verdict("Fahrrad", "bicycel"), "typo");
  assert.equal(checkEnglishAnswer("bicycel", word("Fahrrad"), words).expected, "bicycle");
  assert.equal(verdict("Mutter", "bread"), "wrong");
  assert.equal(verdict("Vater", ""), "wrong");
  assert.equal(verdict("Küche", "chicken"), "wrong"); // kitchen
});

test("dictation: only the spoken word, but British spellings of it", () => {
  assert.equal(checkEnglishDictation("colour", word("Farbe")).verdict, "correct");
  assert.equal(checkEnglishDictation("flat", word("Wohnung")).isCorrect, false);
  assert.equal(checkEnglishDictation("path", word("Weg")).isCorrect, false);
});
