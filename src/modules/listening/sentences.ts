/** The sentences for Listening in the German course, from easy to harder. Keep them short: learners type them from memory. */
import type { Level } from "../../core/content/types.ts";

export type Sentence = {
  /** Never change it: progress is saved by id. */
  id: string;
  level: Level;
  de: string;
  en: string;
};

export const SENTENCES: Sentence[] = [
  { id: "tee", level: "A1", de: "Ich trinke gern Tee.", en: "I like drinking tea." },
  { id: "bahnhof", level: "A1", de: "Wo ist der Bahnhof?", en: "Where is the train station?" },
  { id: "bruder", level: "A1", de: "Mein Bruder wohnt in Berlin.", en: "My brother lives in Berlin." },
  { id: "wetter", level: "A1", de: "Heute ist das Wetter schön.", en: "The weather is nice today." },
  { id: "sieben-uhr", level: "A1", de: "Wir essen um sieben Uhr.", en: "We eat at seven o'clock." },
  { id: "stift", level: "A1", de: "Hast du einen Stift?", en: "Do you have a pen?" },
  { id: "garten", level: "A1", de: "Die Kinder spielen im Garten.", en: "The children are playing in the garden." },
  { id: "zahlen", level: "A1", de: "Ich möchte bitte zahlen.", en: "I would like to pay, please." },
  { id: "einkaufen", level: "A2", de: "Am Samstag gehe ich einkaufen.", en: "I'm going shopping on Saturday." },
  { id: "helfen", level: "A2", de: "Kannst du mir bitte helfen?", en: "Can you help me, please?" },
  { id: "geschlafen", level: "A2", de: "Gestern habe ich lange geschlafen.", en: "Yesterday I slept in." },
  { id: "zug", level: "A2", de: "Der Zug kommt zehn Minuten später.", en: "The train is coming ten minutes later." },
  { id: "weil", level: "A2", de: "Ich lerne Deutsch, weil ich hier arbeite.", en: "I'm learning German because I work here." },
  { id: "meer", level: "A2", de: "Nach dem Frühstück fahren wir ans Meer.", en: "After breakfast we're driving to the sea." },
  { id: "geschenkt", level: "A2", de: "Meine Schwester hat mir ein Buch geschenkt.", en: "My sister gave me a book as a present." },
];
