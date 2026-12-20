/**
 * The tutor's micro-scenarios: short, hand-written dialogues for absolute beginners.
 * No AI: every line is written here, so it is free, works offline and is always correct German.
 *
 * How a scenario works:
 * - The tutor says a step's line (`tutor`).
 * - The learner answers. The first 3 `replies` are shown as tap-able reply chips.
 *   "___" in a reply is a blank: the learner picks one of the `fill` suggestions or types any word.
 * - If the answer fits a reply, the tutor says that reply's `reaction` (optional) and goes to `next`
 *   (default: the following step; "end" finishes the scene). "{fill}" in a reaction is replaced
 *   by what the learner put in the blank, e.g. "Freut mich, {fill}!" → "Freut mich, Anna!".
 *
 * To add a scenario: copy one below, keep the German simple (A1/A2), and add every new word
 * the tutor says to glossary.ts (a test checks this).
 */
import type { Level } from "../../core/content/types.ts";

/** A German line with its English meaning. */
export type Phrase = { de: string; en: string };

export type Reply = {
  /** German reply; "___" marks a blank. */
  de: string;
  en: string;
  /** Suggestions for the blank (any other word is accepted too). Empty = free blank, e.g. your name. */
  fill?: Phrase[];
  /** The tutor's short answer to this reply, before the next step. */
  reaction?: Phrase;
  /** Id of the next step, or "end". Default: the following step. */
  next?: string;
};

export type Step = {
  id: string;
  tutor: Phrase;
  /** 1–3 replies, shown as reply chips. */
  replies: Reply[];
};

export type Scenario = {
  id: string;
  icon: string;
  title: string;
  level: Level;
  /** Who the tutor plays. */
  role: string;
  /** What the learner will be able to do afterwards. */
  goal: string;
  steps: Step[];
};

export const BLANK = "___";

const DRINKS: Phrase[] = [
  { de: "einen Kaffee", en: "a coffee" },
  { de: "einen Tee", en: "a tea" },
  { de: "ein Wasser", en: "a water" },
];

const BAKERY: Phrase[] = [
  { de: "zwei Brötchen", en: "two bread rolls" },
  { de: "ein Brot", en: "a loaf of bread" },
  { de: "eine Brezel", en: "a pretzel" },
];

const CITIES: Phrase[] = [
  { de: "München", en: "Munich" },
  { de: "Hamburg", en: "Hamburg" },
  { de: "Berlin", en: "Berlin" },
];

