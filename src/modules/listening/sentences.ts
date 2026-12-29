/** The sentences for Listening in the German course, from easy to harder. Keep them short: learners type them from memory. */
import type { Level } from "../../core/content/types.ts";
import type { LessonPair } from "../../core/course.ts";

/** The sentence in the language you learn, and its meaning. */
export type Sentence = LessonPair & {
  /** Never change it: progress is saved by id. */
  id: string;
  level: Level;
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
  { id: "kaffee-milch", level: "A1", de: "Ich nehme einen Kaffee mit Milch.", en: "I'll have a coffee with milk." },
  { id: "was-kostet", level: "A1", de: "Was kostet das Brot?", en: "How much is the bread?" },
  { id: "fenster", level: "A1", de: "Das Fenster ist offen.", en: "The window is open." },
  { id: "woher", level: "A1", de: "Woher kommen Sie?", en: "Where are you from?" },
  { id: "keine-zeit", level: "A1", de: "Heute habe ich keine Zeit.", en: "I don't have time today." },
  { id: "katze", level: "A1", de: "Unsere Katze schläft auf dem Sofa.", en: "Our cat is sleeping on the sofa." },
  { id: "bus", level: "A1", de: "Der Bus kommt um acht Uhr.", en: "The bus comes at eight o'clock." },
  { id: "wochenende", level: "A1", de: "Was machst du am Wochenende?", en: "What are you doing at the weekend?" },
  { id: "einkaufen", level: "A2", de: "Am Samstag gehe ich einkaufen.", en: "I'm going shopping on Saturday." },
  { id: "helfen", level: "A2", de: "Kannst du mir bitte helfen?", en: "Can you help me, please?" },
  { id: "geschlafen", level: "A2", de: "Gestern habe ich lange geschlafen.", en: "Yesterday I slept in." },
  { id: "zug", level: "A2", de: "Der Zug kommt zehn Minuten später.", en: "The train is coming ten minutes later." },
  { id: "weil", level: "A2", de: "Ich lerne Deutsch, weil ich hier arbeite.", en: "I'm learning German because I work here." },
  { id: "meer", level: "A2", de: "Nach dem Frühstück fahren wir ans Meer.", en: "After breakfast we're driving to the sea." },
  { id: "geschenkt", level: "A2", de: "Meine Schwester hat mir ein Buch geschenkt.", en: "My sister gave me a book as a present." },
  { id: "arzt", level: "A2", de: "Ich muss morgen zum Arzt gehen.", en: "I have to go to the doctor tomorrow." },
  { id: "mitkommen", level: "A2", de: "Möchtest du ins Kino mitkommen?", en: "Would you like to come along to the cinema?" },
  { id: "schluessel", level: "A2", de: "Ich habe meinen Schlüssel vergessen.", en: "I've forgotten my key." },
  { id: "umziehen", level: "A2", de: "Im Sommer ziehen wir nach Köln um.", en: "We're moving to Cologne in the summer." },
  { id: "regen", level: "A2", de: "Wenn es regnet, bleiben wir zu Hause.", en: "If it rains, we'll stay at home." },
  { id: "groesser", level: "A2", de: "Meine Wohnung ist größer als deine.", en: "My flat is bigger than yours." },
  { id: "anrufen", level: "A2", de: "Ich rufe dich nach der Arbeit an.", en: "I'll call you after work." },
];
