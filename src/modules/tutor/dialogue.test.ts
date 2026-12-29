import { test } from "node:test";
import assert from "node:assert/strict";
import type { Course } from "../../core/course.ts";
import { fillReaction, matchReply, nextStepIndex, rawWords, suggestReply, validateScenarios } from "./dialogue.ts";
import { lookupGlossary, splitWords } from "./glossary.ts";
import { getScenario } from "./courseScenarios.ts";
import { ENGLISH_GLOSSARY } from "./glossaryEnglish.ts";
import { SWEDISH_GLOSSARY } from "./glossarySwedish.ts";
import { SWEDISH_SCENARIOS } from "./scenariosSwedish.ts";
import { BLANK, SCENARIOS, type Step } from "./scenarios.ts";
import { ENGLISH_SCENARIOS } from "./scenariosEnglish.ts";

const coffee = getScenario("coffee")!;
const order = coffee.steps[0];
const intro = getScenario("introduce")!;

function ok(step: Step, input: string, course: Course = "de") {
  const match = matchReply(step, input, course);
  assert.ok(match.ok, `expected "${input}" to be understood`);
  return match;
}

test("the scenario data is valid and every tutor word is in the glossary", () => {
  assert.deepEqual(validateScenarios(SCENARIOS, (word) => lookupGlossary(word) !== undefined), []);
  const tapped = new Set<string>();
  const known = (word: string) => tapped.add(word.toLowerCase()) && lookupGlossary(word, "en") !== undefined;
  assert.deepEqual(validateScenarios(ENGLISH_SCENARIOS, known, "en"), []);
  assert.deepEqual(Object.keys(ENGLISH_GLOSSARY).filter((word) => !tapped.has(word)), []);
  tapped.clear();
  const knownSwedish = (word: string) => tapped.add(word.toLowerCase()) && lookupGlossary(word, "sv") !== undefined;
  assert.deepEqual(validateScenarios(SWEDISH_SCENARIOS, knownSwedish, "sv"), []);
  assert.deepEqual(Object.keys(SWEDISH_GLOSSARY).filter((word) => !tapped.has(word)), []);
});

test("every reply chip (with each suggested fill) is accepted without a tip", () => {
  for (const [course, scenarios] of [["de", SCENARIOS], ["en", ENGLISH_SCENARIOS], ["sv", SWEDISH_SCENARIOS]] as const) for (const scenario of scenarios) {
    for (const step of scenario.steps) {
      step.replies.forEach((reply, index) => {
        const fills = reply[course]!.includes(BLANK) ? (reply.fill?.length ? reply.fill.map((f) => f[course]!) : ["Anna"]) : [""];
        for (const fill of fills) {
          const text = reply[course]!.replace(BLANK, fill);
          const match = ok(step, text, course);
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

test("English: short and long forms, missing apostrophes and articles", () => {
  const scene = getScenario("introduce", "en")!;
  for (const text of ["I'm Anna", "I am Anna", "im Anna", "Im Anna", "My name's Anna", "I’m Anna!"]) {
    const match = ok(scene.steps[0], text, "en");
    assert.equal(match.ok && match.fill, "Anna", text);
    assert.equal(match.ok && match.tip, null, text);
  }
  const drink = getScenario("coffee", "en")!.steps[0];
  assert.equal(ok(drink, "i would like a coffee please", "en").tip, null);
  assert.equal(ok(drink, "I'd like a beer, please", "en").fill, "a beer");
  assert.equal(ok(drink, "I'd like a coffee", "en").tip, "Add “please” to sound polite: “I'd like a coffee, please.”");
  const juice = getScenario("diner", "en")!.steps[1];
  const tip = ok(juice, "I'd like a orange juice, please.", "en").tip;
  assert.ok(tip?.includes("“an”, not “a”") && tip.includes("vowel"), String(tip));
  assert.equal(matchReply(drink, "Where is the train station?", "en").ok, false);
});

test("English: Rescue me and one-word answers", () => {
  const scene = getScenario("introduce", "en")!;
  assert.deepEqual(suggestReply(scene.steps[0], "Justin", "en"), { en: "My name is Justin.", de: "Ich heiße Justin." });
  assert.equal(ok(scene.steps[1], "Austria", "en").tip, "Try a full sentence: “I'm from Austria.”");
});

test("Swedish: a and o for å, ä, ö, long answers in a blank, and no tip about please", () => {
  const interview = getScenario("job-interview", "sv")!;
  const strength = interview.steps.find((s) => s.id === "strength")!;
  assert.equal(ok(strength, "jag ar bra pa att losa problem", "sv").tip, null);
  const long = ok(strength, "Jag är bra på att förklara svåra saker för nya kollegor", "sv");
  assert.deepEqual([long.fill, long.tip], ["förklara svåra saker för nya kollegor", null]);
  assert.ok(ok(strength, "Lösa problem", "sv").tip?.includes("“Jag är bra på att lösa problem.”"));
  assert.equal(matchReply(strength, "Var ligger stationen?", "sv").ok, false);

  // A whole sentence never lands in the blank of another one.
  assert.equal(matchReply(strength, "Jag är noggrann", "sv").ok, false);
  const start = getScenario("contract", "sv")!.steps.find((s) => s.id === "start")!;
  assert.equal(ok(start, "Nästa vecka", "sv").expected, "Jag kan börja nästa vecka.");

  const call = getScenario("customer-call", "sv")!;
  const time = call.steps.find((s) => s.id === "how-long")!;
  assert.ok(ok(time, "Det tar en par dagar", "sv").tip?.includes("“ett”, not “en”"));

  const coffee = getScenario("fika", "sv")!;
  assert.equal(matchReply(coffee.steps[1], "Nej, inte mycket", "sv").ok, false);
});

test("Swedish: names in reactions and Rescue me", () => {
  const hello = getScenario("call-in-sick", "sv")!.steps[0];
  const match = ok(hello, "Hej Maria, det är justin", "sv");
  assert.equal(fillReaction(hello.replies[match.replyIndex].reaction!, match.fill).sv, "Hej, Justin! Du låter trött.");
  assert.deepEqual(suggestReply(hello, "Justin", "sv"), { sv: "Hej Maria, det är Justin.", en: "Hi Maria, this is Justin." });
});

test("Swedish: opposite answers are not mixed up", () => {
  const status = getScenario("team-meeting", "sv")!.steps[1];
  assert.equal(matchReply(status, "Det går inte enligt planen", "sv").ok, false);
  for (const scenario of SWEDISH_SCENARIOS) {
    for (const step of scenario.steps) {
      for (const reply of step.replies.filter((r) => !r.sv!.includes(BLANK))) {
        const match = ok(step, reply.sv!, "sv");
        assert.equal(step.replies[match.replyIndex], reply, `${scenario.id}/${step.id}: ${reply.sv}`);
      }
    }
  }
});
