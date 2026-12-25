import assert from "node:assert/strict";
import { test } from "node:test";
import { checkSentence, pickSentence, type ListeningStats } from "./check.ts";
import { SENTENCES } from "./sentences.ts";
import { ENGLISH_SENTENCES } from "./sentencesEnglish.ts";

const missed = (typed: string, sentence: string) =>
  checkSentence(typed, sentence).words.filter((w) => !w.right).map((w) => w.text);

test("30 short sentences per course with unique ids, A1 before A2", () => {
  for (const [course, list] of [["de", SENTENCES], ["en", ENGLISH_SENTENCES]] as const) {
    assert.equal(list.length, 30);
    assert.equal(new Set(list.map((s) => s.id)).size, 30);
    assert.deepEqual(list.map((s) => s.level), list.map((s) => s.level).sort());
    for (const s of list) {
      assert.ok(s[course].split(" ").length <= 8, s[course]);
      const plain = s[course].toLowerCase().replace(/[^a-zäöüß ]/g, "");
      for (const typed of [s[course], plain]) assert.equal(checkSentence(typed, s[course], course).percent, 100, typed);
    }
  }
});

test("English: short and long forms, digits and o'clock", () => {
  const percent = (typed: string, sentence: string) => checkSentence(typed, sentence, "en").percent;
  assert.equal(percent("I am from a small town in germany", "I'm from a small town in Germany."), 100);
  assert.equal(percent("sorry I do not understand the question", "Sorry, I don't understand the question."), 100);
  assert.equal(percent("I would like a table for 2", "I'd like a table for two."), 100);
  assert.equal(percent("we have dinner at 6 o’clock", "We have dinner at six o'clock."), 100);
  assert.equal(percent("we have dinner at six o clock", "We have dinner at six o'clock."), 100);
  const check = checkSentence("I like a table for two", "I'd like a table for two.", "en");
  assert.deepEqual(check.words.filter((w) => !w.right).map((w) => w.text), ["I'd"]);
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
  for (let i = 0; i < SENTENCES.length + 3; i++) {
    current = pickSentence(SENTENCES, stats, ["A1", "A2"], current).id;
    ids.push(current);
    const failed = i < SENTENCES.length && (current === "tee" || current === "zug");
    stats[current] = { best: failed ? 40 : 100, at: i + 1 };
  }
  assert.deepEqual(ids.slice(0, SENTENCES.length), SENTENCES.map((s) => s.id));
  assert.deepEqual(ids.slice(SENTENCES.length), ["tee", "zug", "bahnhof"]);
  assert.equal(pickSentence(SENTENCES, {}, ["A2"]).level, "A2");
});
