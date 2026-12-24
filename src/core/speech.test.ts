// Tests for German voice selection. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { chooseVoice, isSpeechSupported, speak, toSentences, toSpoken } from "./speech.ts";

const chooseGermanVoice = (voices: ReturnType<typeof voice>[]) => chooseVoice(voices, "de-DE");
const voice = (name: string, lang: string) => ({ name, lang, localService: true });

test("returns null when there is no German voice", () => {
  assert.equal(chooseGermanVoice([voice("Samantha", "en-US")]), null);
  assert.equal(chooseGermanVoice([]), null);
});

test("prefers de-DE over other German variants", () => {
  const picked = chooseGermanVoice([voice("Swiss", "de-CH"), voice("Anna", "de-DE"), voice("Tom", "en-US")]);
  assert.equal(picked?.name, "Anna");
});

test("prefers premium/enhanced voices, and accepts de_DE spelling", () => {
  const picked = chooseGermanVoice([voice("Anna", "de-DE"), voice("Anna (Enhanced)", "de_DE")]);
  assert.equal(picked?.name, "Anna (Enhanced)");
});

test("avoids robotic novelty voices", () => {
  const picked = chooseGermanVoice([
    voice("Eddy (Deutsch (Deutschland))", "de-DE"),
    voice("Grandma (Deutsch (Deutschland))", "de-DE"),
    voice("Anna", "de-DE"),
  ]);
  assert.equal(picked?.name, "Anna");
  // …but still uses one if it's the only German voice.
  assert.equal(chooseGermanVoice([voice("Rocko (Deutsch)", "de-DE")])?.name, "Rocko (Deutsch)");
});

test("speak() does nothing outside a browser", () => {
  assert.equal(isSpeechSupported(), false);
  assert.equal(speak("Hallo"), null);
});

test("toSentences splits a paragraph, but not dates", () => {
  assert.deepEqual(toSentences("Er ist da! „Hallo“, sagt sie. „Komm rein!“ Es ist der 6. Dezember. Gut?"), [
    "Er ist da!", "„Hallo“, sagt sie.", "„Komm rein!“", "Es ist der 6. Dezember.", "Gut?",
  ]);
});

test("toSentences works with English quotes and titles", () => {
  assert.deepEqual(toSentences("Mrs. Lopez laughs. “I'm Ben,” says the man. “Hi!” It is hot in the U.S. and Canada."), [
    "Mrs. Lopez laughs.", "“I'm Ben,” says the man.", "“Hi!”", "It is hot in the U.S. and Canada.",
  ]);
});

test("English: prefers an American voice", () => {
  const voices = [voice("Anna", "de-DE"), voice("Daniel", "en-GB"), voice("Samantha", "en-US")];
  assert.equal(chooseVoice(voices, "en-US")?.name, "Samantha");
  assert.equal(chooseVoice(voices.slice(0, 2), "en-US")?.name, "Daniel");
});

test("English: no joke voices, also with their names on a German device", () => {
  const voices = ["Albert", "Flüstern", "Fred", "Monster", "Zellen", "Samantha"].map((name) => voice(name, "en-US"));
  assert.equal(chooseVoice(voices, "en-US")?.name, "Samantha");
  assert.equal(chooseVoice([voice("Flüstern", "en-US"), voice("Eddy (Englisch)", "en-US"), voice("Daniel", "en-GB")], "en-US")?.name, "Daniel");
});

test("notes and slashes aren't read out", () => {
  assert.equal(toSpoken("friend (male) / boyfriend"), "friend, boyfriend");
  assert.equal(toSpoken("Ich heiße …"), "Ich heiße ");
});
