import { test } from "node:test";
import assert from "node:assert/strict";
import { shouldRemind, showsRewards } from "./reminder.ts";

const base = { configured: true, loggedIn: false, hiddenUntil: null, today: "2026-12-21" };

test("reminds only people who aren't logged in", () => {
  assert.equal(shouldRemind(base), true);
  assert.equal(shouldRemind({ ...base, loggedIn: true }), false);
  assert.equal(shouldRemind({ ...base, configured: false }), false);
});

test("'Not now' hides the reminder until the given day", () => {
  assert.equal(shouldRemind({ ...base, hiddenUntil: "2026-12-24" }), false);
  assert.equal(shouldRemind({ ...base, hiddenUntil: "2026-12-24", today: "2026-12-24" }), true);
});

test("XP and streaks are only shown when logged in (or if accounts are switched off)", () => {
  assert.equal(showsRewards({ configured: true, loggedIn: false }), false);
  assert.equal(showsRewards({ configured: true, loggedIn: true }), true);
  assert.equal(showsRewards({ configured: false, loggedIn: false }), true);
});
