// Tests for English plurals. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { getEnglishPlural, regularPlural } from "./english.ts";

test("regular plurals", () => {
  assert.equal(regularPlural("book"), "books");
  assert.equal(regularPlural("bus"), "buses");
  assert.equal(regularPlural("church"), "churches");
  assert.equal(regularPlural("city"), "cities");
  assert.equal(regularPlural("day"), "days");
});

test("the plural belongs to the first meaning; irregular and missing plurals come from the entry", () => {
  assert.equal(getEnglishPlural({ english: "friend (male) / boyfriend" }), "friends");
  assert.equal(getEnglishPlural({ english: "child", englishPlural: "children" }), "children");
  assert.equal(getEnglishPlural({ english: "snow", englishPlural: null }), null);
});
