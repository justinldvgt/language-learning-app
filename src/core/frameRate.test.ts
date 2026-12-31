import assert from "node:assert/strict";
import { test } from "node:test";
import { isTooSlow } from "./frameRate.ts";

const frames = (gap: number, count = 20) => Array.from({ length: count }, (_, i) => i * gap);

test("60, 30 and 25 frames per second are fine, 20 are not", () => {
  assert.equal(isTooSlow(frames(1000 / 60)), false);
  assert.equal(isTooSlow(frames(1000 / 30)), false);
  assert.equal(isTooSlow(frames(1000 / 25)), false);
  assert.equal(isTooSlow(frames(1000 / 20)), true);
});

test("one long frame doesn't count as slow", () => {
  assert.equal(isTooSlow([0, 16, 32, 400, 416, 432]), false);
  assert.equal(isTooSlow([]), false);
});
