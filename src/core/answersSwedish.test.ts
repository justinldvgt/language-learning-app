// Tests for Swedish answer checking. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkSwedishAnswer, checkSwedishTranslation } from "./answersSwedish.ts";

const job = { swedish: "anställning", article: "en", type: "noun" } as const;
const recover = { swedish: "återhämta sig", article: null, type: "verb" } as const;
const apply = { swedish: "ansöka", article: null, type: "verb" } as const;
const choice = { swedish: "val", article: "ett", type: "noun" } as const;
const salary = { swedish: "lön", article: "en", type: "noun" } as const;

const verdicts = (word: Parameters<typeof checkSwedishAnswer>[1], ...inputs: string[]) =>
  inputs.map((input) => checkSwedishAnswer(input, word).verdict);

test("article and att are optional, case and punctuation don't matter", () => {
  assert.deepEqual(verdicts(job, "anställning", "en anställning", " En Anställning! "), ["correct", "correct", "correct"]);
  assert.deepEqual(verdicts(apply, "ansöka", "att ansöka"), ["correct", "correct"]);
  assert.equal(checkSwedishAnswer("", job).verdict, "wrong");
});

test("a wrong article is pointed out", () => {
  assert.deepEqual(verdicts(job, "ett anställning", "ett anstallning"), ["wrong-article", "wrong-article"]);
  assert.equal(checkSwedishAnswer("ett anställning", job).expected, "en anställning");
});

test("missing å, ä, ö and small typos count as right, but short words allow no typos", () => {
  assert.deepEqual(verdicts(job, "en anstallning", "en anstälning"), ["typo", "typo"]);
  assert.deepEqual(verdicts(recover, "aterhamta sig"), ["typo"]);
  assert.equal(checkSwedishAnswer("aterhamta sig", recover).expected, "att återhämta sig");
  assert.deepEqual(verdicts(salary, "lon"), ["typo"]);
  assert.deepEqual(verdicts(choice, "vad", "val"), ["wrong", "correct"]);
});

test("synonyms count, other words of the app are not typos", () => {
  const agree = { swedish: "instämma", article: null, type: "verb", synonyms: ["hålla med"] } as const;
  const check = checkSwedishTranslation("att hålla med", { ...agree, synonyms: [...agree.synonyms] }, []);
  assert.deepEqual([check.verdict, check.taughtWord], ["correct", "att instämma"]);

  const work = { ...job, synonyms: ["ett jobb"] };
  assert.deepEqual(["jobb", "ett jobb", "en jobb"].map((text) => checkSwedishTranslation(text, work, []).verdict), ["correct", "correct", "wrong-article"]);

  assert.equal(checkSwedishTranslation("ansoka", apply, []).verdict, "typo");
  assert.equal(checkSwedishTranslation("försöka", { ...apply, swedish: "försöka" }, [{ swedish: "försöka" }]).verdict, "correct");
  assert.equal(checkSwedishTranslation("en förlust", { ...job, swedish: "förlast" }, [{ swedish: "förlust" }]).verdict, "wrong");
});
