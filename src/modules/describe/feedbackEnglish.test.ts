import assert from "node:assert/strict";
import { test } from "node:test";
import { checkEnglishDescription } from "./feedbackEnglish.ts";
import { getScene, SCENES } from "./scenes.ts";
import { englishThing, englishVerbs } from "./scenesEnglish.ts";

const land = getScene("countryside")!;
const park = getScene("park")!;
const fixes = (text: string, scene = land) => checkEnglishDescription(text, scene).corrections.map((c) => `${c.from}→${c.to}`);

test("every picture has English words and verbs, and its solution passes", () => {
  for (const scene of SCENES) {
    assert.ok(englishVerbs(scene).length >= 3, scene.id);
    for (const thing of scene.things) assert.ok(englishThing(thing), `${scene.id}: ${thing.de}`);
    const feedback = checkEnglishDescription(scene.solution.map((s) => s.en).join(" "), scene);
    assert.deepEqual([feedback.corrections, feedback.notes, feedback.verdict], [[], [], "great"], scene.id);
    assert.ok(feedback.mentioned.length >= 3, scene.id);
  }
});

test("typical mistakes of German speakers", () => {
  assert.deepEqual(fixes("It gives a tree."), ["It→There", "gives→is"]);
  assert.deepEqual(fixes("It gives two trees."), ["It→There", "gives→are"]);
  assert.deepEqual(fixes("On the picture I see a Tree and a House."), ["On→In", "Tree→tree", "House→house"]);
  assert.deepEqual(fixes("There is two trees."), ["is→are"]);
  assert.deepEqual(fixes("There are a car."), ["are→is"]);
  assert.deepEqual(fixes("i can see a apple and an cup.", getScene("breakfast")!), ["i→I", "a→an", "an→a"]);
  assert.deepEqual(fixes("There is a bread on the plate.", getScene("breakfast")!), ["a→some"]);
  assert.deepEqual(fixes("I see a flowers.", park), ["a→some"]);
});

test("plurals", () => {
  assert.deepEqual(fixes("There are two house and three tree."), ["house→houses", "tree→trees"]);
  assert.deepEqual(fixes("There are two childs.", park), ["childs→children"]);
  assert.deepEqual(fixes("It is two house numbers away. Two car doors are open."), []);
});

test("verbs: -s, -ing and a missing is", () => {
  assert.deepEqual(fixes("The dog run in the park.", park), ["run→runs"]);
  assert.deepEqual(fixes("The small brown dog play.", park), ["play→plays"]);
  assert.deepEqual(fixes("He sit on a bench.", park), ["sit→sits"]);
  assert.deepEqual(fixes("The birds flies.", park), ["flies→fly"]);
  assert.deepEqual(fixes("The sun is shine."), ["shine→shining"]);
  assert.deepEqual(fixes("It's rain."), ["rain→raining"]);
  assert.deepEqual(fixes("A child playing with a ball.", park), ["playing→is playing"]);
  assert.deepEqual(fixes("Two birds flying.", park), ["flying→are flying"]);
});

test("right English is not 'corrected'", () => {
  for (const text of [
    "There's a tree next to the house. It's a sunny day.",
    "There are a lot of clouds. There are some trees.",
    "The child playing with the ball is happy.",
    "A dog runs. The dogs run. I run, too.",
    "I think it's a nice day. The car is red and the house is small.",
    "The traffic light is red. A bike is parked in front of the house.",
    "He can swim. Does the dog sleep? Anna lives in Berlin.",
    "There is a university. I waited an hour. The house has two windows.",
    "They talk and share a cola near the shore. A horse is boiling with anger at the scene.",
    "I drink a coffee. The rain is cold. In the picture, there is rain.",
  ]) {
    for (const scene of SCENES) assert.deepEqual(fixes(text, scene), [], `${scene.id}: ${text}`);
  }
});

test("each picture's words are never corrected in another picture", () => {
  const all = SCENES.flatMap((scene) => scene.solution.map((s) => s.en)).join(" ");
  for (const scene of SCENES) assert.deepEqual(fixes(all, scene), [], scene.id);
});

test("spelling, other names and notes", () => {
  assert.deepEqual(fixes("There is a hause and a claud."), ["hause→house", "claud→cloud"]);
  assert.deepEqual(checkEnglishDescription("I see a bike and a lady.", getScene("rainy-city")!).mentioned.map((t) => t.de), ["Frau", "Fahrrad"]);
  const short = checkEnglishDescription("A tree", land);
  assert.ok(short.notes.some((n) => n.includes("needs a verb")) && short.notes.some((n) => n.includes("full stop")));
  assert.equal(checkEnglishDescription("it gives a tree, and a car!", land).corrected, "There is a tree, and a car!");
});
