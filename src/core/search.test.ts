import assert from "node:assert/strict";
import { test } from "node:test";
import { search } from "./search.ts";

const ITEMS = [
  { title: "Flashcards", description: "**Flip cards** and rate yourself.", keywords: "vocabulary words" },
  { title: "der, die, das", description: "Pick the **right article**.", keywords: "articles gender" },
  { title: "Listen & speak", description: "Hear German, *hören* and type.", keywords: "dictation" },
  { title: "Listening", description: "Hear a sentence." },
  { title: "Mistakes deck", description: "Wrong words as flashcards." },
];
const find = (query: string) => search(ITEMS, query).map((item) => item.title);

test("finds by the start of a title word, ignoring capitals and spaces", () => {
  assert.deepEqual(find("  LIST "), ["Listen & speak", "Listening"]);
  assert.deepEqual(find("speak"), ["Listen & speak"]);
  assert.deepEqual(find("der die"), ["der, die, das"]);
});

test("titles come before keywords and descriptions", () => {
  assert.deepEqual(find("flash"), ["Flashcards", "Mistakes deck"]);
  assert.deepEqual(find("words"), ["Flashcards", "Mistakes deck"]);
  assert.deepEqual(find("gender"), ["der, die, das"]);
});

test("every typed word must match; umlauts work both ways", () => {
  assert.deepEqual(find("listen dictation"), ["Listen & speak"]);
  assert.deepEqual(find("listen gender"), []);
  assert.deepEqual(find("hören"), ["Listen & speak"]);
  assert.deepEqual(find("hoeren"), ["Listen & speak"]);
});

test("nothing typed or only signs: no results", () => {
  assert.deepEqual(find(""), []);
  assert.deepEqual(find(" ** "), []);
});
