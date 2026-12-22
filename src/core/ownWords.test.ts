// Tests for the learner's own exercise sets. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { makeItem, setToWords, type MyItem } from "./ownWords.ts";

const base = { english: "apple", type: "noun" as const, article: null };

test("'der Apfel' is split into article and noun", () => {
  const result = makeItem({ ...base, german: "  der   apfel " }, "x");
  assert.ok("item" in result);
  assert.equal(result.item.article, "der");
  assert.equal(result.item.german, "Apfel"); // capitalised
});

test("missing parts give a clear message", () => {
  assert.match((makeItem({ ...base, german: "" }) as { error: string }).error, /German word/);
  assert.match((makeItem({ ...base, german: "Apfel", english: " " }) as { error: string }).error, /English/);
  assert.match((makeItem({ ...base, german: "Apfel" }) as { error: string }).error, /der, die or das/);
});

test("non-nouns keep no article and their spelling", () => {
  const result = makeItem({ german: "laufen", english: "to run", type: "verb", article: "der" }, "y");
  assert.ok("item" in result);
  assert.equal(result.item.article, null);
  assert.equal(result.item.german, "laufen");
});

test("a set becomes words with unique keys", () => {
  const item = (makeItem({ ...base, german: "die Birne", english: "pear" }, "b") as { item: MyItem }).item;
  const [word] = setToWords({ id: "s1", name: "Fruit", items: [item] });
  assert.equal(word.key, "my-s1:b");
  assert.equal(word.article, "die");
  assert.equal(word.example.german, "");
});
