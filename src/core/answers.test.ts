// Tests for answer checking. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkGermanAnswer, editDistance, normalizeGerman } from "./answers.ts";

const apfel = { german: "Apfel", article: "der" as const };
const strasse = { german: "Straße", article: "die" as const };
const fruehstueck = { german: "Frühstück", article: "das" as const };
const wieGehts = { german: "Wie geht's?", article: null };

const verdict = (input: string, word: { german: string; article: "der" | "die" | "das" | null }) =>
  checkGermanAnswer(input, word).verdict;

test("normalizeGerman handles case, umlauts, ß, punctuation and spaces", () => {
  assert.equal(normalizeGerman("  Die Straße! "), "die strasse");
  assert.equal(normalizeGerman("Frühstück"), "fruehstueck");
  assert.equal(normalizeGerman("Wie geht's?"), "wie gehts");
});

test("ae/oe/ue/ss are accepted for ä/ö/ü/ß", () => {
  assert.equal(verdict("das Fruehstueck", fruehstueck), "correct");
  assert.equal(verdict("die Strasse", strasse), "correct");
  assert.equal(verdict("Frühstück", fruehstueck), "correct");
});

test("the article is optional, but a wrong one is caught", () => {
  assert.equal(verdict("Apfel", apfel), "correct");
  assert.equal(verdict("der apfel", apfel), "correct");
  assert.equal(verdict("die Apfel", apfel), "wrong-article");
  assert.equal(checkGermanAnswer("die Apfel", apfel).isCorrect, false);
});

test("small typos are forgiven, bigger ones are not", () => {
  assert.equal(verdict("der Apfle", apfel), "typo"); // swapped letters = 1 edit
  assert.equal(verdict("der Apfl", apfel), "typo");
  assert.equal(verdict("der Afpl", apfel), "wrong"); // 2 edits in a 5-letter word
  assert.equal(checkGermanAnswer("Apfl", apfel).isCorrect, true);
  assert.equal(verdict("Birne", apfel), "wrong");
  assert.equal(verdict("", apfel), "wrong");
});

test("phrases ignore punctuation", () => {
  assert.equal(verdict("wie gehts", wieGehts), "correct");
  assert.equal(verdict("Wie geht's", wieGehts), "correct");
});

test("editDistance", () => {
  assert.equal(editDistance("apfel", "apfel"), 0);
  assert.equal(editDistance("apfel", "apfl"), 1);
  assert.equal(editDistance("apfle", "apfel"), 1);
  assert.equal(editDistance("kitten", "sitting"), 3);
});
