/**
 * The pictures to describe: what is in each one (for feedback) and a sample solution.
 * The drawings themselves are in pictures.tsx (hand-made SVG, so no copyright issues).
 *
 * To add a scene: add an entry here, a drawing with the same id in pictures.tsx,
 * list every important thing in the picture under `things` (with article and plural),
 * and add its English word and helpful verbs in scenesEnglish.ts.
 */
import type { DoneLog } from "../../core/suggestion.ts";
import type { Article, Level, Phrase } from "./types.ts";

export type Thing = {
  /** German noun without article, e.g. "Baum". */
  de: string;
  article: Article;
  /** Plural without article, or null. */
  plural: string | null;
  en: string;
};

export type Scene = {
  id: string;
  title: string;
  level: Level;
  /** Short English description of the picture (for screen readers). */
  alt: string;
  /** Important things in the picture. */
  things: Thing[];
  /** Helpful verbs for this picture, shown as hints. */
  verbs: Phrase[];
  /** A possible solution, 3 sentences. Both languages must be good: each course shows its own. */
  solution: Phrase[];
};

const t = (article: Article, de: string, plural: string | null, en: string): Thing => ({ article, de, plural, en });

export const SCENES: Scene[] = [
  {
    id: "countryside",
    title: "In the countryside",
    level: "A1",
    alt: "A tree on a green meadow, a red car on a road, a small house, the sun and a cloud.",
    things: [
      t("der", "Baum", "Bäume", "tree"),
      t("das", "Auto", "Autos", "car"),
      t("die", "Straße", "Straßen", "road / street"),
      t("die", "Sonne", null, "sun"),
      t("die", "Wolke", "Wolken", "cloud"),
      t("das", "Haus", "Häuser", "house"),
      t("die", "Wiese", "Wiesen", "meadow"),
    ],
    verbs: [
      { de: "ist / sind", en: "is / are" },
      { de: "fährt", en: "drives" },
      { de: "steht", en: "stands" },
      { de: "scheint", en: "shines" },
    ],
    solution: [
      { de: "Da ist ein Baum auf der Wiese.", en: "There is a tree in the meadow." },
      { de: "Ein rotes Auto fährt auf der Straße neben dem Baum.", en: "A red car is driving on the road next to the tree." },
      { de: "Die Sonne scheint und am Himmel ist eine Wolke.", en: "The sun is shining and there is a cloud in the sky." },
    ],
  },
  {
    id: "breakfast",
    title: "Breakfast",
    level: "A1",
    alt: "A table with a cup of coffee, a plate with bread, an apple and an egg.",
    things: [
      t("der", "Tisch", "Tische", "table"),
      t("die", "Tasse", "Tassen", "cup"),
      t("der", "Kaffee", null, "coffee"),
      t("der", "Teller", "Teller", "plate"),
      t("das", "Brot", "Brote", "bread"),
      t("der", "Apfel", "Äpfel", "apple"),
      t("das", "Ei", "Eier", "egg"),
    ],
    verbs: [
      { de: "steht", en: "stands (upright things)" },
      { de: "liegt", en: "lies (flat things)" },
      { de: "es gibt", en: "there is / there are" },
    ],
    solution: [
      { de: "Auf dem Tisch steht eine Tasse Kaffee.", en: "There is a cup of coffee on the table." },
      { de: "Auf dem Teller liegt ein Brot.", en: "There is a slice of bread on the plate." },
      { de: "Daneben liegen ein Apfel und ein Ei.", en: "Next to it, there is an apple and an egg." },
    ],
  },
  {
    id: "park",
    title: "In the park",
    level: "A1",
    alt: "A child plays with a red ball in a park, a dog runs next to it, a bench under a tree, flowers and a bird.",
    things: [
      t("der", "Park", "Parks", "park"),
      t("das", "Kind", "Kinder", "child"),
      t("der", "Ball", "Bälle", "ball"),
      t("der", "Hund", "Hunde", "dog"),
      t("die", "Bank", "Bänke", "bench"),
      t("der", "Baum", "Bäume", "tree"),
      t("die", "Blume", "Blumen", "flower"),
      t("der", "Vogel", "Vögel", "bird"),
    ],
    verbs: [
      { de: "spielt", en: "plays" },
      { de: "läuft", en: "runs" },
      { de: "fliegt", en: "flies" },
      { de: "steht", en: "stands" },
    ],
    solution: [
      { de: "Ein Kind spielt im Park mit einem Ball.", en: "A child is playing with a ball in the park." },
      { de: "Ein Hund läuft neben dem Kind.", en: "A dog is running next to the child." },
      { de: "Unter dem Baum steht eine Bank.", en: "There is a bench under the tree." },
    ],
  },
  {
    id: "living-room",
    title: "In the living room",
    level: "A1",
    alt: "A cat sleeps on a sofa, a lamp next to the sofa, a picture and a clock on the wall, a book on a small table.",
    things: [
      t("das", "Wohnzimmer", "Wohnzimmer", "living room"),
      t("das", "Sofa", "Sofas", "sofa"),
      t("die", "Katze", "Katzen", "cat"),
      t("die", "Lampe", "Lampen", "lamp"),
      t("das", "Bild", "Bilder", "picture"),
      t("die", "Uhr", "Uhren", "clock"),
      t("das", "Buch", "Bücher", "book"),
      t("der", "Tisch", "Tische", "table"),
      t("die", "Wand", "Wände", "wall"),
    ],
    verbs: [
      { de: "schläft", en: "sleeps" },
      { de: "steht", en: "stands" },
      { de: "hängt / hängen", en: "hangs / hang" },
      { de: "liegt", en: "lies" },
    ],
    solution: [
      { de: "Eine Katze schläft auf dem Sofa.", en: "A cat is sleeping on the sofa." },
      { de: "Neben dem Sofa steht eine Lampe.", en: "There is a lamp next to the sofa." },
      { de: "An der Wand hängen ein Bild und eine Uhr.", en: "A picture and a clock are hanging on the wall." },
    ],
  },
  {
    id: "winter",
    title: "In winter",
    level: "A1",
    alt: "Snow and mountains: a child pulls a sled, next to it a snowman with a hat and a carrot nose, and a snowy tree.",
    things: [
      t("der", "Schnee", null, "snow"),
      t("der", "Schneemann", "Schneemänner", "snowman"),
      t("das", "Kind", "Kinder", "child"),
      t("der", "Schlitten", "Schlitten", "sled"),
      t("der", "Berg", "Berge", "mountain"),
      t("der", "Hut", "Hüte", "hat"),
      t("die", "Karotte", "Karotten", "carrot"),
      t("der", "Baum", "Bäume", "tree"),
    ],
    verbs: [
      { de: "zieht", en: "pulls" },
      { de: "trägt", en: "wears" },
      { de: "steht", en: "stands" },
      { de: "es ist kalt", en: "it is cold" },
    ],
    solution: [
      { de: "Ein Kind zieht einen Schlitten durch den Schnee.", en: "A child is pulling a sled through the snow." },
      { de: "Neben dem Kind steht ein Schneemann mit einem Hut.", en: "There is a snowman with a hat next to the child." },
      { de: "Im Hintergrund sind hohe Berge.", en: "There are high mountains in the background." },
    ],
  },
  {
    id: "kitchen",
    title: "In the kitchen",
    level: "A1",
    alt: "A man cooks in a kitchen. A big pot is on the stove, there is a fridge, and tomatoes and a knife are on the table.",
    things: [
      t("die", "Küche", "Küchen", "kitchen"),
      t("der", "Mann", "Männer", "man"),
      t("der", "Herd", "Herde", "stove"),
      t("der", "Topf", "Töpfe", "pot"),
      t("der", "Kühlschrank", "Kühlschränke", "fridge"),
      t("die", "Tomate", "Tomaten", "tomato"),
      t("das", "Messer", "Messer", "knife"),
      t("der", "Tisch", "Tische", "table"),
      t("das", "Fenster", "Fenster", "window"),
    ],
    verbs: [
      { de: "kocht", en: "cooks" },
      { de: "steht", en: "stands (upright things)" },
      { de: "liegt / liegen", en: "lies / lie (flat things)" },
      { de: "hängt", en: "hangs" },
    ],
    solution: [
      { de: "Ein Mann steht in der Küche und kocht eine Suppe.", en: "A man is standing in the kitchen and making soup." },
      { de: "Auf dem Herd steht ein großer Topf.", en: "There is a big pot on the stove." },
      { de: "Auf dem Tisch liegen drei Tomaten und ein Messer.", en: "There are three tomatoes and a knife on the table." },
    ],
  },
  {
    id: "rainy-city",
    title: "A rainy day in town",
    level: "A2",
    alt: "Rain in a town: a woman with an umbrella walks on the street, a bicycle in front of a house, a traffic light.",
    things: [
      t("die", "Stadt", "Städte", "town / city"),
      t("der", "Regen", null, "rain"),
      t("die", "Frau", "Frauen", "woman"),
      t("der", "Regenschirm", "Regenschirme", "umbrella"),
      t("das", "Fahrrad", "Fahrräder", "bicycle"),
      t("das", "Haus", "Häuser", "house"),
      t("das", "Fenster", "Fenster", "window"),
      t("die", "Ampel", "Ampeln", "traffic light"),
      t("die", "Straße", "Straßen", "street"),
    ],
    verbs: [
      { de: "es regnet", en: "it is raining" },
      { de: "geht", en: "walks" },
      { de: "steht", en: "stands" },
      { de: "ist rot", en: "is red" },
    ],
    solution: [
      { de: "Es regnet in der Stadt.", en: "It is raining in the city." },
      { de: "Eine Frau geht mit einem Regenschirm über die Straße.", en: "A woman is walking across the street with an umbrella." },
      { de: "Vor dem Haus steht ein Fahrrad und die Ampel ist rot.", en: "There is a bicycle in front of the house and the traffic light is red." },
    ],
  },
  {
    id: "beach",
    title: "At the beach",
    level: "A2",
    alt: "A man sits under a beach umbrella on the sand, a sailing boat on the sea, the sun, and an ice cream.",
    things: [
      t("der", "Strand", "Strände", "beach"),
      t("das", "Meer", "Meere", "sea"),
      t("das", "Boot", "Boote", "boat"),
      t("die", "Sonne", null, "sun"),
      t("der", "Mann", "Männer", "man"),
      t("der", "Sonnenschirm", "Sonnenschirme", "beach umbrella"),
      t("das", "Eis", null, "ice cream"),
      t("der", "Sand", null, "sand"),
    ],
    verbs: [
      { de: "sitzt", en: "sits" },
      { de: "isst", en: "eats" },
      { de: "segelt", en: "sails" },
      { de: "es ist heiß", en: "it is hot" },
    ],
    solution: [
      { de: "Ein Mann sitzt am Strand unter einem Sonnenschirm.", en: "A man is sitting on the beach under a beach umbrella." },
      { de: "Er isst ein Eis und auf dem Meer segelt ein Boot.", en: "He is eating an ice cream and a boat is sailing on the sea." },
      { de: "Die Sonne scheint und es ist heiß.", en: "The sun is shining and it is hot." },
    ],
  },
  {
    id: "train-station",
    title: "At the train station",
    level: "A2",
    alt: "A red train at a station. A woman with a blue suitcase waits on the platform next to a bench, above her a big clock.",
    things: [
      t("der", "Bahnhof", "Bahnhöfe", "train station"),
      t("der", "Zug", "Züge", "train"),
      t("der", "Bahnsteig", "Bahnsteige", "platform"),
      t("die", "Frau", "Frauen", "woman"),
      t("der", "Koffer", "Koffer", "suitcase"),
      t("die", "Uhr", "Uhren", "clock"),
      t("die", "Bank", "Bänke", "bench"),
    ],
    verbs: [
      { de: "wartet", en: "waits" },
      { de: "steht", en: "stands" },
      { de: "kommt an", en: "arrives" },
      { de: "hängt", en: "hangs" },
    ],
    solution: [
      { de: "Eine Frau wartet am Bahnhof auf den Zug.", en: "A woman is waiting for the train at the train station." },
      { de: "Sie hat einen blauen Koffer und steht neben einer Bank.", en: "She has a blue suitcase and is standing next to a bench." },
      { de: "Der rote Zug kommt gerade an und die Uhr zeigt drei Uhr.", en: "The red train is arriving and the clock shows three o'clock." },
    ],
  },
  {
    id: "market",
    title: "At the market",
    level: "A2",
    alt: "A market stall with a striped roof, apples, bananas and flowers. A woman sells fruit, and a man with a basket is buying something.",
    things: [
      t("der", "Markt", "Märkte", "market"),
      t("der", "Marktstand", "Marktstände", "market stall"),
      t("die", "Verkäuferin", "Verkäuferinnen", "saleswoman"),
      t("der", "Mann", "Männer", "man"),
      t("der", "Korb", "Körbe", "basket"),
      t("der", "Apfel", "Äpfel", "apple"),
      t("die", "Banane", "Bananen", "banana"),
      t("die", "Blume", "Blumen", "flower"),
    ],
    verbs: [
      { de: "verkauft", en: "sells" },
      { de: "kauft", en: "buys" },
      { de: "liegen", en: "lie" },
      { de: "kostet", en: "costs" },
    ],
    solution: [
      { de: "Auf dem Markt verkauft eine Frau Obst und Blumen.", en: "A woman is selling fruit and flowers at the market." },
      { de: "Ein Mann mit einem Korb kauft Äpfel.", en: "A man with a basket is buying apples." },
      { de: "Neben den Äpfeln liegen gelbe Bananen.", en: "There are yellow bananas next to the apples." },
    ],
  },
];

export function getScene(id: string): Scene | undefined {
  return SCENES.find((scene) => scene.id === id);
}

/**
 * Which picture to open: the current one, unless it was already described on an earlier day.
 * Then the one described least often (the first of them in the list).
 */
export function pickScene(scenes: Scene[], done: DoneLog, currentId: string, today: string): string {
  const last = done[currentId]?.lastDay;
  if (last === undefined || last >= today) return currentId;
  const others = scenes.filter((scene) => scene.id !== currentId);
  const count = (scene: Scene) => done[scene.id]?.count ?? 0;
  const fewest = Math.min(...others.map(count));
  return others.find((scene) => count(scene) === fewest)?.id ?? currentId;
}
