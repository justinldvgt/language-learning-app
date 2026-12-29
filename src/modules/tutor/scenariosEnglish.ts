/**
 * The tutor scenes of the English course (American English). Same rules as in scenarios.ts, the other
 * way round: the learner answers in English, `de` is the meaning. Add new tutor words to glossaryEnglish.ts.
 */
import { both } from "../../core/i18n/both.ts";
import type { Phrase, Scenario } from "./scenarios.ts";

const DRINKS: Phrase[] = [
  { en: "a coffee", de: "einen Kaffee" },
  { en: "a tea", de: "einen Tee" },
  { en: "a hot chocolate", de: "eine heiße Schokolade" },
];

const MEALS: Phrase[] = [
  { en: "the burger", de: "den Burger" },
  { en: "the soup", de: "die Suppe" },
  { en: "a salad", de: "einen Salat" },
];

export const ENGLISH_SCENARIOS: Scenario[] = [
  {
    id: "coffee",
    icon: "☕",
    title: "Order a coffee",
    level: "A1",
    role: both("a barista in a coffee shop in Chicago", "eine Bedienung in einem Café in Chicago"),
    goal: "Order a drink, choose the size and pay.",
    steps: [
      {
        id: "order",
        tutor: { en: "Hi! What can I get you?", de: "Hallo! Was darf es sein?" },
        replies: [
          { en: "I'd like ___, please.", de: "Ich hätte gern ___, bitte.", fill: DRINKS, reaction: { en: "Sure!", de: "Gern!" } },
          { en: "Can I get ___, please?", de: "Kann ich bitte ___ bekommen?", fill: DRINKS, reaction: { en: "Sure!", de: "Gern!" } },
          { en: "___, please.", de: "___, bitte.", fill: DRINKS, reaction: { en: "Sure!", de: "Gern!" } },
        ],
      },
      {
        id: "size",
        tutor: { en: "What size would you like?", de: "Welche Größe möchten Sie?" },
        replies: [
          { en: "Small, please.", de: "Klein, bitte." },
          { en: "Medium, please.", de: "Mittel, bitte." },
          { en: "Large, please.", de: "Groß, bitte." },
        ],
      },
      {
        id: "here",
        tutor: { en: "For here or to go?", de: "Für hier oder zum Mitnehmen?" },
        replies: [
          { en: "For here, please.", de: "Für hier, bitte." },
          { en: "To go, please.", de: "Zum Mitnehmen, bitte." },
        ],
      },
      {
        id: "name",
        tutor: { en: "And what's your name?", de: "Und wie ist Ihr Name?" },
        replies: [
          { en: "It's ___.", de: "Ich heiße ___.", reaction: { en: "Thanks, {fill}!", de: "Danke, {fill}!" } },
          { en: "My name is ___.", de: "Mein Name ist ___.", reaction: { en: "Thanks, {fill}!", de: "Danke, {fill}!" } },
        ],
      },
      {
        id: "pay",
        tutor: { en: "That's four dollars and fifty cents.", de: "Das macht vier Dollar fünfzig." },
        replies: [
          { en: "Here you go.", de: "Hier, bitte.", reaction: { en: "Thank you!", de: "Danke schön!" } },
          { en: "Can I pay by card?", de: "Kann ich mit Karte zahlen?", reaction: { en: "Yes, of course.", de: "Ja, natürlich." } },
        ],
      },
      {
        id: "bye",
        tutor: { en: "Have a nice day!", de: "Schönen Tag noch!" },
        replies: [
          { en: "Thanks, you too!", de: "Danke, gleichfalls!", next: "end" },
          { en: "Thank you, bye!", de: "Danke, tschüss!", next: "end" },
        ],
      },
    ],
  },
  {
    id: "introduce",
    icon: "👋",
    title: "Say your name and where you're from",
    level: "A1",
    role: both("Emily, a classmate in your English course", "Emily, eine Mitschülerin in deinem Englischkurs"),
    goal: "Introduce yourself: name, home country, city and a hobby.",
    steps: [
      {
        id: "name",
        tutor: { en: "Hi! I'm Emily. What's your name?", de: "Hallo! Ich bin Emily. Wie heißt du?" },
        replies: [
          { en: "My name is ___.", de: "Ich heiße ___.", reaction: { en: "Nice to meet you, {fill}!", de: "Freut mich, {fill}!" } },
          { en: "I'm ___.", de: "Ich bin ___.", reaction: { en: "Nice to meet you, {fill}!", de: "Freut mich, {fill}!" } },
        ],
      },
      {
        id: "from",
        tutor: { en: "Where are you from?", de: "Woher kommst du?" },
        replies: [
          {
            en: "I'm from ___.",
            de: "Ich komme aus ___.",
            fill: [
              { en: "Germany", de: "Deutschland" },
              { en: "Austria", de: "Österreich" },
              { en: "Switzerland", de: "der Schweiz" },
            ],
            reaction: { en: "Oh, cool!", de: "Oh, cool!" },
          },
        ],
      },
      {
        id: "live",
        tutor: { en: "And where do you live now?", de: "Und wo wohnst du jetzt?" },
        replies: [
          {
            en: "I live in ___.",
            de: "Ich wohne in ___.",
            fill: [
              { en: "Berlin", de: "Berlin" },
              { en: "Munich", de: "München" },
              { en: "a small town", de: "einer kleinen Stadt" },
            ],
            reaction: { en: "That sounds nice.", de: "Das klingt schön." },
          },
          {
            en: "I live near ___.",
            de: "Ich wohne in der Nähe von ___.",
            fill: [
              { en: "Cologne", de: "Köln" },
              { en: "Hamburg", de: "Hamburg" },
              { en: "Vienna", de: "Wien" },
            ],
            reaction: { en: "That sounds nice.", de: "Das klingt schön." },
          },
        ],
      },
      {
        id: "hobby",
        tutor: { en: "What do you like to do in your free time?", de: "Was machst du gern in deiner Freizeit?" },
        replies: [
          {
            en: "I like to ___.",
            de: "Ich ___ gern.",
            fill: [
              { en: "read", de: "lese" },
              { en: "cook", de: "koche" },
              { en: "play soccer", de: "spiele Fußball" },
            ],
            reaction: { en: "Me too!", de: "Ich auch!" },
          },
          {
            en: "I like ___.",
            de: "Ich mag ___.",
            fill: [
              { en: "music", de: "Musik" },
              { en: "sports", de: "Sport" },
              { en: "movies", de: "Filme" },
            ],
            reaction: { en: "Me too!", de: "Ich auch!" },
          },
        ],
      },
      {
        id: "bye",
        tutor: { en: "It was nice to meet you. See you tomorrow!", de: "Es war schön, dich kennenzulernen. Bis morgen!" },
        replies: [
          { en: "Nice to meet you, too!", de: "Freut mich auch!", next: "end" },
          { en: "See you tomorrow!", de: "Bis morgen!", next: "end" },
          { en: "Bye, Emily!", de: "Tschüss, Emily!", next: "end" },
        ],
      },
    ],
  },
  {
    id: "directions",
    icon: "🗺️",
    title: both("Ask for directions", "Nach dem Weg fragen"),
    level: "A1",
    role: both("a friendly woman on the street in Boston", "eine freundliche Frau auf der Straße in Boston"),
    goal: both("Ask how to get somewhere and understand the answer.", "Frag nach dem Weg und versteh die Antwort."),
    steps: [
      {
        id: "help",
        tutor: { en: "Hi there! Do you need help?", de: "Hallo! Brauchen Sie Hilfe?" },
        replies: [
          {
            en: "Yes, please. Where is ___?",
            de: "Ja, bitte. Wo ist ___?",
            fill: [
              { en: "the train station", de: "der Bahnhof" },
              { en: "the museum", de: "das Museum" },
              { en: "the nearest restroom", de: "die nächste Toilette" },
            ],
          },
          {
            en: "How do I get to ___?",
            de: "Wie komme ich ___?",
            fill: [
              { en: "the train station", de: "zum Bahnhof" },
              { en: "the museum", de: "zum Museum" },
              { en: "the park", de: "zum Park" },
            ],
          },
          {
            en: "I'm looking for ___.",
            de: "Ich suche ___.",
            fill: [
              { en: "the train station", de: "den Bahnhof" },
              { en: "the museum", de: "das Museum" },
              { en: "a supermarket", de: "einen Supermarkt" },
            ],
          },
        ],
      },
      {
        id: "way",
        tutor: { en: "Go straight and turn left at the bank.", de: "Gehen Sie geradeaus und an der Bank links." },
        replies: [
          { en: "Is it far?", de: "Ist es weit?", reaction: { en: "No, only five minutes on foot.", de: "Nein, nur fünf Minuten zu Fuß." } },
          { en: "Left at the bank?", de: "An der Bank links?", reaction: { en: "Yes, that's right.", de: "Ja, genau." } },
          { en: "Can you say that again, please?", de: "Können Sie das bitte noch einmal sagen?", reaction: { en: "Of course.", de: "Natürlich." }, next: "way" },
        ],
      },
      {
        id: "bus",
        tutor: { en: "You can also take the bus.", de: "Sie können auch den Bus nehmen." },
        replies: [
          { en: "Where is the bus stop?", de: "Wo ist die Bushaltestelle?", reaction: { en: "It's over there.", de: "Sie ist da drüben." } },
          { en: "Which bus do I take?", de: "Welchen Bus nehme ich?", reaction: { en: "Take bus number 7.", de: "Nehmen Sie den Bus Nummer 7." } },
          { en: "No, thanks. I'd like to walk.", de: "Nein, danke. Ich möchte zu Fuß gehen.", reaction: { en: "Good idea!", de: "Gute Idee!" } },
        ],
      },
      {
        id: "bye",
        tutor: { en: "Have a good day!", de: "Schönen Tag noch!" },
        replies: [
          { en: "Thanks for your help!", de: "Danke für Ihre Hilfe!", next: "end" },
          { en: "Thank you, you too!", de: "Danke, gleichfalls!", next: "end" },
        ],
      },
    ],
  },
  {
    id: "diner",
    icon: "🍔",
    title: both("Eat at a diner", "Im Diner essen"),
    level: "A1",
    role: both("a waiter in a diner", "ein Kellner in einem Diner"),
    goal: both("Get a table, order food and drinks and ask for the check.", "Bitte um einen Tisch, bestelle Essen und Getränke und frag nach der Rechnung."),
    steps: [
      {
        id: "table",
        tutor: { en: "Hello! A table for how many?", de: "Hallo! Ein Tisch für wie viele Personen?" },
        replies: [
          {
            en: "A table for ___, please.",
            de: "Ein Tisch für ___, bitte.",
            fill: [
              { en: "one", de: "eine Person" },
              { en: "two", de: "zwei" },
              { en: "four", de: "vier" },
            ],
            reaction: { en: "This way, please.", de: "Hier entlang, bitte." },
          },
          {
            en: "There are ___ of us.",
            de: "Wir sind ___.",
            fill: [
              { en: "two", de: "zu zweit" },
              { en: "three", de: "zu dritt" },
              { en: "four", de: "zu viert" },
            ],
            reaction: { en: "This way, please.", de: "Hier entlang, bitte." },
          },
        ],
      },
      {
        id: "drink",
        tutor: { en: "Here's the menu. Something to drink?", de: "Hier ist die Speisekarte. Etwas zu trinken?" },
        replies: [
          {
            en: "I'd like ___, please.",
            de: "Ich hätte gern ___, bitte.",
            fill: [
              { en: "some water", de: "Wasser" },
              { en: "an orange juice", de: "einen Orangensaft" },
              { en: "an iced tea", de: "einen Eistee" },
            ],
            reaction: { en: "Sure!", de: "Gern!" },
          },
          { en: "Just water, please.", de: "Nur Wasser, bitte.", reaction: { en: "Sure!", de: "Gern!" } },
        ],
      },
      {
        id: "food",
        tutor: { en: "Are you ready to order?", de: "Möchten Sie bestellen?" },
        replies: [
          { en: "Yes, I'd like ___, please.", de: "Ja, ich hätte gern ___, bitte.", fill: MEALS, reaction: { en: "Great choice!", de: "Gute Wahl!" } },
          { en: "Can I have ___, please?", de: "Kann ich bitte ___ haben?", fill: MEALS, reaction: { en: "Great choice!", de: "Gute Wahl!" } },
          { en: "One more minute, please.", de: "Noch eine Minute, bitte.", reaction: { en: "No problem.", de: "Kein Problem." }, next: "food" },
        ],
      },
      {
        id: "good",
        tutor: { en: "Is everything okay?", de: "Ist alles in Ordnung?" },
        replies: [
          { en: "Yes, it's delicious!", de: "Ja, es ist lecker!", reaction: { en: "I'm happy to hear that.", de: "Das freut mich." } },
          { en: "Yes, thank you.", de: "Ja, danke." },
          { en: "Can I have more water, please?", de: "Kann ich bitte noch etwas Wasser haben?", reaction: { en: "Of course.", de: "Natürlich." } },
        ],
      },
      {
        id: "check",
        tutor: { en: "Would you like anything else?", de: "Möchten Sie noch etwas?" },
        replies: [
          { en: "No, thanks. Just the check, please.", de: "Nein, danke. Nur die Rechnung, bitte.", reaction: { en: "Here you go. Have a great day!", de: "Bitte sehr. Einen schönen Tag!" }, next: "end" },
          { en: "Can I have the check, please?", de: "Kann ich bitte die Rechnung haben?", reaction: { en: "Here you go. Have a great day!", de: "Bitte sehr. Einen schönen Tag!" }, next: "end" },
          { en: "Yes, a coffee, please.", de: "Ja, einen Kaffee, bitte.", reaction: { en: "Sure!", de: "Gern!" }, next: "check" },
        ],
      },
    ],
  },
  {
    id: "clothes",
    icon: "👕",
    title: both("Buy clothes", "Kleidung kaufen"),
    level: "A1",
    role: both("a salesperson in a clothing store", "eine Verkäuferin in einem Modegeschäft"),
    goal: both("Ask for something, choose the size and color, and pay.", "Frag nach etwas, wähle Größe und Farbe und bezahle."),
    steps: [
      {
        id: "help",
        tutor: { en: "Hi there! Can I help you?", de: "Hallo! Kann ich Ihnen helfen?" },
        replies: [
          { en: "Yes, I'm looking for ___.", de: "Ja, ich suche ___.", fill: [{ en: "a jacket", de: "eine Jacke" }, { en: "a sweater", de: "einen Pullover" }, { en: "a T-shirt", de: "ein T-Shirt" }], reaction: { en: "Sure, over here.", de: "Gern, hier drüben." } },
          { en: "Yes, do you have ___?", de: "Ja, haben Sie ___?", fill: [{ en: "a jacket", de: "eine Jacke" }, { en: "a sweater", de: "einen Pullover" }, { en: "a T-shirt", de: "ein T-Shirt" }], reaction: { en: "Sure, over here.", de: "Gern, hier drüben." } },
        ],
      },
      {
        id: "size",
        tutor: { en: "What size do you need?", de: "Welche Größe brauchen Sie?" },
        replies: [
          { en: "I need a ___.", de: "Ich brauche ___.", fill: [{ en: "medium", de: "eine M" }, { en: "small", de: "eine S" }, { en: "large", de: "eine L" }], reaction: { en: "Okay!", de: "In Ordnung!" } },
          { en: "I'm not sure.", de: "Ich bin nicht sicher.", reaction: { en: "No problem. Try a medium.", de: "Kein Problem. Probieren Sie eine M." } },
        ],
      },
      {
        id: "color",
        tutor: { en: "What color would you like?", de: "Welche Farbe möchten Sie?" },
        replies: [
          { en: "Do you have it in ___?", de: "Haben Sie das in ___?", fill: [{ en: "black", de: "Schwarz" }, { en: "blue", de: "Blau" }, { en: "green", de: "Grün" }], reaction: { en: "Yes, here you go.", de: "Ja, bitte sehr." } },
          { en: "I'd like ___, please.", de: "Ich hätte gern ___, bitte.", fill: [{ en: "black", de: "Schwarz" }, { en: "blue", de: "Blau" }, { en: "green", de: "Grün" }], reaction: { en: "Here you go.", de: "Bitte sehr." } },
        ],
      },
      {
        id: "try",
        tutor: { en: "Would you like to try it on?", de: "Möchten Sie es anprobieren?" },
        replies: [
          { en: "Yes, where is the fitting room?", de: "Ja, wo ist die Umkleidekabine?", reaction: { en: "It's in the back, on the left.", de: "Sie ist hinten links." } },
          { en: "No, thanks. I'll take it.", de: "Nein, danke. Ich nehme es.", reaction: { en: "Great!", de: "Super!" }, next: "pay" },
        ],
      },
      {
        id: "fit",
        tutor: { en: "How does it fit?", de: "Wie passt es?" },
        replies: [
          { en: "It fits great. I'll take it.", de: "Es passt super. Ich nehme es.", reaction: { en: "Great!", de: "Super!" } },
          { en: "It's too ___.", de: "Es ist zu ___.", fill: [{ en: "small", de: "klein" }, { en: "big", de: "groß" }, { en: "long", de: "lang" }], reaction: { en: "No problem. Here is another size.", de: "Kein Problem. Hier ist eine andere Größe." }, next: "fit" },
        ],
      },
      {
        id: "pay",
        tutor: { en: "That's thirty dollars plus tax.", de: "Das macht dreißig Dollar plus Steuer." },
        replies: [
          { en: "Can I pay by card?", de: "Kann ich mit Karte zahlen?", reaction: { en: "Yes, of course.", de: "Ja, natürlich." } },
          { en: "Here you go.", de: "Hier, bitte.", reaction: { en: "Thank you!", de: "Danke schön!" } },
        ],
      },
      {
        id: "bag",
        tutor: { en: "Do you need a bag?", de: "Brauchen Sie eine Tüte?" },
        replies: [
          { en: "Yes, please.", de: "Ja, bitte.", reaction: { en: "Have a great day!", de: "Einen schönen Tag!" }, next: "end" },
          { en: "No, thanks. I have one.", de: "Nein, danke. Ich habe eine.", reaction: { en: "Have a great day!", de: "Einen schönen Tag!" }, next: "end" },
        ],
      },
    ],
  },
  {
    id: "plans",
    icon: "📅",
    title: both("Make plans with a friend", "Sich mit Freunden verabreden"),
    level: "A1",
    role: both("Chris, a friend from work", "Chris, ein Freund von der Arbeit"),
    goal: both("Suggest something, and agree on a time and a place.", "Schlag etwas vor und mach Zeit und Ort aus."),
    steps: [
      {
        id: "free",
        tutor: { en: "Hey! Are you free on Saturday?", de: "Hey! Hast du am Samstag Zeit?" },
        replies: [
          { en: "Yes, I am. Why?", de: "Ja, habe ich. Warum?", reaction: { en: "Let's do something together!", de: "Lass uns etwas zusammen machen!" } },
          { en: "Sorry, I'm busy on Saturday.", de: "Tut mir leid, am Samstag habe ich keine Zeit.", reaction: { en: "No problem. Then let's meet on Sunday!", de: "Kein Problem. Dann treffen wir uns am Sonntag!" } },
        ],
      },
      {
        id: "idea",
        tutor: { en: "What do you want to do?", de: "Was möchtest du machen?" },
        replies: [
          { en: "Let's go ___.", de: "Lass uns ___ gehen.", fill: [{ en: "swimming", de: "schwimmen" }, { en: "to the movies", de: "ins Kino" }, { en: "for a walk", de: "spazieren" }], reaction: { en: "That sounds fun!", de: "Das klingt gut!" } },
          { en: "How about ___?", de: "Wie wäre es mit ___?", fill: [{ en: "a movie", de: "einem Film" }, { en: "a pizza", de: "einer Pizza" }, { en: "a concert", de: "einem Konzert" }], reaction: { en: "That sounds fun!", de: "Das klingt gut!" } },
          { en: "I don't know. Do you have an idea?", de: "Ich weiß nicht. Hast du eine Idee?", reaction: { en: "There is a new pizza place in town.", de: "Es gibt eine neue Pizzeria in der Stadt." } },
        ],
      },
      {
        id: "time",
        tutor: { en: "Great! What time?", de: "Super! Um wie viel Uhr?" },
        replies: [
          { en: "How about ___?", de: "Wie wäre es um ___?", fill: [{ en: "six o'clock", de: "sechs Uhr" }, { en: "seven thirty", de: "halb acht" }, { en: "noon", de: "zwölf Uhr mittags" }], reaction: { en: "Perfect!", de: "Perfekt!" } },
          { en: "I'm free after ___.", de: "Ich habe ab ___ Zeit.", fill: [{ en: "six o'clock", de: "sechs Uhr" }, { en: "four", de: "vier" }, { en: "noon", de: "zwölf Uhr mittags" }], reaction: { en: "Perfect!", de: "Perfekt!" } },
        ],
      },
      {
        id: "where",
        tutor: { en: "Where should we meet?", de: "Wo sollen wir uns treffen?" },
        replies: [
          { en: "Let's meet at ___.", de: "Treffen wir uns ___.", fill: [{ en: "the station", de: "am Bahnhof" }, { en: "the park", de: "am Park" }, { en: "my place", de: "bei mir" }], reaction: { en: "Good idea!", de: "Gute Idee!" } },
          { en: "Can you pick me up?", de: "Kannst du mich abholen?", reaction: { en: "Sure, no problem.", de: "Klar, kein Problem." } },
        ],
      },
      {
        id: "sister",
        tutor: { en: "Can I bring my sister?", de: "Kann ich meine Schwester mitbringen?" },
        replies: [
          { en: "Of course, no problem!", de: "Natürlich, kein Problem!", reaction: { en: "Thanks!", de: "Danke!" } },
          { en: "Sure, that would be nice.", de: "Klar, das wäre schön.", reaction: { en: "Thanks!", de: "Danke!" } },
        ],
      },
      {
        id: "bye",
        tutor: { en: "See you then!", de: "Bis dann!" },
        replies: [
          { en: "See you!", de: "Bis dann!", next: "end" },
          { en: "I can't wait! Bye!", de: "Ich freue mich schon! Tschüss!", next: "end" },
        ],
      },
    ],
  },
  {
    id: "hotel",
    icon: "🏨",
    title: both("Check in at a hotel", "Im Hotel einchecken"),
    level: "A2",
    role: both("a receptionist at a hotel in New York", "eine Empfangskraft in einem Hotel in New York"),
    goal: both("Check in, understand where your room is and ask questions.", "Check ein, versteh, wo dein Zimmer ist, und stell Fragen."),
    steps: [
      {
        id: "reservation",
        tutor: { en: "Good evening and welcome! Do you have a reservation?", de: "Guten Abend und willkommen! Haben Sie eine Reservierung?" },
        replies: [
          { en: "Yes, my name is ___.", de: "Ja, mein Name ist ___.", reaction: { en: "Thank you. I found it.", de: "Danke. Ich habe sie gefunden." } },
          { en: "Yes, for two nights.", de: "Ja, für zwei Nächte.", reaction: { en: "Thank you. I found it.", de: "Danke. Ich habe sie gefunden." } },
          { en: "No. Do you have a room for tonight?", de: "Nein. Haben Sie ein Zimmer für heute Nacht?", reaction: { en: "Yes, we have one room left.", de: "Ja, wir haben noch ein Zimmer." } },
        ],
      },
      {
        id: "passport",
        tutor: { en: "Can I see your passport, please?", de: "Kann ich bitte Ihren Reisepass sehen?" },
        replies: [
          { en: "Of course. Here it is.", de: "Natürlich. Hier ist er." },
          { en: "Yes, here you go.", de: "Ja, bitte sehr." },
          { en: "One moment, please.", de: "Einen Moment, bitte.", reaction: { en: "No problem.", de: "Kein Problem." } },
        ],
      },
      {
        id: "room",
        tutor: { en: "Your room is on the fifth floor. Here's your key.", de: "Ihr Zimmer ist im vierten Stock. Hier ist Ihr Schlüssel." },
        replies: [
          { en: "Thank you. Where is the elevator?", de: "Danke. Wo ist der Aufzug?", reaction: { en: "It's on your right.", de: "Rechts von Ihnen." } },
          { en: "What time is breakfast?", de: "Um wie viel Uhr gibt es Frühstück?", reaction: { en: "From seven to ten.", de: "Von sieben bis zehn." } },
          { en: "What's the Wi-Fi password?", de: "Wie ist das WLAN-Passwort?", reaction: { en: "It's in your room.", de: "Es liegt in Ihrem Zimmer." } },
        ],
      },
      {
        id: "more",
        tutor: { en: "Do you need anything else?", de: "Brauchen Sie sonst noch etwas?" },
        replies: [
          { en: "When do I have to check out?", de: "Wann muss ich auschecken?", reaction: { en: "Before eleven o'clock.", de: "Vor elf Uhr." } },
          { en: "Could I have another pillow, please?", de: "Könnte ich bitte noch ein Kissen haben?", reaction: { en: "Sure, no problem.", de: "Gern, kein Problem." } },
          { en: "No, that's all. Thank you.", de: "Nein, das ist alles. Danke." },
        ],
      },
      {
        id: "bye",
        tutor: { en: "Enjoy your stay!", de: "Einen schönen Aufenthalt!" },
        replies: [
          { en: "Thank you! Good night!", de: "Danke! Gute Nacht!", next: "end" },
          { en: "Thanks a lot!", de: "Vielen Dank!", next: "end" },
        ],
      },
    ],
  },
  {
    id: "doctor",
    icon: "🩺",
    title: both("At the doctor's", "Beim Arzt"),
    level: "A2",
    role: both("a doctor in Boston", "eine Ärztin in Boston"),
    goal: both("Say what's wrong, answer questions and understand the advice.", "Sag, was dir fehlt, beantworte Fragen und versteh den Rat."),
    steps: [
      {
        id: "problem",
        tutor: { en: "Hello, I'm Doctor Lee. What brings you in today?", de: "Hallo, ich bin Doktor Lee. Was führt Sie heute zu mir?" },
        replies: [
          { en: "I have ___.", de: "Ich habe ___.", fill: [{ en: "a headache", de: "Kopfschmerzen" }, { en: "a fever", de: "Fieber" }, { en: "a sore throat", de: "Halsschmerzen" }], reaction: { en: "I'm sorry to hear that.", de: "Das tut mir leid." } },
          { en: "My ___ hurts.", de: "Mein ___ tut weh.", fill: [{ en: "back", de: "Rücken" }, { en: "knee", de: "Knie" }, { en: "stomach", de: "Bauch" }], reaction: { en: "I'm sorry to hear that.", de: "Das tut mir leid." } },
        ],
      },
      {
        id: "since",
        tutor: { en: "How long have you had this problem?", de: "Seit wann haben Sie dieses Problem?" },
        replies: [
          { en: "For ___.", de: "Seit ___.", fill: [{ en: "two days", de: "zwei Tagen" }, { en: "a week", de: "einer Woche" }, { en: "three weeks", de: "drei Wochen" }], reaction: { en: "I see.", de: "Ich verstehe." } },
          { en: "Since ___.", de: "Seit ___.", fill: [{ en: "yesterday", de: "gestern" }, { en: "Monday", de: "Montag" }, { en: "last week", de: "letzter Woche" }], reaction: { en: "I see.", de: "Ich verstehe." } },
        ],
      },
      {
        id: "medicine",
        tutor: { en: "Do you take any medicine?", de: "Nehmen Sie Medikamente?" },
        replies: [
          { en: "No, I don't.", de: "Nein.", reaction: { en: "Okay.", de: "In Ordnung." } },
          { en: "Yes, I take ___.", de: "Ja, ich nehme ___.", fill: [{ en: "ibuprofen", de: "Ibuprofen" }, { en: "vitamins", de: "Vitamine" }, { en: "aspirin", de: "Aspirin" }], reaction: { en: "Okay.", de: "In Ordnung." } },
        ],
      },
      {
        id: "allergies",
        tutor: { en: "Do you have any allergies?", de: "Haben Sie Allergien?" },
        replies: [
          { en: "No, I don't.", de: "Nein.", reaction: { en: "Good.", de: "Gut." } },
          { en: "Yes, I'm allergic to ___.", de: "Ja, ich bin allergisch gegen ___.", fill: [{ en: "nuts", de: "Nüsse" }, { en: "cats", de: "Katzen" }, { en: "penicillin", de: "Penicillin" }], reaction: { en: "Good to know.", de: "Gut zu wissen." } },
        ],
      },
      {
        id: "advice",
        tutor: { en: "You should drink a lot of water and get some rest.", de: "Sie sollten viel Wasser trinken und sich ausruhen." },
        replies: [
          { en: "Okay, I will.", de: "In Ordnung, das mache ich.", reaction: { en: "Good.", de: "Gut." } },
          { en: "Can I go to work?", de: "Kann ich arbeiten gehen?", reaction: { en: "No, please stay home for two days.", de: "Nein, bitte bleiben Sie zwei Tage zu Hause." } },
          { en: "Do I need medicine?", de: "Brauche ich ein Medikament?", reaction: { en: "Yes, take this three times a day.", de: "Ja, nehmen Sie das dreimal am Tag." } },
        ],
      },
      {
        id: "bye",
        tutor: { en: "Come back if you don't feel better. Get well soon!", de: "Kommen Sie wieder, wenn es Ihnen nicht besser geht. Gute Besserung!" },
        replies: [
          { en: "Thank you, Doctor. Goodbye!", de: "Danke, Frau Doktor. Auf Wiedersehen!", next: "end" },
          { en: "I will. Thank you!", de: "Das mache ich. Danke!", next: "end" },
        ],
      },
    ],
  },
  // ---------- B1 and B2 ----------
  {
    id: "job-interview",
    icon: "💼",
    title: both("A job interview in English", "Ein Vorstellungsgespräch auf Englisch"),
    level: "B1",
    role: both("Karen Miller, who is interviewing you for a job", "Karen Miller, die mit dir ein Vorstellungsgespräch führt"),
    goal: both("Talk about your experience, your strengths and your salary.", "Sprich über deine Erfahrung, deine Stärken und dein Gehalt."),
    steps: [
      {
        id: "welcome",
        tutor: { en: "Hello, I'm Karen Miller. Thank you for coming in. Did you find us easily?", de: "Hallo, ich bin Karen Miller. Danke, dass Sie gekommen sind. Haben Sie gut zu uns gefunden?" },
        replies: [
          { en: "Yes, it was easy to find.", de: "Ja, es war leicht zu finden.", reaction: { en: "Great, let's get started.", de: "Super, dann fangen wir an." } },
          { en: "Yes, thank you for inviting me.", de: "Ja, danke für die Einladung.", reaction: { en: "We're happy to have you here.", de: "Wir freuen uns, dass Sie hier sind." } },
        ],
      },
      {
        id: "experience",
        tutor: { en: "Could you tell me about your work experience?", de: "Könnten Sie mir von Ihrer Berufserfahrung erzählen?" },
        replies: [
          { en: "I've been working as ___ for five years.", de: "Ich arbeite seit fünf Jahren als ___.", fill: [{ en: "a teacher", de: "Lehrerin" }, { en: "a software developer", de: "Softwareentwickler" }, { en: "a nurse", de: "Krankenpflegerin" }], reaction: { en: "That sounds interesting.", de: "Das klingt interessant." } },
          { en: "I used to work for ___.", de: "Früher habe ich für ___ gearbeitet.", fill: [{ en: "a bank", de: "eine Bank" }, { en: "a travel agency", de: "ein Reisebüro" }, { en: "a small company", de: "eine kleine Firma" }], reaction: { en: "What a useful experience!", de: "Was für eine nützliche Erfahrung!" } },
        ],
      },
      {
        id: "why",
        tutor: { en: "Why did you apply for this position?", de: "Warum haben Sie sich auf diese Stelle beworben?" },
        replies: [
          { en: "I'm looking for a new challenge.", de: "Ich suche eine neue Herausforderung.", reaction: { en: "You will find one here!", de: "Die finden Sie hier!" } },
          { en: "I'm interested in working with people from other countries.", de: "Ich möchte gern mit Menschen aus anderen Ländern arbeiten.", reaction: { en: "We have people from twelve countries in our team.", de: "In unserem Team sind Menschen aus zwölf Ländern." } },
          { en: "I've heard a lot of good things about your company.", de: "Ich habe viel Gutes über Ihre Firma gehört.", reaction: { en: "Thank you, that's nice to hear.", de: "Danke, das hört man gern." } },
        ],
      },
      {
        id: "strength",
        tutor: { en: "What would you say is your biggest strength?", de: "Was ist Ihrer Meinung nach Ihre größte Stärke?" },
        replies: [
          { en: "I'm good at ___.", de: "Ich bin gut darin, ___.", fill: [{ en: "solving problems", de: "Probleme zu lösen" }, { en: "explaining things", de: "Dinge zu erklären" }, { en: "organizing events", de: "Veranstaltungen zu organisieren" }], reaction: { en: "That's exactly what we need.", de: "Genau das brauchen wir." } },
          { en: "I stay calm when things get stressful.", de: "Ich bleibe ruhig, wenn es stressig wird.", reaction: { en: "That's very important in this job.", de: "Das ist in diesem Beruf sehr wichtig." } },
        ],
      },
      {
        id: "problem",
        tutor: { en: "Can you describe a problem you had at work and how you solved it?", de: "Können Sie ein Problem bei der Arbeit beschreiben und wie Sie es gelöst haben?" },
        replies: [
          { en: "We were running out of time, so I asked another team for help.", de: "Uns lief die Zeit davon, also bat ich ein anderes Team um Hilfe.", reaction: { en: "That was a smart decision.", de: "Das war eine kluge Entscheidung." } },
          { en: "I had made a mistake, but I told my boss immediately.", de: "Ich hatte einen Fehler gemacht, sagte es aber sofort meinem Chef.", reaction: { en: "I like how honest you are.", de: "Mir gefällt, wie ehrlich Sie sind." } },
        ],
      },
      {
        id: "salary",
        tutor: { en: "What are your salary expectations?", de: "Was sind Ihre Gehaltsvorstellungen?" },
        replies: [
          { en: "I was thinking of around ___.", de: "Ich dachte an etwa ___.", fill: [{ en: "fifty thousand a year", de: "fünfzigtausend im Jahr" }, { en: "four thousand a month", de: "viertausend im Monat" }], reaction: { en: "Okay, I'll write that down.", de: "Okay, das schreibe ich mir auf." } },
          { en: "It depends on the responsibilities.", de: "Das kommt auf die Aufgaben an.", reaction: { en: "Of course, we can talk about that later.", de: "Natürlich, darüber können wir später sprechen." } },
        ],
      },
      {
        id: "bye",
        tutor: { en: "Thank you. We'll let you know by Friday. Do you have any questions?", de: "Danke. Wir geben Ihnen bis Freitag Bescheid. Haben Sie noch Fragen?" },
        replies: [
          { en: "Would it be possible to work from home sometimes?", de: "Wäre es möglich, manchmal von zu Hause aus zu arbeiten?", reaction: { en: "Yes, two days a week. Have a nice day!", de: "Ja, zwei Tage pro Woche. Einen schönen Tag noch!" }, next: "end" },
          { en: "No, you've answered all my questions. Thank you!", de: "Nein, Sie haben alle meine Fragen beantwortet. Danke!", reaction: { en: "Thank you, and have a nice day!", de: "Danke, und einen schönen Tag noch!" }, next: "end" },
        ],
      },
    ],
  },
  {
    id: "hotel-complaint",
    icon: "🛎️",
    title: both("A problem at the hotel", "Ein Problem im Hotel"),
    level: "B1",
    role: both("Jason, who works at the front desk", "Jason, der an der Rezeption arbeitet"),
    goal: both("Complain politely, explain the problem and agree on a solution.", "Beschwere dich höflich, erkläre das Problem und finde eine Lösung."),
    steps: [
      {
        id: "hello",
        tutor: { en: "Good evening, front desk. How can I help you?", de: "Guten Abend, hier ist die Rezeption. Wie kann ich Ihnen helfen?" },
        replies: [
          { en: "I'm afraid there's a problem with my room.", de: "Leider gibt es ein Problem mit meinem Zimmer.", reaction: { en: "I'm sorry to hear that.", de: "Das tut mir leid." } },
          { en: "I'd like to make a complaint.", de: "Ich möchte mich beschweren.", reaction: { en: "Oh, I'm very sorry.", de: "Oh, das tut mir sehr leid." } },
        ],
      },
      {
        id: "problem",
        tutor: { en: "What exactly is wrong?", de: "Was genau stimmt nicht?" },
        replies: [
          { en: "The ___ doesn't work.", de: "___ funktioniert nicht.", fill: [{ en: "shower", de: "Die Dusche" }, { en: "heating", de: "Die Heizung" }, { en: "air conditioning", de: "Die Klimaanlage" }], reaction: { en: "I see, that's annoying.", de: "Verstehe, das ist ärgerlich." } },
          { en: "The room hasn't been cleaned.", de: "Das Zimmer ist nicht geputzt worden.", reaction: { en: "That should never happen.", de: "Das dürfte nie passieren." } },
          { en: "It's so noisy that I can't sleep.", de: "Es ist so laut, dass ich nicht schlafen kann.", reaction: { en: "I understand, that must be terrible.", de: "Ich verstehe, das muss schrecklich sein." } },
        ],
      },
      {
        id: "offer",
        tutor: { en: "I could send somebody up, or you could move to another room.", de: "Ich könnte jemanden hochschicken, oder Sie könnten in ein anderes Zimmer ziehen." },
        replies: [
          { en: "I'd rather move to another room.", de: "Ich würde lieber in ein anderes Zimmer ziehen.", reaction: { en: "No problem, there's a quiet one on the sixth floor.", de: "Kein Problem, im fünften Stock ist ein ruhiges frei." } },
          { en: "Could you send somebody right away?", de: "Könnten Sie sofort jemanden schicken?", reaction: { en: "Yes, somebody will be there in ten minutes.", de: "Ja, in zehn Minuten ist jemand da." } },
        ],
      },
      {
        id: "sorry",
        tutor: { en: "Is there anything else I can do for you?", de: "Kann ich sonst noch etwas für Sie tun?" },
        replies: [
          { en: "I think I should get a discount.", de: "Ich finde, ich sollte einen Rabatt bekommen.", reaction: { en: "You're right. I'll take twenty percent off your bill.", de: "Sie haben recht. Ich ziehe zwanzig Prozent von Ihrer Rechnung ab." } },
          { en: "Could I check out a little later tomorrow?", de: "Könnte ich morgen etwas später auschecken?", reaction: { en: "Of course, you can stay until one.", de: "Natürlich, Sie können bis eins bleiben." } },
          { en: "No, that's all. Thank you for your help.", de: "Nein, das ist alles. Danke für Ihre Hilfe.", reaction: { en: "You're welcome.", de: "Gern geschehen." } },
        ],
      },
      {
        id: "bye",
        tutor: { en: "Thank you for your patience, and good night.", de: "Danke für Ihre Geduld und gute Nacht." },
        replies: [
          { en: "Good night!", de: "Gute Nacht!", next: "end" },
          { en: "Thanks for solving the problem so quickly.", de: "Danke, dass Sie das Problem so schnell gelöst haben.", next: "end" },
        ],
      },
    ],
  },
  {
    id: "home-office-debate",
    icon: "⚖️",
    title: both("Discuss working from home", "Über Homeoffice diskutieren"),
    level: "B2",
    role: both("Rachel, a colleague who prefers the office", "Rachel, eine Kollegin, die lieber im Büro arbeitet"),
    goal: both("Give your opinion, disagree politely and find a compromise.", "Sag deine Meinung, widersprich höflich und finde einen Kompromiss."),
    steps: [
      {
        id: "start",
        tutor: { en: "Have you heard? They want everybody back in the office. I think that's a good idea. What do you think?", de: "Hast du gehört? Alle sollen zurück ins Büro. Ich finde das gut. Was meinst du?" },
        replies: [
          { en: "To be honest, I don't agree.", de: "Ehrlich gesagt sehe ich das anders.", reaction: { en: "Really? Tell me why.", de: "Wirklich? Sag mir, warum." } },
          { en: "I see your point, but I'm not convinced.", de: "Ich verstehe, was du meinst, aber ich bin nicht überzeugt.", reaction: { en: "Okay, then try to convince me.", de: "Okay, dann versuch, mich zu überzeugen." } },
          { en: "It depends on the job.", de: "Das kommt auf die Arbeit an.", reaction: { en: "That's true, but let's talk about our team.", de: "Stimmt, aber reden wir über unser Team." } },
        ],
      },
      {
        id: "argument",
        tutor: { en: "So what's the biggest advantage of working from home?", de: "Was ist denn der größte Vorteil am Homeoffice?" },
        replies: [
          { en: "I get more done because nobody interrupts me.", de: "Ich schaffe mehr, weil mich niemand unterbricht.", reaction: { en: "I have to admit, the office can be loud.", de: "Ich muss zugeben, dass es im Büro laut sein kann." } },
          { en: "I save two hours a day because I don't have to commute.", de: "Ich spare zwei Stunden am Tag, weil ich nicht pendeln muss.", reaction: { en: "Wow, that's a lot of time.", de: "Wow, das ist viel Zeit." } },
          { en: "If I had to come in every day, I would look for another job.", de: "Wenn ich jeden Tag kommen müsste, würde ich mir eine andere Stelle suchen.", reaction: { en: "I didn't know it was so important to you.", de: "Ich wusste nicht, dass es dir so wichtig ist." } },
        ],
      },
      {
        id: "counter",
        tutor: { en: "But don't you miss your colleagues? Good ideas often come up during a coffee break.", de: "Aber fehlen dir die Kollegen nicht? Gute Ideen entstehen oft in der Kaffeepause." },
        replies: [
          { en: "That may be true, but we can also meet online.", de: "Das mag stimmen, aber wir können uns auch online treffen.", reaction: { en: "That's not the same, in my opinion.", de: "Das ist meiner Meinung nach nicht dasselbe." } },
          { en: "You have a point there. I do feel lonely sometimes.", de: "Da hast du recht. Manchmal fühle ich mich wirklich einsam.", reaction: { en: "I'm glad you say that.", de: "Ich bin froh, dass du das sagst." } },
        ],
      },
      {
        id: "new-people",
        tutor: { en: "And what about new employees? They learn much faster when somebody sits next to them.", de: "Und was ist mit neuen Mitarbeitern? Sie lernen viel schneller, wenn jemand neben ihnen sitzt." },
        replies: [
          { en: "I hadn't thought of that.", de: "Daran hatte ich nicht gedacht.", reaction: { en: "I wish our boss had explained it like that.", de: "Ich wünschte, unser Chef hätte es so erklärt." } },
          { en: "On the other hand, they could have a mentor online.", de: "Andererseits könnten sie online einen Mentor haben.", reaction: { en: "Maybe, but it takes more effort.", de: "Vielleicht, aber es kostet mehr Mühe." } },
        ],
      },
      {
        id: "compromise",
        tutor: { en: "So, can we find a compromise?", de: "Also, finden wir einen Kompromiss?" },
        replies: [
          { en: "What if we all came in on ___?", de: "Was wäre, wenn wir alle am ___ kämen?", fill: [{ en: "Tuesdays", de: "Dienstag" }, { en: "Wednesdays", de: "Mittwoch" }, { en: "Thursdays", de: "Donnerstag" }], reaction: { en: "That sounds reasonable. I could live with that.", de: "Das klingt vernünftig. Damit könnte ich leben." } },
          { en: "I'd suggest two days at home and three in the office.", de: "Ich würde zwei Tage zu Hause und drei im Büro vorschlagen.", reaction: { en: "That sounds reasonable. I could live with that.", de: "Das klingt vernünftig. Damit könnte ich leben." } },
        ],
      },
      {
        id: "end",
        tutor: { en: "Should we suggest it to our boss together?", de: "Sollen wir es unserem Chef zusammen vorschlagen?" },
        replies: [
          { en: "Yes, let's do it this afternoon.", de: "Ja, machen wir das heute Nachmittag.", reaction: { en: "Great, I'm looking forward to it!", de: "Super, ich freue mich darauf!" }, next: "end" },
          { en: "I'd rather write down our arguments first.", de: "Ich würde lieber erst unsere Argumente aufschreiben.", reaction: { en: "Good idea, let's prepare it well.", de: "Gute Idee, bereiten wir es gut vor." }, next: "end" },
        ],
      },
    ],
  },
];