export const SCENARIOS: Scenario[] = [
  {
    id: "coffee",
    icon: "☕",
    title: "Order a coffee",
    level: "A1",
    role: "a barista in a café in Berlin",
    goal: "Order a drink, choose the size and pay.",
    steps: [
      {
        id: "order",
        tutor: { de: "Hallo! Was möchten Sie?", en: "Hello! What would you like?" },
        replies: [
          { de: "Ich möchte ___, bitte.", en: "I'd like ___, please.", fill: DRINKS, reaction: { de: "Gern!", en: "Sure!" } },
          { de: "Ich hätte gern ___.", en: "I'd like ___.", fill: DRINKS, reaction: { de: "Gern!", en: "Sure!" } },
          { de: "___, bitte.", en: "___, please.", fill: DRINKS, reaction: { de: "Gern!", en: "Sure!" } },
        ],
      },
      {
        id: "size",
        tutor: { de: "Groß oder klein?", en: "Large or small?" },
        replies: [
          { de: "Groß, bitte.", en: "Large, please." },
          { de: "Klein, bitte.", en: "Small, please." },
        ],
      },
      {
        id: "here",
        tutor: { de: "Für hier oder zum Mitnehmen?", en: "For here or to take away?" },
        replies: [
          { de: "Für hier, bitte.", en: "For here, please." },
          { de: "Zum Mitnehmen, bitte.", en: "To take away, please." },
        ],
      },
      {
        id: "pay",
        tutor: { de: "Das macht 3,50 Euro.", en: "That's 3.50 euros." },
        replies: [
          { de: "Hier, bitte.", en: "Here you go.", reaction: { de: "Danke schön!", en: "Thank you!" } },
          { de: "Kann ich mit Karte zahlen?", en: "Can I pay by card?", reaction: { de: "Ja, natürlich.", en: "Yes, of course." } },
          { de: "Mit Karte, bitte.", en: "By card, please.", reaction: { de: "Ja, natürlich.", en: "Yes, of course." } },
        ],
      },
      {
        id: "bye",
        tutor: { de: "Schönen Tag noch!", en: "Have a nice day!" },
        replies: [
          { de: "Danke, Ihnen auch!", en: "Thanks, you too!", next: "end" },
          { de: "Danke, tschüss!", en: "Thanks, bye!", next: "end" },
        ],
      },
    ],
  },
  {
    id: "introduce",
    icon: "👋",
    title: "Say your name and where you're from",
    level: "A1",
    role: "Lena, a classmate in your German course",
    goal: "Introduce yourself: name, home country, city and a hobby.",
    steps: [
      {
        id: "name",
        tutor: { de: "Hallo! Ich bin Lena. Wie heißt du?", en: "Hi! I'm Lena. What's your name?" },
        replies: [
          { de: "Ich heiße ___.", en: "My name is ___.", reaction: { de: "Freut mich, {fill}!", en: "Nice to meet you, {fill}!" } },
          { de: "Ich bin ___.", en: "I'm ___.", reaction: { de: "Freut mich, {fill}!", en: "Nice to meet you, {fill}!" } },
          { de: "Mein Name ist ___.", en: "My name is ___.", reaction: { de: "Freut mich, {fill}!", en: "Nice to meet you, {fill}!" } },
        ],
      },
      {
        id: "from",
        tutor: { de: "Woher kommst du?", en: "Where are you from?" },
        replies: [
          {
            de: "Ich komme aus ___.",
            en: "I'm from ___.",
            fill: [
              { de: "Kanada", en: "Canada" },
              { de: "England", en: "England" },
              { de: "Australien", en: "Australia" },
            ],
            reaction: { de: "Cool! Ich komme aus Hamburg.", en: "Cool! I'm from Hamburg." },
          },
        ],
      },
      {
        id: "live",
        tutor: { de: "Wo wohnst du jetzt?", en: "Where do you live now?" },
        replies: [
          {
            de: "Ich wohne in ___.",
            en: "I live in ___.",
            fill: [
              { de: "Berlin", en: "Berlin" },
              { de: "Toronto", en: "Toronto" },
              { de: "München", en: "Munich" },
            ],
            reaction: { de: "Schön!", en: "Nice!" },
          },
        ],
      },
      {
        id: "hobby",
        tutor: { de: "Was machst du gern?", en: "What do you like doing?" },
        replies: [
          {
            de: "Ich ___ gern.",
            en: "I like ___ (doing).",
            fill: [
              { de: "lese", en: "read (reading)" },
              { de: "koche", en: "cook (cooking)" },
              { de: "reise", en: "travel (travelling)" },
            ],
            reaction: { de: "Ich auch!", en: "Me too!" },
          },
          {
            de: "Ich spiele gern ___.",
            en: "I like playing ___.",
            fill: [
              { de: "Fußball", en: "football / soccer" },
              { de: "Tennis", en: "tennis" },
              { de: "Gitarre", en: "guitar" },
            ],
            reaction: { de: "Cool! Ich auch!", en: "Cool! Me too!" },
          },
        ],
      },
      {
        id: "bye",
        tutor: { de: "Super! Bis morgen im Kurs!", en: "Great! See you tomorrow in class!" },
        replies: [
          { de: "Bis morgen!", en: "See you tomorrow!", next: "end" },
          { de: "Tschüss, Lena!", en: "Bye, Lena!", next: "end" },
          { de: "Bis dann!", en: "See you then!", next: "end" },
        ],
      },
    ],
  },
  {
    id: "bathroom",
    icon: "🚻",
    title: "Ask for the bathroom",
    level: "A1",
    role: "a waiter in a restaurant",
    goal: "Ask where the toilet is, understand the answer and order a drink.",
    steps: [
      {
        id: "ask",
        tutor: { de: "Guten Abend! Kann ich Ihnen helfen?", en: "Good evening! Can I help you?" },
        replies: [
          { de: "Entschuldigung, wo ist die Toilette?", en: "Excuse me, where is the toilet?" },
          { de: "Wo sind die Toiletten, bitte?", en: "Where are the toilets, please?" },
          { de: "Gibt es hier eine Toilette?", en: "Is there a toilet here?" },
        ],
      },
      {
        id: "where",
        tutor: { de: "Die Toilette ist hinten links.", en: "The toilet is at the back on the left." },
        replies: [
          { de: "Danke schön!", en: "Thank you!" },
          { de: "Hinten links?", en: "At the back on the left?", reaction: { de: "Ja, genau. Neben der Küche.", en: "Yes, exactly. Next to the kitchen." } },
          { de: "Vielen Dank!", en: "Thanks a lot!" },
        ],
      },
      {
        id: "drink",
        tutor: { de: "Bitte schön! Möchten Sie danach etwas trinken?", en: "You're welcome! Would you like something to drink afterwards?" },
        replies: [
          {
            de: "Ja, ___, bitte.",
            en: "Yes, ___, please.",
            fill: [
              { de: "ein Wasser", en: "a water" },
              { de: "eine Cola", en: "a cola" },
              { de: "ein Bier", en: "a beer" },
            ],
            reaction: { de: "Kommt sofort!", en: "Coming right up!" },
            next: "end",
          },
          { de: "Nein, danke.", en: "No, thank you.", reaction: { de: "Kein Problem.", en: "No problem." }, next: "end" },
          { de: "Später, bitte.", en: "Later, please.", reaction: { de: "Alles klar.", en: "All right." }, next: "end" },
        ],
      },
    ],
  },
  {
    id: "bakery",
    icon: "🥨",
    title: "Buy bread at the bakery",
    level: "A1",
    role: "a shop assistant at a bakery",
    goal: "Ask for bread, say that's all and pay.",
    steps: [
      {
        id: "order",
        tutor: { de: "Guten Morgen! Was darf es sein?", en: "Good morning! What can I get you?" },
        replies: [
          { de: "Ich hätte gern ___.", en: "I'd like ___.", fill: BAKERY },
          { de: "Ich möchte ___, bitte.", en: "I'd like ___, please.", fill: BAKERY },
          { de: "___, bitte.", en: "___, please.", fill: BAKERY },
        ],
      },
      {
        id: "more",
        tutor: { de: "Gern. Sonst noch etwas?", en: "Sure. Anything else?" },
        replies: [
          { de: "Nein, danke. Das ist alles.", en: "No, thank you. That's all." },
          {
            de: "Ja, ___, bitte.",
            en: "Yes, ___, please.",
            fill: [
              { de: "ein Stück Kuchen", en: "a piece of cake" },
              { de: "einen Kaffee", en: "a coffee" },
              { de: "ein Croissant", en: "a croissant" },
            ],
            reaction: { de: "Gern.", en: "Sure." },
          },
        ],
      },
      {
        id: "pay",
        tutor: { de: "Das macht 4,20 Euro.", en: "That's 4.20 euros." },
        replies: [
          { de: "Hier, bitte.", en: "Here you go.", reaction: { de: "Danke schön!", en: "Thank you!" } },
          { de: "Kann ich mit Karte zahlen?", en: "Can I pay by card?", reaction: { de: "Ja, klar.", en: "Yes, sure." } },
          { de: "Wie viel, bitte?", en: "How much, please?", reaction: { de: "Vier Euro zwanzig.", en: "Four euros twenty." }, next: "pay" },
        ],
      },
      {
        id: "bye",
        tutor: { de: "Schönen Tag noch!", en: "Have a nice day!" },
        replies: [
          { de: "Danke, gleichfalls!", en: "Thanks, you too!", next: "end" },
          { de: "Danke, tschüss!", en: "Thanks, bye!", next: "end" },
          { de: "Auf Wiedersehen!", en: "Goodbye!", next: "end" },
        ],
      },
    ],
  },
  {
    id: "train",
    icon: "🚆",
    title: "Buy a train ticket",
    level: "A2",
    role: "a ticket seller at the train station",
    goal: "Buy a one-way or return ticket, ask about the train and pay.",
    steps: [
      {
        id: "where",
        tutor: { de: "Guten Tag! Wohin möchten Sie fahren?", en: "Hello! Where would you like to go?" },
        replies: [
          { de: "Nach ___, bitte.", en: "To ___, please.", fill: CITIES, reaction: { de: "Gern.", en: "Sure." } },
          { de: "Eine Fahrkarte nach ___, bitte.", en: "A ticket to ___, please.", fill: CITIES, reaction: { de: "Gern.", en: "Sure." } },
          { de: "Ich möchte nach ___ fahren.", en: "I'd like to go to ___.", fill: CITIES, reaction: { de: "Gern.", en: "Sure." } },
        ],
      },
      {
        id: "type",
        tutor: { de: "Einfach oder hin und zurück?", en: "One-way or return?" },
        replies: [
          { de: "Einfach, bitte.", en: "One-way, please." },
          { de: "Hin und zurück, bitte.", en: "Return, please." },
          {
            de: "Was kostet das?",
            en: "How much is it?",
            reaction: { de: "Einfach 49 Euro, hin und zurück 98 Euro.", en: "One-way 49 euros, return 98 euros." },
            next: "type",
          },
        ],
      },
      {
        id: "when",
        tutor: { de: "Wann möchten Sie fahren?", en: "When would you like to travel?" },
        replies: [
          { de: "Heute, bitte.", en: "Today, please.", reaction: { de: "Gut.", en: "Good." } },
          { de: "Morgen früh.", en: "Tomorrow morning.", reaction: { de: "Gut.", en: "Good." } },
          {
            de: "Um ___ Uhr.",
            en: "At ___ o'clock.",
            fill: [
              { de: "acht", en: "eight" },
              { de: "zehn", en: "ten" },
              { de: "zwölf", en: "twelve" },
            ],
            reaction: { de: "Gut.", en: "Good." },
          },
        ],
      },
      {
        id: "train",
        tutor: { de: "Der Zug fährt um 10:15 Uhr von Gleis 4.", en: "The train leaves at 10:15 from platform 4." },
        replies: [
          { de: "Danke, das passt.", en: "Thanks, that works." },
          { de: "Muss ich umsteigen?", en: "Do I have to change trains?", reaction: { de: "Nein, der Zug fährt direkt.", en: "No, the train goes direct." } },
          { de: "Von welchem Gleis?", en: "From which platform?", reaction: { de: "Von Gleis vier.", en: "From platform four." } },
        ],
      },
      {
        id: "pay",
        tutor: { de: "Möchten Sie mit Karte oder bar zahlen?", en: "Would you like to pay by card or cash?" },
        replies: [
          {
            de: "Mit Karte, bitte.",
            en: "By card, please.",
            reaction: { de: "Gut. Hier ist Ihre Fahrkarte. Gute Reise!", en: "Good. Here is your ticket. Have a good trip!" },
            next: "end",
          },
          {
            de: "Bar, bitte.",
            en: "Cash, please.",
            reaction: { de: "Gut. Hier ist Ihre Fahrkarte. Gute Reise!", en: "Good. Here is your ticket. Have a good trip!" },
            next: "end",
          },
        ],
      },
    ],
  },
];

/** The scenario with this id, or undefined. */
export function getScenario(id: string): Scenario | undefined {
  return SCENARIOS.find((scenario) => scenario.id === id);
}
