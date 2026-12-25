import { test } from "node:test";
import assert from "node:assert/strict";
import { parseAiTurn, systemPrompt, turnPrompt, usesDu } from "./aiTutor.ts";
import { getScenario } from "./courseScenarios.ts";

const coffee = getScenario("coffee")!;
const intro = getScenario("introduce")!;

test("the system prompt fixes role, level and du/Sie", () => {
  const prompt = systemPrompt(coffee);
  assert.ok(prompt.includes("barista"));
  assert.ok(prompt.includes("A1"));
  assert.ok(prompt.includes('"Sie"'));
  assert.equal(usesDu(intro), true);
  assert.equal(usesDu(coffee), false);
});

test("the turn prompt quotes the learner and shows good answers", () => {
  const prompt = turnPrompt(coffee.steps[0], "  einen   Latte  ");
  assert.ok(prompt.includes("«einen Latte»"));
  assert.ok(prompt.includes("Ich möchte einen Kaffee, bitte."));
  assert.ok(prompt.includes("Hallo! Was möchten Sie?"));
});

test("a good AI answer is accepted", () => {
  assert.deepEqual(parseAiTurn({ understood: true, reply_de: "Gern, ein Latte!", reply_en: "Sure, a latte!", tip: "" }), {
    understood: true,
    reply: { de: "Gern, ein Latte!", en: "Sure, a latte!" },
    tip: null,
  });
  const withTip = parseAiTurn({ understood: true, reply_de: "Gern!", reply_en: "Sure!", tip: "Say: Ich möchte einen Latte." });
  assert.equal(withTip?.tip, "Say: Ich möchte einen Latte.");
});

test("broken or overlong AI answers are rejected (scripted fallback)", () => {
  assert.equal(parseAiTurn(null), null);
  assert.equal(parseAiTurn("Gern!"), null);
  assert.equal(parseAiTurn({ understood: "yes", reply_de: "Gern!", reply_en: "Sure!", tip: "" }), null);
  assert.equal(parseAiTurn({ understood: true, reply_de: "", reply_en: "Sure!", tip: "" }), null);
  assert.equal(parseAiTurn({ understood: true, reply_de: "Gern!", reply_en: "", tip: "" }), null);
  assert.equal(parseAiTurn({ understood: true, reply_de: "x ".repeat(100), reply_en: "Sure!", tip: "" }), null);
});

test("English course: the AI tutor speaks English and translates to German", () => {
  const scene = getScenario("coffee", "en")!;
  const system = systemPrompt(scene, "en");
  assert.ok(system.includes("kind English tutor") && system.includes("very simple English") && !system.includes("Sie"));
  const prompt = turnPrompt(scene.steps[0], "a latte", "en");
  assert.ok(prompt.includes("I'd like a coffee, please."));
  assert.ok(prompt.includes('"reply_en": your short natural reaction in simple English'));
  assert.ok(prompt.includes('"reply_de": the German translation of reply_en'));
  assert.equal(parseAiTurn({ understood: true, reply_en: "", reply_de: "Gern!", tip: "" }, "en"), null);
});
