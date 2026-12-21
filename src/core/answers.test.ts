// Tests for answer checking. Run with: npm test
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { checkGermanAnswer, checkTranslation, editDistance, normalizeGerman } from "./answers.ts";
import type { TopicFile } from "./content/types.ts";
import { validateTopic } from "./content/validate.ts";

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

test("synonyms count when translating, but not in a dictation", () => {
  const schmuecken = { german: "schmücken", article: null, synonyms: ["dekorieren"] };
  assert.deepEqual(checkTranslation("dekorieren", schmuecken, []), {
    verdict: "correct", isCorrect: true, expected: "dekorieren", taughtWord: "schmücken",
  });
  assert.equal(checkTranslation("dekoriern", schmuecken, []).verdict, "typo");
  assert.equal(checkTranslation("schmücken", schmuecken, []).taughtWord, undefined);
  assert.equal(checkTranslation("singen", schmuecken, []).expected, "schmücken");
  assert.equal(checkGermanAnswer("dekorieren", schmuecken).isCorrect, false);
});

test("a synonym has its own article", () => {
  const meer = { german: "Meer", article: "das" as const, synonyms: ["die See", "der Ozean"] };
  assert.equal(checkTranslation("See", meer, []).verdict, "correct");
  assert.equal(checkTranslation("der Ozean", meer, []).verdict, "correct");
  // "der See" is a lake.
  assert.equal(checkTranslation("der See", meer, []).verdict, "wrong-article");
  assert.equal(checkTranslation("der See", meer, []).expected, "die See");
  const silvester = { german: "Silvester", article: "das" as const, synonyms: ["der Silvester"] };
  assert.equal(checkTranslation("der Silvester", silvester, []).verdict, "correct");
  assert.equal(checkTranslation("die Silvester", silvester, []).verdict, "wrong-article");
});

test("every synonym in the content is accepted", () => {
  const folder = new URL("../content/", import.meta.url);
  for (const file of readdirSync(folder).filter((f) => f.endsWith(".json"))) {
    const topic: TopicFile = JSON.parse(readFileSync(new URL(file, folder), "utf8"));
    assert.deepEqual(validateTopic(topic, file), []);
    for (const word of topic.words)
      for (const synonym of word.synonyms ?? [])
        assert.equal(checkTranslation(synonym, word, []).verdict, "correct", `${file}: ${synonym}`);
  }
});

test("a different word from the app is a mistake, not a typo", () => {
  const vocabulary = [{ german: "Butter" }, { german: "verheiratet" }, { german: "Cousin" }];
  const single = { german: "ledig", article: null, synonyms: ["unverheiratet"] };
  assert.equal(checkTranslation("verheiratet", single, vocabulary).verdict, "wrong");
  assert.equal(checkTranslation("verheiratet", single, vocabulary).expected, "ledig");
  assert.equal(checkTranslation("unverheirated", single, vocabulary).verdict, "typo");
  const mutter = { german: "Mutter", article: "die" as const };
  assert.equal(checkTranslation("die Butter", mutter, vocabulary).verdict, "wrong");
  assert.equal(checkTranslation("die Muter", mutter, vocabulary).verdict, "typo");
});
