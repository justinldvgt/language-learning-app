// Tests for article hints. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Word } from "../../core/content/index.ts";
import { getArticleHint } from "./hints.ts";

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
