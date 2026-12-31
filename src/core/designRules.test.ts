import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

/** Design rules that are easy to break by accident (see "Design rules" in PLAN.md). */
const SRC = join(import.meta.dirname, "..");
const files = readdirSync(SRC, { recursive: true, encoding: "utf8" })
  .filter((name) => /\.(tsx|css)$/.test(name) && !name.startsWith(join("themes", "canamany")))
  .map((name) => ({ name, text: readFileSync(join(SRC, name), "utf8").replace(/\/\*[\s\S]*?\*\//g, "") }));

function findAll(pattern: RegExp): string[] {
  return files.filter(({ text }) => pattern.test(text)).map(({ name }) => name);
}

test("the focus ring is never removed", () => {
  assert.deepEqual(findAll(/outline-none|outline-hidden|outline-0|outline:\s*(none|0)/), []);
});

test("heights use svh, so pages don't jump when a phone hides its address bar", () => {
  assert.deepEqual(findAll(/\d(vh|dvh|lvh|vmax|vmin)\b|\b(min-|max-)?h-(screen|dvh|lvh)\b/), []);
});

test("bars move with a transform instead of changing their width", () => {
  assert.deepEqual(findAll(/transition-all|transition-\[(width|height)/), []);
});

test("no two-colour gradients: they show bands and hard ends", () => {
  assert.deepEqual(findAll(/bg-(linear|radial|gradient)-/), []);
  const css = files.find(({ name }) => name === "index.css")!.text;
  for (const line of css.split("\n").filter((text) => text.includes("gradient("))) {
    assert.ok(line.split("%").length > 7, `Not eased: ${line.trim()}`);
  }
});
