import assert from "node:assert/strict";
import { test } from "node:test";
import { markNote, markWord, parseEmphasis } from "./emphasis.ts";

test("parseEmphasis splits bold, italic and plain text", () => {
  assert.deepEqual(parseEmphasis("a **b** and *c*"), [
    { text: "a ", kind: "plain" },
    { text: "b", kind: "strong" },
    { text: " and ", kind: "plain" },
    { text: "c", kind: "em" },
  ]);
  assert.deepEqual(parseEmphasis("2 * 3"), [{ text: "2 * 3", kind: "plain" }]);
});

test("markNote marks the rule, articles, endings and prefixes", () => {
  assert.equal(markNote("Nouns ending in -ung are always die."), "Nouns ending in **-ung** are always **die**.");
  assert.equal(markNote("Regular verb: ich liebe."), "**Regular verb:** ich liebe.");
  assert.equal(markNote("After ß the du-form only adds -t."), "After ß the du-form only adds **-t**.");
  assert.equal(markNote("one-and-twenty, dieser"), "one-and-twenty, dieser");
});

test("markWord marks the practised word only", () => {
  assert.equal(markWord("Der Apfel ist rot.", "Apfel"), "Der **Apfel** ist rot.");
  assert.equal(markWord("Die Kinder spielen.", "Kind"), "Die **Kinder** spielen.");
  assert.equal(markWord("Das ist alles.", "alt"), "Das ist alles.");
  assert.equal(markWord("Ich heiße Anna.", "Ich heiße …"), "Ich heiße Anna.");
});
