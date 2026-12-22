import assert from "node:assert/strict";
import { test } from "node:test";
import { checkSentence, pickSentence, type ListeningStats } from "./check.ts";
import { SENTENCES } from "./sentences.ts";

const missed = (typed: string, sentence: string) =>
  checkSentence(typed, sentence).words.filter((w) => !w.right).map((w) => w.text);

test("15 short sentences with unique ids, A1 before A2", () => {
  assert.equal(SENTENCES.length, 15);
  assert.equal(new Set(SENTENCES.map((s) => s.id)).size, 15);
  assert.deepEqual(SENTENCES.map((s) => s.level), SENTENCES.map((s) => s.level).sort());
  for (const s of SENTENCES) {
    assert.ok(s.de.split(" ").length <= 8, s.de);
    assert.equal(checkSentence(s.de, s.de).percent, 100, s.de);
  }
});

test("capitals, punctuation, ae/oe/ue/ss and digits don't matter", () => {
  assert.equal(checkSentence("heute ist das wetter schoen", "Heute ist das Wetter schön.").percent, 100);
  assert.equal(checkSentence("Wir essen um 7 Uhr", "Wir essen um sieben Uhr.").percent, 100);
  assert.equal(checkSentence("ich lerne deutsch weil ich hier arbeite", "Ich lerne Deutsch, weil ich hier arbeite.").percent, 100);
});

test("only the words that were missed are marked", () => {
  assert.deepEqual(missed("Mein Bruder in Berlin", "Mein Bruder wohnt in Berlin."), ["wohnt"]);
  assert.deepEqual(missed("Hast du ein Stift", "Hast du einen Stift?"), ["einen"]);
  assert.equal(checkSentence("Mein Bruder in Berlin", "Mein Bruder wohnt in Berlin.").passed, true); // 4 of 5
  assert.equal(checkSentence("Hast du ein Stift", "Hast du einen Stift?").passed, false); // 3 of 4
});

test("nonsense and extra words cost points", () => {
  assert.equal(checkSentence("jjjj", "Wo ist der Bahnhof?").percent, 0);
  assert.equal(checkSentence("Wo ist denn hier der Bahnhof bitte schnell", "Wo ist der Bahnhof?").percent, 50);
});

test("all sentences come once, then the ones that weren't understood", () => {
  const stats: ListeningStats = {};
  const ids: string[] = [];
  let current: string | undefined;
  for (let i = 0; i < 18; i++) {
    current = pickSentence(SENTENCES, stats, ["A1", "A2"], current).id;
    ids.push(current);
    const failed = i < 15 && (current === "tee" || current === "zug");
    stats[current] = { best: failed ? 40 : 100, at: i + 1 };
  }
  assert.deepEqual(ids.slice(0, 15), SENTENCES.map((s) => s.id));
  assert.deepEqual(ids.slice(15), ["tee", "zug", "bahnhof"]);
  assert.equal(pickSentence(SENTENCES, {}, ["A2"]).level, "A2");
});
