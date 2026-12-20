import { test } from "node:test";
import assert from "node:assert/strict";
import { fillReaction, matchReply, nextStepIndex, rawWords, suggestReply, validateScenarios } from "./dialogue.ts";
import { lookupGlossary, splitWords } from "./glossary.ts";
import { BLANK, SCENARIOS, getScenario, type Step } from "./scenarios.ts";

const coffee = getScenario("coffee")!;
const order = coffee.steps[0];
const intro = getScenario("introduce")!;

function ok(step: Step, input: string) {
  const match = matchReply(step, input);
  assert.ok(match.ok, `expected "${input}" to be understood`);
  return match;
}

test("the scenario data is valid and every tutor word is in the glossary", () => {
  assert.deepEqual(validateScenarios(SCENARIOS, (word) => lookupGlossary(word) !== undefined), []);
});

test("every reply chip (with each suggested fill) is accepted without a tip", () => {
  for (const scenario of SCENARIOS) {
    for (const step of scenario.steps) {
      step.replies.forEach((reply, index) => {
        const fills = reply.de.includes(BLANK) ? (reply.fill?.length ? reply.fill.map((f) => f.de) : ["Anna"]) : [""];
        for (const fill of fills) {
          const text = reply.de.replace(BLANK, fill);
          const match = ok(step, text);
          assert.equal(match.ok && match.tip, null, `${scenario.id}/${step.id}: "${text}"`);
          // The same words may also fit an earlier reply; it must at least be a reply of this step.
          assert.ok(match.ok && match.replyIndex <= index, text);
        }
      });
    }
  }
});

test("case, punctuation and umlaut spelling don't matter", () => {
  const match = ok(order, "ich moechte einen kaffee bitte");
  assert.equal(match.ok && match.tip, null);
});

test("a wrong article is accepted with a gentle tip", () => {
  const match = ok(order, "Ich möchte ein Kaffee, bitte.");
  assert.ok(match.ok && match.tip?.includes("einen"), match.ok ? String(match.tip) : "");
  assert.equal(match.ok && match.expected, "Ich möchte einen Kaffee, bitte.");
});

test("any word fits a blank", () => {
  const match = ok(order, "Ich möchte ein Bier, bitte");
  assert.equal(match.ok && match.fill, "ein Bier");
  assert.equal(match.ok && match.tip, null);
});

test("a missing bitte gets a politeness tip", () => {
  const size = coffee.steps[1];
  const match = ok(size, "Groß");
  assert.ok(match.ok && match.tip?.includes("bitte"));
});

test("a small typo is accepted with a spelling tip", () => {
  const match = ok(intro.steps[0], "Ich heise Justin");
  assert.equal(match.ok && match.fill, "Justin");
  assert.ok(match.ok && match.tip?.startsWith("Spelling"), match.ok ? String(match.tip) : "");
});

test("answers that are too far off are not understood", () => {
  assert.equal(matchReply(order, "").ok, false);
  assert.equal(matchReply(order, "Wo ist der Bahnhof?").ok, false);
  assert.equal(matchReply(coffee.steps[1], "Mit Karte").ok, false);
});

test("reactions insert the learner's word, capitalised", () => {
  assert.deepEqual(fillReaction({ de: "Freut mich, {fill}!", en: "Nice to meet you, {fill}!" }, "justin"), {
    de: "Freut mich, Justin!",
    en: "Nice to meet you, Justin!",
  });
});

test("Rescue me suggests a full reply, using the name for a free blank", () => {
  assert.deepEqual(suggestReply(order), { de: "Ich möchte einen Kaffee, bitte.", en: "I'd like a coffee, please." });
  assert.equal(suggestReply(intro.steps[0], "Justin").de, "Ich heiße Justin.");
  assert.equal(suggestReply(intro.steps[0]).de, "Ich heiße Alex.");
});

test("steps follow next, loop back, and end", () => {
  const bakery = getScenario("bakery")!;
  const pay = bakery.steps.findIndex((s) => s.id === "pay");
  assert.equal(nextStepIndex(bakery, 0, bakery.steps[0].replies[0]), 1);
  assert.equal(nextStepIndex(bakery, pay, bakery.steps[pay].replies[2]), pay); // "Wie viel?" asks again
  assert.equal(nextStepIndex(coffee, 4, coffee.steps[4].replies[0]), -1);
});

test("words split into tappable parts", () => {
  assert.deepEqual(rawWords("Hallo, Anna!"), ["Hallo", "Anna"]);
  assert.deepEqual(
    splitWords("Groß oder klein?").filter((p) => p.isWord).map((p) => p.text),
    ["Groß", "oder", "klein"],
  );
});

test("a one-word answer is understood, with a full-sentence tip", () => {
  const match = ok(intro.steps[1], "Kanada");
  assert.equal(match.ok && match.expected, "Ich komme aus Kanada.");
  assert.ok(match.ok && match.tip?.startsWith("Try a full sentence"));
  // Correct German with another verb isn't called a spelling mistake.
  const pay = ok(coffee.steps[3], "Kann ich mit Karte bezahlen?");
  assert.ok(pay.ok && !pay.tip?.startsWith("Spelling"));
});
