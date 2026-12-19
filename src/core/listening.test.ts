// Tests for pronunciation scores. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { pronunciationScore, scoreLabel } from "./listening.ts";

test("exact match scores 100, case and punctuation don't matter", () => {
  assert.equal(pronunciationScore(["Guten Morgen!"], "guten Morgen"), 100);
});

test("the article may be left out", () => {
  assert.equal(pronunciationScore(["Apfel"], "der Apfel"), 100);
});

test("the best of several guesses counts", () => {
  assert.equal(pronunciationScore(["Abfall", "Apfel"], "der Apfel"), 100);
});

test("close is high, different is low, nothing is 0", () => {
  assert.ok(pronunciationScore(["Apfeln"], "Apfel") >= 70);
  assert.ok(pronunciationScore(["Haus"], "Apfel") < 40);
  assert.equal(pronunciationScore([], "Apfel"), 0);
  assert.equal(scoreLabel(95).good, true);
  assert.equal(scoreLabel(20).good, false);
});
