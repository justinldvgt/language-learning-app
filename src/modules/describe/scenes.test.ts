import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays } from "../../core/dates.ts";
import type { DoneLog } from "../../core/suggestion.ts";
import { pickScene, SCENES } from "./scenes.ts";

test("one picture a day: every picture comes once before any comes again", () => {
  const done: DoneLog = {};
  const seen: string[] = [];
  let current = SCENES[0].id;
  for (let i = 0; i < SCENES.length * 2; i++) {
    const today = addDays("2026-12-22", i);
    current = pickScene(SCENES, done, current, today);
    seen.push(current);
    done[current] = { count: (done[current]?.count ?? 0) + 1, lastDay: today };
    assert.equal(pickScene(SCENES, done, current, today), current); // stays the same all day
  }
  assert.equal(new Set(seen.slice(0, SCENES.length)).size, SCENES.length);
  assert.equal(new Set(seen.slice(SCENES.length)).size, SCENES.length);
  seen.forEach((id, i) => assert.notEqual(id, seen[i + 1]));
});

test("every picture has its own id", () => {
  assert.equal(new Set(SCENES.map((scene) => scene.id)).size, SCENES.length);
});

test("a picture that wasn't described yet stays", () => {
  assert.equal(pickScene(SCENES, {}, SCENES[2].id, "2026-12-22"), SCENES[2].id);
});
