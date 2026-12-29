/** The spoken texts of the English course (B1 and B2). Rules: stories.ts. The questions are in German. */
import { both } from "../../core/i18n/both.ts";
import type { Story } from "./stories.ts";

export const ENGLISH_STORIES: Story[] = [
  {
    id: "voicemail",
    level: "B1",
    icon: "📱",
    title: both("A voicemail from a friend", "Eine Sprachnachricht von einer Freundin"),
    lines: [
      { en: "Hey, it's Megan.", de: "Hey, hier ist Megan." },
      { en: "I'm calling about the trip on Saturday.", de: "Ich rufe wegen des Ausflugs am Samstag an." },
      { en: "The weather forecast looks terrible, so we should probably change our plans.", de: "Die Wettervorhersage sieht schrecklich aus, also sollten wir unsere Pläne wohl ändern." },
      { en: "Instead of hiking, we could go to the new climbing gym downtown.", de: "Statt zu wandern, könnten wir in die neue Kletterhalle in der Innenstadt gehen." },
      { en: "It costs fifteen dollars, but they have a discount for students.", de: "Es kostet fünfzehn Dollar, aber es gibt einen Rabatt für Studierende." },
      { en: "Please call me back before Friday, because I have to book a time.", de: "Ruf mich bitte vor Freitag zurück, denn ich muss eine Zeit buchen." },
    ],
    questions: [
      { question: "Warum will Megan den Plan ändern?", options: ["Das Wetter wird schlecht", "Sie ist krank", "Sie hat kein Geld"], quote: "The weather forecast looks terrible" },
      { question: "Was schlägt sie vor?", options: ["In eine Kletterhalle zu gehen", "Ins Kino zu gehen", "Am Sonntag zu wandern"], quote: "we could go to the new climbing gym downtown" },
      { question: "Warum soll man vor Freitag zurückrufen?", options: ["Sie muss buchen", "Sie fährt weg", "Der Rabatt endet"], quote: "because I have to book a time" },
    ],
  },
  {
    id: "airport",
    level: "B1",
    icon: "✈️",
    title: both("At the airport", "Am Flughafen"),
    lines: [
      { en: "This is an announcement for passengers on the flight to Boston.", de: "Dies ist eine Durchsage für Passagiere des Flugs nach Boston." },
      { en: "Your flight is delayed by about ninety minutes because of a technical problem.", de: "Ihr Flug verspätet sich wegen eines technischen Problems um etwa neunzig Minuten." },
      { en: "We expect to start boarding at half past four.", de: "Wir beginnen voraussichtlich um halb fünf mit dem Einsteigen." },
      { en: "Please note that the gate has changed from twelve to twenty.", de: "Bitte beachten Sie, dass sich das Gate von zwölf auf zwanzig geändert hat." },
      { en: "You can pick up a free drink and a sandwich at the information desk.", de: "Am Informationsschalter können Sie ein kostenloses Getränk und ein Sandwich abholen." },
      { en: "We are sorry for the inconvenience.", de: "Wir bitten um Entschuldigung für die Unannehmlichkeiten." },
    ],
    questions: [
      { question: "Warum hat der Flug Verspätung?", options: ["Wegen eines technischen Problems", "Wegen des Wetters", "Wegen eines Streiks"], quote: "because of a technical problem" },
      { question: "Was hat sich noch geändert?", options: ["Das Gate", "Das Ziel", "Die Sitzplätze"], quote: "the gate has changed from twelve to twenty" },
      { question: "Was gibt es am Informationsschalter?", options: ["Etwas zu essen und zu trinken", "Neue Tickets", "Geld zurück"], quote: "You can pick up a free drink and a sandwich at the information desk." },
    ],
  },
  {
    id: "museum-guide",
    level: "B1",
    icon: "🖼️",
    title: both("A museum tour", "Eine Führung im Museum"),
    lines: [
      { en: "Welcome to the city museum, my name is Oscar.", de: "Willkommen im Stadtmuseum, mein Name ist Oscar." },
      { en: "The tour takes about an hour and ends in the garden.", de: "Die Führung dauert etwa eine Stunde und endet im Garten." },
      { en: "You may take pictures, but please turn off the flash.", de: "Sie dürfen fotografieren, aber schalten Sie bitte den Blitz aus." },
      { en: "The building used to be a factory where shoes were made.", de: "Das Gebäude war früher eine Fabrik, in der Schuhe hergestellt wurden." },
      { en: "After the factory closed, it was empty for almost thirty years.", de: "Nachdem die Fabrik geschlossen hatte, stand es fast dreißig Jahre leer." },
      { en: "If you have any questions, don't wait until the end.", de: "Wenn Sie Fragen haben, warten Sie nicht bis zum Schluss." },
    ],
    questions: [
      { question: "Was ist beim Fotografieren verboten?", options: ["Der Blitz", "Personen zu fotografieren", "Handys"], quote: "You may take pictures, but please turn off the flash." },
      { question: "Was war das Gebäude früher?", options: ["Eine Schuhfabrik", "Eine Schule", "Ein Gefängnis"], quote: "The building used to be a factory where shoes were made." },
      { question: "Wann soll man Fragen stellen?", options: ["Jederzeit", "Erst am Ende", "Per E-Mail"], quote: "If you have any questions, don't wait until the end." },
    ],
  },
  {
    id: "manager-update",
    level: "B2",
    icon: "📊",
    title: both("A message from your manager", "Eine Nachricht von deiner Chefin"),
    lines: [
      { en: "Good morning, everyone, I have some news about the office move.", de: "Guten Morgen zusammen, ich habe Neuigkeiten zum Umzug des Büros." },
      { en: "It was supposed to take place in April, but it has been put off until June.", de: "Er sollte im April stattfinden, ist aber auf Juni verschoben worden." },
      { en: "The new building isn't finished yet, since some of the material arrived late.", de: "Das neue Gebäude ist noch nicht fertig, weil ein Teil des Materials zu spät kam." },
      { en: "Until then, you can work from home up to three days a week.", de: "Bis dahin könnt ihr bis zu drei Tage pro Woche von zu Hause arbeiten." },
      { en: "However, I'd like the whole team to be here on Wednesdays.", de: "Mittwochs möchte ich jedoch das ganze Team hier haben." },
      { en: "If this causes problems for anyone, please talk to me by the end of the week.", de: "Falls das für jemanden schwierig ist, sprecht mich bitte bis Ende der Woche an." },
    ],
    questions: [
      { question: "Warum wird der Umzug verschoben?", options: ["Das Gebäude ist nicht fertig", "Es ist zu teuer", "Das Team ist dagegen"], quote: "The new building isn't finished yet" },
      { question: "Wie oft darf man zu Hause arbeiten?", options: ["Bis zu drei Tage pro Woche", "Nur mittwochs", "So oft man will"], quote: "you can work from home up to three days a week" },
      { question: "Was gilt für den Mittwoch?", options: ["Alle sollen im Büro sein", "Alle haben frei", "Es gibt keine Besprechungen"], quote: "I'd like the whole team to be here on Wednesdays" },
    ],
  },
  {
    id: "sleep-podcast",
    level: "B2",
    icon: "🎧",
    title: both("A podcast about sleep", "Ein Podcast über Schlaf"),
    lines: [
      { en: "Today we're going to talk about something we all need, but rarely get enough of.", de: "Heute sprechen wir über etwas, das wir alle brauchen, aber selten genug bekommen." },
      { en: "Most adults need between seven and nine hours of sleep.", de: "Die meisten Erwachsenen brauchen zwischen sieben und neun Stunden Schlaf." },
      { en: "Many of us believe that we can catch up on sleep at the weekend.", de: "Viele von uns glauben, dass man am Wochenende Schlaf nachholen kann." },
      { en: "Unfortunately, sleeping until noon often makes things worse, because it confuses your body.", de: "Leider macht es das oft schlimmer, bis mittags zu schlafen, weil es den Körper durcheinanderbringt." },
      { en: "What really helps is getting up at the same time every day.", de: "Was wirklich hilft, ist, jeden Tag zur gleichen Zeit aufzustehen." },
      { en: "And if you can't fall asleep, don't stay in bed and worry.", de: "Und wenn du nicht einschlafen kannst, bleib nicht grübelnd im Bett liegen." },
      { en: "Get up, read something boring, and go back when you feel tired.", de: "Steh auf, lies etwas Langweiliges und geh zurück, wenn du müde wirst." },
    ],
    questions: [
      { question: "Was ist das Problem, wenn man am Wochenende lange schläft?", options: ["Es bringt den Körper durcheinander", "Man bekommt Kopfschmerzen", "Man verliert Zeit"], quote: "because it confuses your body" },
      { question: "Was hilft wirklich?", options: ["Immer zur gleichen Zeit aufzustehen", "Früher zu essen", "Mehr Sport zu treiben"], quote: "What really helps is getting up at the same time every day." },
      { question: "Was soll man tun, wenn man nicht einschlafen kann?", options: ["Aufstehen und lesen", "Liegen bleiben", "Tee trinken"], quote: "Get up, read something boring, and go back when you feel tired." },
    ],
  },
  {
    id: "town-news",
    level: "B2",
    icon: "📻",
    title: both("Local news on the radio", "Lokalnachrichten im Radio"),
    lines: [
      { en: "The city council has decided to close Main Street to cars.", de: "Der Stadtrat hat beschlossen, die Main Street für Autos zu sperren." },
      { en: "From May on, only buses, bikes and pedestrians will be allowed.", de: "Ab Mai sind nur noch Busse, Fahrräder und Fußgänger erlaubt." },
      { en: "Store owners are worried that they might lose customers.", de: "Ladenbesitzer sorgen sich, dass sie Kunden verlieren könnten." },
      { en: "The mayor disagrees and points out that other cities have had good experiences.", de: "Die Bürgermeisterin sieht das anders und weist auf gute Erfahrungen anderer Städte hin." },
      { en: "The plan will be tested for one year before a final decision is made.", de: "Der Plan wird ein Jahr lang getestet, bevor endgültig entschieden wird." },
      { en: "Residents can send their comments to the city by email.", de: "Einwohner können ihre Kommentare per E-Mail an die Stadt schicken." },
    ],
    questions: [
      { question: "Was ändert sich in der Main Street?", options: ["Autos dürfen dort nicht mehr fahren", "Sie bekommt neue Geschäfte", "Sie wird für Busse gesperrt"], quote: "The city council has decided to close Main Street to cars." },
      { question: "Wovor haben die Ladenbesitzer Angst?", options: ["Kunden zu verlieren", "Höheren Mieten", "Lärm durch die Busse"], quote: "they might lose customers" },
      { question: "Was passiert nach einem Jahr?", options: ["Es wird endgültig entschieden", "Die Straße wird umgebaut", "Es gibt eine Wahl"], quote: "The plan will be tested for one year before a final decision is made." },
    ],
  },
];
