// Tests for the Christmas season dates. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { isChristmasSeason } from "./season.ts";

test("shown from 25 November to 6 January", () => {
  assert.equal(isChristmasSeason(new Date(2026, 10, 24)), false);
  assert.equal(isChristmasSeason(new Date(2026, 10, 25)), true);
  assert.equal(isChristmasSeason(new Date(2026, 11, 19)), true);
  assert.equal(isChristmasSeason(new Date(2027, 0, 6)), true);
  assert.equal(isChristmasSeason(new Date(2027, 0, 7)), false);
  assert.equal(isChristmasSeason(new Date(2027, 6, 1)), false);
});
