// Tests for the Leitner engine and date helpers. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, daysBetween } from "../dates.ts";
import { daysUntilNext, isDue, isLearned, MAX_BOX, review } from "./leitner.ts";

const TODAY = "2026-12-19";

test("a new word: 'good' → box 2 (tomorrow), 'hard'/'again' → box 1 (today)", () => {
  const good = review(undefined, "good", TODAY);
  assert.equal(good.box, 2);
  assert.equal(good.due, "2026-12-20");
  assert.equal(good.reviews, 1);
  assert.equal(review(undefined, "hard", TODAY).box, 1);
  assert.equal(review(undefined, "again", TODAY).due, TODAY);
});

test("'good' moves up one box with a longer interval", () => {
  const box2 = review(undefined, "good", TODAY);
  const box3 = review(box2, "good", TODAY);
  assert.equal(box3.box, 3);
  assert.equal(box3.due, "2026-12-22");
});

test("'good' never goes above the top box", () => {
  let state = review(undefined, "good", TODAY);
  for (let i = 0; i < 10; i++) state = review(state, "good", TODAY);
  assert.equal(state.box, MAX_BOX);
});

test("'hard' keeps the box, 'again' resets to box 1 and counts a lapse", () => {
  const box3 = { box: 3, due: TODAY, lastReviewed: TODAY, reviews: 5, lapses: 0 };
  assert.equal(review(box3, "hard", TODAY).box, 3);
  const reset = review(box3, "again", TODAY);
  assert.equal(reset.box, 1);
  assert.equal(reset.due, TODAY);
  assert.equal(reset.lapses, 1);
});

test("daysUntilNext says when a word comes back, for the hints on the rating buttons", () => {
  assert.equal(daysUntilNext(undefined, "again"), 0);
  assert.equal(daysUntilNext(undefined, "hard"), 0);
  assert.equal(daysUntilNext(undefined, "good"), 1);
  const box3 = { box: 3, due: TODAY, lastReviewed: TODAY, reviews: 5, lapses: 0 };
  assert.equal(daysUntilNext(box3, "again"), 0);
  assert.equal(daysUntilNext(box3, "hard"), 3);
  assert.equal(daysUntilNext(box3, "good"), 7);
});

test("isDue and isLearned", () => {
  const box3 = { box: 3, due: "2026-12-22", lastReviewed: TODAY, reviews: 3, lapses: 0 };
  assert.equal(isDue(undefined, TODAY), false);
  assert.equal(isDue(box3, TODAY), false);
  assert.equal(isDue(box3, "2026-12-22"), true);
  assert.equal(isLearned(box3), true);
  assert.equal(isLearned({ ...box3, box: 2 }), false);
});

test("date helpers handle month and year ends", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2027-03-01", -1), "2027-02-28");
  assert.equal(daysBetween("2026-12-19", "2027-01-02"), 14);
  // Daylight saving time change in Europe (29 March 2026).
  assert.equal(daysBetween("2026-03-28", "2026-03-30"), 2);
});
