import { test } from "node:test";
import assert from "node:assert/strict";
import { checkDescription } from "./feedback.ts";
import { SCENES, getScene } from "./scenes.ts";

const land = getScene("countryside")!;
const fixes = (text: string, scene = land) => checkDescription(text, scene).corrections.map((c) => `${c.from}→${c.to}`);

test("every sample solution passes without corrections", () => {
  for (const scene of SCENES) {
    const text = scene.solution.map((s) => s.de).join(" ");
    const feedback = checkDescription(text, scene);
    assert.deepEqual(feedback.corrections, [], scene.id);
    assert.deepEqual(feedback.notes, [], scene.id);
    assert.equal(feedback.verdict, "great", scene.id);
    assert.ok(feedback.mentioned.length >= 3, scene.id);
  }
});

test("the user's example is great", () => {
  const feedback = checkDescription("Da ist ein Baum in der Landschaft. Ein Auto fährt auf der Straße neben dem Baum. Die Sonne scheint.", land);
  assert.deepEqual(feedback.corrections, []);
  assert.equal(feedback.sentences, 3);
  assert.deepEqual(feedback.mentioned.map((t) => t.de), ["Baum", "Auto", "Straße", "Sonne"]);
});

test("wrong articles are corrected, also after prepositions and es gibt", () => {
  assert.deepEqual(fixes("Da ist eine Baum."), ["eine→ein"]);
  assert.deepEqual(fixes("Das Baum ist groß."), ["Das→Der"]);
  assert.deepEqual(fixes("Ein Auto fährt neben der Baum."), ["der→dem"]);
  assert.deepEqual(fixes("Es gibt ein Baum."), ["ein→einen"]);
  assert.deepEqual(fixes("Ein rotes Auto fährt auf die Straße."), []); // movement: accusative is right too
  assert.deepEqual(fixes("Da ist ein rotes Auto auf die Straße."), ["die→der"]); // no movement: dative
  assert.deepEqual(fixes("Der Teller liegt auf den Tisch.", getScene("breakfast")!), ["den→dem"]);
  assert.deepEqual(fixes("Die Auto ist rot."), ["Die→Das"]);
});

test("the new pictures: fixed prepositions and direct objects", () => {
  const station = getScene("train-station")!;
  assert.deepEqual(fixes("Die Frau wartet auf dem Bahnsteig auf den Zug. Sie schaut auf die Uhr.", station), []);
  assert.deepEqual(fixes("Die Frau wartet auf der Zug.", station), ["der→dem"]); // "den" would be right too, "der" never is
  assert.deepEqual(fixes("Das Kind zieht ein Schlitten.", getScene("winter")!), ["ein→einen"]);
  assert.deepEqual(fixes("Der Mann kocht eine Suppe. Er ist in die Küche.", getScene("kitchen")!), ["die→der"]);
});

test("correct sentences with inversion are not 'corrected'", () => {
  assert.deepEqual(fixes("Auf der Wiese steht ein Baum. Am Himmel ist eine Wolke."), []);
  assert.deepEqual(fixes("Im Park hat ein Kind einen Ball.", getScene("park")!), []);
  assert.deepEqual(fixes("Der Hund hat ein Ball.", getScene("park")!), ["ein→einen"]);
});

test("capital letters for nouns and sentence starts", () => {
  assert.deepEqual(fixes("da ist ein baum."), ["da→Da", "baum→Baum"]);
});

test("spelling slips in known words", () => {
  assert.deepEqual(fixes("Ich esse einen Apfel.", getScene("breakfast")!), []);
  assert.deepEqual(fixes("Ich trinke einen Kafee.", getScene("breakfast")!), ["Kafee→Kaffee"]);
  assert.deepEqual(fixes("Ein Auto fahrt auf der Strasse."), ["fahrt→fährt"]); // ss for ß is fine
  assert.deepEqual(fixes("Da ist ein Baun."), ["Baun→Baum"]);
});

test("notes for too short, no verb, no full stop and no picture words", () => {
  const short = checkDescription("Ein Baum", land);
  assert.ok(short.notes.some((n) => n.startsWith("Write 2–3 sentences")));
  assert.ok(short.notes.some((n) => n.includes("full stop")));
  assert.ok(short.notes.some((n) => n.includes("needs a verb")));
  const off = checkDescription("Ich bin müde. Ich trinke Kaffee.", land);
  assert.ok(off.notes.some((n) => n.startsWith("Name things")));
  assert.equal(off.verdict, "good");
});

test("the corrected text keeps punctuation and spacing", () => {
  assert.equal(checkDescription("da ist eine baum, und die sonne scheint!", land).corrected, "Da ist ein Baum, und die Sonne scheint!");
});
