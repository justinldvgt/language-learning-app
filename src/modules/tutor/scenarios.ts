/**
 * The tutor's micro-scenarios for the German course (English course: scenariosEnglish.ts, Swedish course: scenariosSwedish.ts): short, hand-written dialogues for absolute beginners.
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
import type { LessonPair } from "../../core/course.ts";

/** A line in the language you learn and its meaning. */
export type Phrase = LessonPair;

/** The reply and its meaning; "___" marks a blank in both. */
export type Reply = Phrase & {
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
    id: "restaurant",
    icon: "🍽️",
    title: "Eat at a restaurant",
    level: "A1",
    role: "a waiter in a restaurant",
    goal: "Get a table, order food and drinks, and pay.",
    steps: [
      {
        id: "table",
        tutor: { de: "Guten Abend! Haben Sie reserviert?", en: "Good evening! Do you have a reservation?" },
        replies: [
          { de: "Nein. Haben Sie einen Tisch für ___?", en: "No. Do you have a table for ___?", fill: [{ de: "zwei", en: "two" }, { de: "drei", en: "three" }, { de: "vier", en: "four" }], reaction: { de: "Ja, natürlich. Kommen Sie bitte mit.", en: "Yes, of course. Please come with me." } },
          { de: "Ja, auf den Namen ___.", en: "Yes, under the name ___.", reaction: { de: "Danke. Kommen Sie bitte mit.", en: "Thank you. Please come with me." } },
        ],
      },
      {
        id: "drink",
        tutor: { de: "Was möchten Sie trinken?", en: "What would you like to drink?" },
        replies: [
          { de: "Ich hätte gern ___.", en: "I'd like ___.", fill: [{ de: "ein Wasser", en: "a water" }, { de: "einen Apfelsaft", en: "an apple juice" }, { de: "ein Bier", en: "a beer" }], reaction: { de: "Gern!", en: "Sure!" } },
          { de: "Für mich ___, bitte.", en: "For me, ___, please.", fill: [{ de: "ein Wasser", en: "a water" }, { de: "einen Apfelsaft", en: "an apple juice" }, { de: "ein Bier", en: "a beer" }], reaction: { de: "Gern!", en: "Sure!" } },
        ],
      },
      {
        id: "food",
        tutor: { de: "Und was möchten Sie essen?", en: "And what would you like to eat?" },
        replies: [
          { de: "Ich nehme ___, bitte.", en: "I'll have ___, please.", fill: [{ de: "die Suppe", en: "the soup" }, { de: "den Salat", en: "the salad" }, { de: "das Schnitzel", en: "the schnitzel" }], reaction: { de: "Sehr gut!", en: "Very good!" } },
          { de: "Was können Sie empfehlen?", en: "What can you recommend?", reaction: { de: "Das Schnitzel ist sehr lecker.", en: "The schnitzel is very tasty." }, next: "food" },
        ],
      },
      {
        id: "taste",
        tutor: { de: "Hat es Ihnen geschmeckt?", en: "Did you enjoy your meal?" },
        replies: [
          { de: "Ja, sehr gut, danke!", en: "Yes, very much, thank you!", reaction: { de: "Das freut mich!", en: "I'm glad to hear that!" } },
          { de: "Ja, es war sehr lecker!", en: "Yes, it was delicious!", reaction: { de: "Das freut mich!", en: "I'm glad to hear that!" } },
        ],
      },
      {
        id: "more",
        tutor: { de: "Möchten Sie noch etwas?", en: "Would you like anything else?" },
        replies: [
          { de: "Nein danke, die Rechnung, bitte.", en: "No thanks, the bill, please.", reaction: { de: "Gern.", en: "Of course." } },
          { de: "Nein danke, ich möchte zahlen.", en: "No thanks, I'd like to pay.", reaction: { de: "Gern.", en: "Of course." } },
          { de: "Ja, noch ___, bitte.", en: "Yes, another ___, please.", fill: [{ de: "ein Wasser", en: "water" }, { de: "einen Kaffee", en: "coffee" }, { de: "ein Bier", en: "beer" }], reaction: { de: "Kommt sofort!", en: "Coming right up!" }, next: "more" },
        ],
      },
      {
        id: "together",
        tutor: { de: "Zusammen oder getrennt?", en: "Together or separately?" },
        replies: [
          { de: "Zusammen, bitte.", en: "Together, please.", reaction: { de: "Das macht 24 Euro.", en: "That's 24 euros." } },
          { de: "Getrennt, bitte.", en: "Separately, please.", reaction: { de: "Das macht dann 12 Euro für Sie.", en: "That's 12 euros for you, then." } },
        ],
      },
      {
        id: "pay",
        tutor: { de: "Zahlen Sie bar oder mit Karte?", en: "Are you paying cash or by card?" },
        replies: [
          { de: "Mit Karte, bitte.", en: "By card, please.", reaction: { de: "Vielen Dank! Schönen Abend noch!", en: "Thank you very much! Have a nice evening!" }, next: "end" },
          { de: "Bar. Stimmt so.", en: "Cash. Keep the change.", reaction: { de: "Vielen Dank! Schönen Abend noch!", en: "Thank you very much! Have a nice evening!" }, next: "end" },
        ],
      },
    ],
  },
  {
    id: "supermarket",
    icon: "🛒",
    title: "Find something in the supermarket",
    level: "A1",
    role: "a shop assistant in a supermarket",
    goal: "Ask where something is, understand the answer and pay at the checkout.",
    steps: [
      {
        id: "find",
        tutor: { de: "Guten Tag! Kann ich Ihnen helfen?", en: "Hello! Can I help you?" },
        replies: [
          { de: "Ja, wo finde ich ___?", en: "Yes, where can I find ___?", fill: [{ de: "die Milch", en: "the milk" }, { de: "den Käse", en: "the cheese" }, { de: "das Brot", en: "the bread" }], reaction: { de: "Einen Moment …", en: "One moment …" } },
          { de: "Ja, ich suche ___.", en: "Yes, I'm looking for ___.", fill: [{ de: "die Milch", en: "the milk" }, { de: "den Käse", en: "the cheese" }, { de: "das Brot", en: "the bread" }], reaction: { de: "Einen Moment …", en: "One moment …" } },
        ],
      },
      {
        id: "where",
        tutor: { de: "Das ist hinten links, neben dem Obst.", en: "That's at the back on the left, next to the fruit." },
        replies: [
          { de: "Hinten links, danke!", en: "At the back on the left, thanks!", reaction: { de: "Gern!", en: "You're welcome!" } },
          { de: "Können Sie das bitte wiederholen?", en: "Could you repeat that, please?", reaction: { de: "Ja, natürlich.", en: "Yes, of course." }, next: "where" },
        ],
      },
      {
        id: "more",
        tutor: { de: "Brauchen Sie noch etwas?", en: "Do you need anything else?" },
        replies: [
          { de: "Nein danke, das ist alles.", en: "No thanks, that's all.", reaction: { de: "Dann kommen Sie bitte zur Kasse.", en: "Then please come to the checkout." } },
          { de: "Ja, haben Sie auch ___?", en: "Yes, do you also have ___?", fill: [{ de: "Eier", en: "eggs" }, { de: "Butter", en: "butter" }, { de: "Bananen", en: "bananas" }], reaction: { de: "Ja, hier rechts.", en: "Yes, here on the right." }, next: "more" },
        ],
      },
      {
        id: "bag",
        tutor: { de: "Das macht 12 Euro. Brauchen Sie eine Tüte?", en: "That's 12 euros. Do you need a bag?" },
        replies: [
          { de: "Ja, bitte.", en: "Yes, please." },
          { de: "Nein danke, ich habe eine Tasche.", en: "No thanks, I have a bag.", reaction: { de: "Super!", en: "Great!" } },
        ],
      },
      {
        id: "pay",
        tutor: { de: "Bar oder mit Karte?", en: "Cash or card?" },
        replies: [
          { de: "Mit Karte, bitte.", en: "By card, please." },
          { de: "Bar, bitte.", en: "Cash, please." },
        ],
      },
      {
        id: "bye",
        tutor: { de: "Vielen Dank! Auf Wiedersehen!", en: "Thank you very much! Goodbye!" },
        replies: [
          { de: "Auf Wiedersehen!", en: "Goodbye!", next: "end" },
          { de: "Danke, tschüss!", en: "Thanks, bye!", next: "end" },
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
  {
    id: "doctor",
    icon: "🩺",
    title: "Make a doctor's appointment",
    level: "A2",
    role: "the receptionist at a doctor's practice, on the phone",
    goal: "Say what's wrong, get an appointment and confirm the time.",
    steps: [
      {
        id: "hello",
        tutor: { de: "Praxis Doktor Weber, guten Morgen!", en: "Doctor Weber's practice, good morning!" },
        replies: [
          { de: "Guten Morgen, ich brauche einen Termin.", en: "Good morning, I need an appointment.", reaction: { de: "Gern.", en: "Of course." } },
          { de: "Guten Morgen, haben Sie heute einen Termin frei?", en: "Good morning, do you have an appointment free today?", reaction: { de: "Einen Moment, bitte.", en: "One moment, please." } },
        ],
      },
      {
        id: "problem",
        tutor: { de: "Was fehlt Ihnen denn?", en: "What seems to be the problem?" },
        replies: [
          { de: "Ich habe ___.", en: "I have ___.", fill: [{ de: "Kopfschmerzen", en: "a headache" }, { de: "Fieber", en: "a fever" }, { de: "Husten", en: "a cough" }], reaction: { de: "Oh, das tut mir leid.", en: "Oh, I'm sorry to hear that." } },
          { de: "Mir tut ___ weh.", en: "My ___ hurts.", fill: [{ de: "der Rücken", en: "back" }, { de: "der Hals", en: "throat" }, { de: "das Knie", en: "knee" }], reaction: { de: "Oh, das tut mir leid.", en: "Oh, I'm sorry to hear that." } },
        ],
      },
      {
        id: "time",
        tutor: { de: "Können Sie heute um 15 Uhr kommen?", en: "Can you come at 3 p.m. today?" },
        replies: [
          { de: "Ja, das passt gut.", en: "Yes, that works well.", reaction: { de: "Sehr gut!", en: "Very good!" } },
          { de: "Nein, haben Sie auch morgen etwas frei?", en: "No, do you have anything free tomorrow?", reaction: { de: "Ja, morgen um 9 Uhr. Das notiere ich.", en: "Yes, tomorrow at 9. I'll note that down." } },
        ],
      },
      {
        id: "first",
        tutor: { de: "Waren Sie schon einmal bei uns?", en: "Have you been here before?" },
        replies: [
          { de: "Ja, ich war schon einmal da.", en: "Yes, I've been there before.", reaction: { de: "Gut!", en: "Good!" } },
          { de: "Nein, ich komme zum ersten Mal.", en: "No, this is my first time.", reaction: { de: "Dann bringen Sie bitte Ihre Karte von der Krankenkasse mit.", en: "Then please bring your health insurance card." } },
        ],
      },
      {
        id: "name",
        tutor: { de: "Wie ist Ihr Name, bitte?", en: "What is your name, please?" },
        replies: [
          { de: "Mein Name ist ___.", en: "My name is ___.", reaction: { de: "Danke, {fill}.", en: "Thank you, {fill}." } },
          { de: "Ich heiße ___.", en: "My name is ___.", reaction: { de: "Danke, {fill}.", en: "Thank you, {fill}." } },
        ],
      },
      {
        id: "bye",
        tutor: { de: "Dann bis bald und gute Besserung!", en: "See you soon then, and get well soon!" },
        replies: [
          { de: "Vielen Dank, auf Wiederhören!", en: "Thank you very much, goodbye!", next: "end" },
          { de: "Danke, bis dann!", en: "Thanks, see you then!", next: "end" },
        ],
      },
    ],
  },
];
