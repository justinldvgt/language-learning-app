import assert from "node:assert/strict";
import { test } from "node:test";
import type { Level } from "./content/types.ts";
import { addDays } from "./dates.ts";
import { pickForToday, type DoneLog } from "./suggestion.ts";

const item = (id: string, level: Level = "A1") => ({ id, level });
const items = [item("a"), item("b"), item("c"), item("d", "A2")];
const both: Level[] = ["A1", "A2"];
const start = "2026-12-22";

/** Does the suggested item every day and returns the ids. */
function simulate(days: number, passes: (id: string) => boolean, levels = both): string[] {
  const done: DoneLog = {};
  const passed = new Set<string>();
  return Array.from({ length: days }, (_, i) => {
    const options = { today: addDays(start, i), levels, isPassed: (id: string) => passed.has(id) };
    const { id } = pickForToday(items, done, options)!;
    done[id] = { count: (done[id]?.count ?? 0) + 1, lastDay: options.today };
    if (passes(id)) passed.add(id);
    assert.equal(pickForToday(items, done, options)!.id, id); // the same all day, also when finished
    return id;
  });
}

test("every item comes once before any comes again", () => {
  assert.deepEqual(simulate(8, () => true), ["a", "b", "c", "d", "a", "b", "c", "d"]);
  assert.deepEqual(simulate(8, () => false), ["a", "b", "c", "d", "a", "b", "c", "d"]);
});

test("an item that isn't passed comes back sooner, but never two days in a row", () => {
  const ids = simulate(10, (id) => id !== "b");
  assert.deepEqual(ids.slice(0, 4), ["a", "b", "c", "d"]);
  assert.equal(ids[4], "b");
  ids.forEach((id, i) => assert.notEqual(id, ids[i + 1]));
});

test("the learner's level comes first", () => {
  assert.deepEqual(simulate(4, () => true, ["A1"]), ["a", "b", "c", "a"]);
  assert.equal(pickForToday(items, {}, { today: start, levels: ["A2"] })?.id, "d");
});

test("a topic the learner chose themselves counts as today's; an empty list gives nothing", () => {
  const done = { c: { count: 1, lastDay: start } };
  assert.equal(pickForToday(items, done, { today: start, levels: both })?.id, "c");
  assert.equal(pickForToday(items, done, { today: addDays(start, 1), levels: both })?.id, "a");
  assert.equal(pickForToday([], {}, { today: start, levels: both }), undefined);
});
