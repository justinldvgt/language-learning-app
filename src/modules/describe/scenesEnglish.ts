/**
 * What the English course needs to know about the pictures: the English words (with article, plural
 * and other good names) and helpful verbs. The pictures, the German words and the solutions are in scenes.ts.
 * A test checks that every thing in every picture has an entry.
 */
import { regularPlural } from "../../core/english.ts";
import type { Scene, Thing } from "./scenes.ts";
import type { Phrase } from "./types.ts";

export type EnglishThing = {
  word: string;
  /** "a", "an", "the", or "" for things you can't count ("bread"). */
  article: string;
  plural: string | null;
  /** Other good words for it, e.g. "bike" for "bicycle". */
  also: string[];
};

const thing = (word: string, article: string, plural: string | null = regularPlural(word), also: string[] = []): EnglishThing => ({ word, article, plural, also });

/** By the German word. */
const THINGS: Record<string, EnglishThing> = {
  Baum: thing("tree", "a"),
  Auto: thing("car", "a"),
  Straße: thing("street", "a", "streets", ["road"]),
  Sonne: thing("sun", "the", null),
  Wolke: thing("cloud", "a"),
  Haus: thing("house", "a"),
  Wiese: thing("meadow", "a", "meadows", ["grass", "field", "lawn"]),
  Tisch: thing("table", "a"),
  Tasse: thing("cup", "a", "cups", ["mug"]),
  Kaffee: thing("coffee", "", null),
  Teller: thing("plate", "a"),
  Brot: thing("bread", "", null, ["toast"]),
  Apfel: thing("apple", "an"),
  Ei: thing("egg", "an"),
  Park: thing("park", "a"),
  Kind: thing("child", "a", "children", ["boy", "girl", "kid"]),
  Ball: thing("ball", "a"),
  Hund: thing("dog", "a"),
  Bank: thing("bench", "a"),
  Blume: thing("flower", "a"),
  Vogel: thing("bird", "a"),
  Wohnzimmer: thing("living room", "a"),
  Sofa: thing("sofa", "a", "sofas", ["couch"]),
  Katze: thing("cat", "a"),
  Lampe: thing("lamp", "a"),
  Bild: thing("picture", "a", "pictures", ["painting"]),
  Uhr: thing("clock", "a"),
  Buch: thing("book", "a"),
  Wand: thing("wall", "a"),
  Stadt: thing("city", "a", "cities", ["town"]),
  Regen: thing("rain", "", null),
  Frau: thing("woman", "a", "women", ["lady"]),
  Regenschirm: thing("umbrella", "an"),
  Fahrrad: thing("bicycle", "a", "bicycles", ["bike"]),
  Fenster: thing("window", "a"),
  Ampel: thing("traffic light", "a"),
  Strand: thing("beach", "a"),
  Meer: thing("sea", "the", null, ["ocean", "water"]),
  Boot: thing("boat", "a", "boats", ["sailboat", "ship"]),
  Mann: thing("man", "a", "men"),
  Sonnenschirm: thing("beach umbrella", "a", "beach umbrellas", ["umbrella", "parasol"]),
  Eis: thing("ice cream", "an"),
  Sand: thing("sand", "", null),
  Schnee: thing("snow", "", null),
  Schneemann: thing("snowman", "a", "snowmen"),
  Schlitten: thing("sled", "a", "sleds", ["sledge", "sleigh"]),
  Berg: thing("mountain", "a"),
  Hut: thing("hat", "a"),
  Karotte: thing("carrot", "a"),
  Küche: thing("kitchen", "a"),
  Herd: thing("stove", "a", "stoves", ["cooker"]),
  Topf: thing("pot", "a", "pots", ["saucepan"]),
  Kühlschrank: thing("fridge", "a", "fridges", ["refrigerator"]),
  Tomate: thing("tomato", "a", "tomatoes"),
  Messer: thing("knife", "a", "knives"),
  Bahnhof: thing("train station", "a", "train stations", ["station"]),
  Zug: thing("train", "a"),
  Bahnsteig: thing("platform", "a"),
  Koffer: thing("suitcase", "a", "suitcases", ["bag"]),
  Markt: thing("market", "a"),
  Marktstand: thing("market stall", "a", "market stalls", ["stall"]),
  Verkäuferin: thing("saleswoman", "a", "saleswomen", ["seller", "vendor", "woman"]),
  Korb: thing("basket", "a"),
  Banane: thing("banana", "a"),
};

export function englishThing(thing: Thing): EnglishThing | undefined {
  return THINGS[thing.de];
}

/** All names of a thing, singular and plural: "bicycle", "bicycles", "bike", "bikes". */
export function namesOf({ word, plural, also }: EnglishThing): string[] {
  return [word, ...(plural ? [plural] : []), ...also.flatMap((name) => [name, regularPlural(name)])];
}

/** Every word of every picture, so a word from another picture is never taken for a spelling mistake. */
export const ALL_PICTURE_WORDS = Object.values(THINGS).flatMap(namesOf).flatMap((name) => name.split(" "));

const VERBS: Record<string, Phrase[]> = {
  countryside: [
    { en: "there is / there are", de: "da ist / da sind" },
    { en: "is driving", de: "fährt (gerade)" },
    { en: "is shining", de: "scheint (gerade)" },
  ],
  breakfast: [
    { en: "there is / there are", de: "da ist / da sind" },
    { en: "I can see", de: "ich sehe" },
    { en: "looks good", de: "sieht gut aus" },
  ],
  park: [
    { en: "is playing", de: "spielt (gerade)" },
    { en: "is running", de: "läuft (gerade)" },
    { en: "is flying", de: "fliegt (gerade)" },
  ],
  "living-room": [
    { en: "is sleeping", de: "schläft (gerade)" },
    { en: "is hanging", de: "hängt" },
    { en: "is lying", de: "liegt" },
  ],
  "rainy-city": [
    { en: "it is raining", de: "es regnet (gerade)" },
    { en: "is walking", de: "geht (gerade)" },
    { en: "is holding", de: "hält (gerade)" },
  ],
  beach: [
    { en: "is sitting", de: "sitzt (gerade)" },
    { en: "is eating", de: "isst (gerade)" },
    { en: "it is hot", de: "es ist heiß" },
  ],
  winter: [
    { en: "is pulling", de: "zieht (gerade)" },
    { en: "is wearing", de: "trägt (gerade)" },
    { en: "it is cold", de: "es ist kalt" },
  ],
  kitchen: [
    { en: "is cooking", de: "kocht (gerade)" },
    { en: "is standing", de: "steht (gerade)" },
    { en: "there is / there are", de: "da ist / da sind" },
  ],
  "train-station": [
    { en: "is waiting", de: "wartet (gerade)" },
    { en: "is arriving", de: "kommt (gerade) an" },
    { en: "is hanging", de: "hängt" },
  ],
  market: [
    { en: "is selling", de: "verkauft (gerade)" },
    { en: "is buying", de: "kauft (gerade)" },
    { en: "is holding", de: "hält (gerade)" },
  ],
};

export function englishVerbs(scene: Scene): Phrase[] {
  return VERBS[scene.id] ?? [];
}
