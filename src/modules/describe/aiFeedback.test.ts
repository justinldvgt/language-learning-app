import { test } from "node:test";
import assert from "node:assert/strict";
import { feedbackPrompt, parseAiFeedback } from "./aiFeedback.ts";
import { getScene } from "./scenes.ts";

const land = getScene("countryside")!;

test("the prompt describes the picture and quotes the learner", () => {
  const prompt = feedbackPrompt(land, "Da ist  eine Baum.", "de");
  assert.ok(prompt.includes("der Baum (tree)"));
  assert.ok(prompt.includes("«Da ist eine Baum.»"));
  assert.ok(prompt.includes(land.solution[0].de));
});

test("good AI feedback is accepted", () => {
  assert.deepEqual(parseAiFeedback({ corrected: "Da ist ein Baum.", tips: ["Baum is masculine: ein Baum."], praise: "Nice start!" }, "Da ist eine Baum."), {
    corrected: "Da ist ein Baum.",
    tips: ["Baum is masculine: ein Baum."],
    praise: "Nice start!",
  });
});

test("odd AI feedback is rejected", () => {
  const original = "Da ist ein Baum.";
  assert.equal(parseAiFeedback(null, original), null);
  assert.equal(parseAiFeedback({ corrected: "", tips: [], praise: "" }, original), null);
  assert.equal(parseAiFeedback({ corrected: "x ".repeat(200), tips: [], praise: "" }, original), null);
  assert.equal(parseAiFeedback({ corrected: original, tips: ["a", "b", "c", "d"], praise: "" }, original), null);
  assert.equal(parseAiFeedback({ corrected: original, tips: "none", praise: "" }, original), null);
});
