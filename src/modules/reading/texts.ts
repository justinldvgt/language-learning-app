/**
 * The reading texts of the German course, from easy to harder (other courses: textsEnglish.ts, textsSwedish.ts).
 *
 * How to write one:
 * - `options[0]` is the CORRECT answer (the app shuffles them). Only one option may be right.
 * - `quote` proves the answer and must appear in the text word for word (a test checks it).
 * - The minutes are calculated from the length of the text.
 */
import type { LessonPair } from "../../core/course.ts";

export type ReadingQuestion = { question: string; options: [string, string, string]; quote: string };
export type ReadingText = {
  /** Never change it: progress is saved by id. */
  id: string;
  level: "A1" | "A1+" | "A2" | "A2+" | "B1" | "B1+" | "B2";
  title: string;
  paragraphs: string[];
  glossary: LessonPair[];
  questions: [ReadingQuestion, ReadingQuestion, ReadingQuestion];
};

/** Learners read slowly, and look words up. */
const WORDS_PER_MINUTE = 50;

export function minutesFor(text: ReadingText): number {
  const words = text.paragraphs.join(" ").split(/\s+/).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export const TEXTS: ReadingText[] = [
  {
    id: "lena",
    level: "A1",
    title: "Hallo, ich bin Lena!",
    paragraphs: [
      "Hallo! Ich heiße Lena und ich bin 28 Jahre alt. Ich komme aus Österreich, aber ich wohne jetzt in Berlin. Ich bin Lehrerin.",
      "Meine Wohnung ist klein, aber schön. Ich wohne nicht allein: Ich habe eine Katze. Sie heißt Mimi und schläft sehr viel.",
      "Am Morgen trinke ich Tee und lese die Zeitung. Dann fahre ich mit dem Fahrrad zur Schule. Am Abend koche ich oft mit Freunden.",
    ],
    glossary: [
      { de: "Österreich", en: "Austria" },
      { de: "allein", en: "alone" },
      { de: "die Zeitung", en: "newspaper" },
      { de: "das Fahrrad", en: "bicycle" },
      { de: "oft", en: "often" },
    ],
    questions: [
      {
        question: "Where does Lena come from?",
        options: ["Austria", "Berlin", "Switzerland"],
        quote: "Ich komme aus Österreich, aber ich wohne jetzt in Berlin.",
      },
      {
        question: "Who does Lena live with?",
        options: ["Her cat", "Her sister", "A friend"],
        quote: "Ich wohne nicht allein: Ich habe eine Katze.",
      },
      {
        question: "How does she get to work?",
        options: ["By bike", "By bus", "On foot"],
        quote: "Dann fahre ich mit dem Fahrrad zur Schule.",
      },
    ],
  },
  {
    id: "cafe",
    level: "A1",
    title: "Im Café",
    paragraphs: [
      "Es ist Samstagnachmittag. Paul und seine Schwester Anna sitzen in einem Café. Draußen regnet es, aber im Café ist es warm.",
      "Der Kellner kommt. Anna bestellt einen Kaffee und ein Stück Apfelkuchen. Paul möchte keinen Kuchen, denn er hat großen Hunger. Er nimmt eine Suppe mit Brot und ein Wasser.",
      "Nach einer Stunde möchte Anna zahlen. Alles zusammen kostet 16 Euro. Aber Anna findet ihr Geld nicht. Es liegt zu Hause auf dem Tisch! Paul lacht und bezahlt die Rechnung.",
    ],
    glossary: [
      { de: "draußen", en: "outside" },
      { de: "der Kellner", en: "waiter" },
      { de: "bestellen", en: "to order" },
      { de: "das Stück", en: "piece" },
      { de: "lachen", en: "to laugh" },
      { de: "bezahlen", en: "to pay" },
    ],
    questions: [
      {
        question: "What is the weather like?",
        options: ["It's raining", "It's sunny", "It's snowing"],
        quote: "Draußen regnet es",
      },
      {
        question: "Why doesn't Paul want cake?",
        options: ["He is very hungry and wants a meal", "He doesn't like apples", "It's too expensive"],
        quote: "Paul möchte keinen Kuchen, denn er hat großen Hunger.",
      },
      {
        question: "Where is Anna's money?",
        options: ["At home on the table", "In her bag", "At the office"],
        quote: "Es liegt zu Hause auf dem Tisch!",
      },
    ],
  },
  {
    id: "supermarkt",
    level: "A1",
    title: "Tim kauft ein",
    paragraphs: [
      "Es ist Samstag. Tim geht in den Supermarkt. Heute Abend kommen drei Freunde, und er möchte Spaghetti kochen.",
      "Tim hat eine Liste: Nudeln, Tomaten, Käse und Salat. Die Tomaten sind heute billig. Er kauft auch zwei Flaschen Saft und ein Eis.",
      "An der Kasse sagt die Frau: „Das macht 18 Euro.“ Oh nein! Tims Geld ist zu Hause. Aber er hat sein Handy, und er kann mit dem Handy bezahlen. Zum Glück!",
    ],
    glossary: [
      { de: "die Nudeln", en: "pasta" },
      { de: "billig", en: "cheap" },
      { de: "die Flasche", en: "bottle" },
      { de: "die Kasse", en: "checkout" },
      { de: "bezahlen", en: "to pay" },
      { de: "zum Glück", en: "luckily" },
    ],
    questions: [
      { question: "Why is Tim going shopping?", options: ["Friends are coming this evening", "It's his birthday", "His fridge is broken"], quote: "Heute Abend kommen drei Freunde" },
      { question: "What is cheap today?", options: ["The tomatoes", "The cheese", "The juice"], quote: "Die Tomaten sind heute billig." },
      { question: "How does Tim pay?", options: ["With his phone", "In cash", "He can't pay"], quote: "er kann mit dem Handy bezahlen" },
    ],
  },
  {
    id: "neue-wohnung",
    level: "A1+",
    title: "Die neue Wohnung",
    paragraphs: [
      "Familie Yilmaz hat eine neue Wohnung. Sie ist im dritten Stock und hat vier Zimmer. Einen Aufzug gibt es leider nicht. Heute zieht die Familie um, und alle müssen helfen.",
      "Herr Yilmaz trägt mit einem Freund das Sofa nach oben. Das ist schwer! Frau Yilmaz putzt die Küche. Die Kinder, Elif und Can, packen ihre Bücher aus. Can ist glücklich, denn er hat jetzt ein eigenes Zimmer.",
      "Um sechs Uhr klingelt es. Vor der Tür steht die Nachbarin, Frau Berger. Sie bringt Brot und Salz. „Das ist eine alte Tradition“, sagt sie. „Herzlich willkommen im Haus!“ Dann essen alle zusammen Pizza.",
    ],
    glossary: [
      { de: "der Stock", en: "floor, storey" },
      { de: "leider", en: "unfortunately" },
      { de: "umziehen", en: "to move (house)" },
      { de: "tragen", en: "to carry" },
      { de: "auspacken", en: "to unpack" },
      { de: "eigen", en: "own" },
    ],
    questions: [
      {
        question: "What does the building not have?",
        options: ["A lift", "A kitchen", "A third floor"],
        quote: "Einen Aufzug gibt es leider nicht.",
      },
      {
        question: "Why is Can happy?",
        options: ["He has his own room", "He gets a new sofa", "He doesn't have to help"],
        quote: "Can ist glücklich, denn er hat jetzt ein eigenes Zimmer.",
      },
      {
        question: "What does the neighbour bring?",
        options: ["Bread and salt", "Pizza", "Books for the children"],
        quote: "Sie bringt Brot und Salz.",
      },
    ],
  },
  {
    id: "sonntag",
    level: "A1+",
    title: "Sonntag in Deutschland",
    paragraphs: [
      "In Deutschland ist der Sonntag ein besonderer Tag. Fast alle Geschäfte und Supermärkte sind geschlossen. Für das Essen am Sonntag muss man also schon am Samstag einkaufen.",
      "Nur wenige Geschäfte sind offen. Viele Bäckereien öffnen am Morgen für ein paar Stunden, und an großen Bahnhöfen gibt es oft einen Supermarkt. Auch Restaurants und Cafés sind geöffnet.",
      "Am Sonntag soll es ruhig sein. Man darf zum Beispiel nicht den Rasen mähen. Viele Leute schlafen lange, gehen spazieren oder besuchen ihre Familie. Am Nachmittag gibt es oft Kaffee und Kuchen. Und am Abend sehen viele einen Krimi im Fernsehen.",
    ],
    glossary: [
      { de: "besonderer", en: "special" },
      { de: "das Geschäft", en: "shop" },
      { de: "geschlossen", en: "closed" },
      { de: "die Bäckerei", en: "bakery" },
      { de: "den Rasen mähen", en: "to mow the lawn" },
      { de: "der Krimi", en: "crime film or story" },
    ],
    questions: [
      {
        question: "When do you have to shop for Sunday?",
        options: ["On Saturday", "On Sunday morning", "On Monday"],
        quote: "Für das Essen am Sonntag muss man also schon am Samstag einkaufen.",
      },
      {
        question: "Where can you often find an open supermarket on Sundays?",
        options: ["At big train stations", "Next to bakeries", "In small villages"],
        quote: "an großen Bahnhöfen gibt es oft einen Supermarkt",
      },
      {
        question: "What are you not allowed to do?",
        options: ["Mow the lawn", "Visit your family", "Go to a café"],
        quote: "Man darf zum Beispiel nicht den Rasen mähen.",
      },
    ],
  },
  {
    id: "paket",
    level: "A1+",
    title: "Das Paket",
    paragraphs: [
      "Frau Sommer wartet auf ein Paket. Darin ist ein Geschenk für ihren Sohn, denn er hat morgen Geburtstag. Aber am Nachmittag findet sie nur eine Karte im Briefkasten: „Ihr Paket ist bei Ihrem Nachbarn Herrn Wolf.“",
      "Frau Sommer kennt Herrn Wolf nicht. Er wohnt erst seit einem Monat im Haus. Sie klingelt an seiner Tür, und ein alter Mann mit einem kleinen Hund öffnet. „Kommen Sie doch herein!“, sagt er.",
      "Herr Wolf macht Kaffee, und sie sprechen lange. Er ist oft allein, weil seine Kinder in Spanien leben. Am Ende sagt Frau Sommer: „Wir feiern morgen Geburtstag. Möchten Sie auch kommen?“ Herr Wolf lächelt. „Sehr gern!“ Fast vergisst sie das Paket.",
    ],
    glossary: [
      { de: "das Geschenk", en: "present" },
      { de: "der Briefkasten", en: "letterbox" },
      { de: "der Nachbar", en: "neighbour" },
      { de: "klingeln", en: "to ring the bell" },
      { de: "herein", en: "in, inside" },
      { de: "feiern", en: "to celebrate" },
      { de: "vergessen (er vergisst)", en: "to forget" },
    ],
    questions: [
      { question: "Where is the parcel?", options: ["At a neighbour's", "At the post office", "In the letterbox"], quote: "Ihr Paket ist bei Ihrem Nachbarn Herrn Wolf." },
      { question: "Why is Mr Wolf often alone?", options: ["His children live in another country", "He doesn't like people", "He works at night"], quote: "Er ist oft allein, weil seine Kinder in Spanien leben." },
      { question: "What does Mrs Sommer ask him?", options: ["To come to the birthday party", "To look after her son", "To help her with the parcel"], quote: "Wir feiern morgen Geburtstag. Möchten Sie auch kommen?" },
    ],
  },
  {
    id: "abendbrot",
    level: "A2",
    title: "Abendbrot – kalt, aber gemütlich",
    paragraphs: [
      "In vielen Ländern isst man am Abend warm. In Deutschland ist das oft anders. Viele Familien essen mittags warm und abends kalt. Dieses kalte Essen heißt „Abendbrot“.",
      "Auf dem Tisch stehen dann verschiedene Brotsorten, Butter, Käse und Wurst. Dazu gibt es Gurken, Tomaten oder einen kleinen Salat. Jeder macht sich sein Brot selbst. Man muss nicht kochen, und deshalb geht es schnell.",
      "Heute arbeiten viele Eltern den ganzen Tag. Darum kochen einige Familien lieber am Abend. Trotzdem mögen viele das Abendbrot, weil sie dabei zusammensitzen und über den Tag sprechen können. Für manche Kinder ist es sogar der schönste Moment des Tages.",
    ],
    glossary: [
      { de: "gemütlich", en: "cosy" },
      { de: "verschiedene", en: "different, various" },
      { de: "die Gurke", en: "cucumber" },
      { de: "deshalb, darum", en: "that's why" },
      { de: "trotzdem", en: "still, even so" },
      { de: "sogar", en: "even" },
    ],
    questions: [
      {
        question: "What is “Abendbrot”?",
        options: ["A cold evening meal", "A warm lunch", "A special kind of bread"],
        quote: "Viele Familien essen mittags warm und abends kalt.",
      },
      {
        question: "Why is it quick?",
        options: ["Nobody has to cook", "The children do the cooking", "People eat it standing up"],
        quote: "Man muss nicht kochen, und deshalb geht es schnell.",
      },
      {
        question: "Why do many people still like it?",
        options: ["They can sit together and talk", "It is very cheap", "It is healthier than warm food"],
        quote: "weil sie dabei zusammensitzen und über den Tag sprechen können",
      },
    ],
  },
  {
    id: "zug",
    level: "A2",
    title: "Der Zug hat Verspätung",
    paragraphs: [
      "Am Freitag wollte Jonas seine Freundin in Hamburg besuchen. Sein Zug sollte um 15 Uhr in Frankfurt abfahren. Jonas war schon um halb drei am Bahnhof, weil er nicht zu spät kommen wollte.",
      "Dann hörte er die Durchsage: Der Zug hatte 50 Minuten Verspätung. Jonas war sauer. Er kaufte sich ein Brötchen und setzte sich auf eine Bank. Neben ihm saß eine ältere Frau mit einem großen Koffer. Sie wartete auf den gleichen Zug.",
      "Die beiden sprachen über Reisen, Musik und das Leben in Hamburg. Die Frau erzählte, dass sie früher Pilotin war. Jonas fand ihre Geschichten so spannend, dass er die Zeit vergaß. Als der Zug endlich kam, setzten sie sich zusammen in einen Wagen. „Die Verspätung war mein Glück“, dachte Jonas.",
    ],
    glossary: [
      { de: "die Verspätung", en: "delay" },
      { de: "die Durchsage", en: "announcement" },
      { de: "sauer", en: "annoyed (also: sour)" },
      { de: "die Bank", en: "bench (also: bank)" },
      { de: "spannend", en: "exciting" },
      { de: "vergessen (vergaß)", en: "to forget (forgot)" },
      { de: "das Glück", en: "luck, happiness" },
    ],
    questions: [
      {
        question: "When did Jonas arrive at the station?",
        options: ["At 2:30", "At 3:00", "At 3:30"],
        quote: "Jonas war schon um halb drei am Bahnhof",
      },
      {
        question: "What was the woman's job in the past?",
        options: ["She was a pilot", "She was a musician", "She was a train driver"],
        quote: "Die Frau erzählte, dass sie früher Pilotin war.",
      },
      {
        question: "How did Jonas feel about the delay in the end?",
        options: ["He was glad about it", "He was still angry", "He wanted his money back"],
        quote: "„Die Verspätung war mein Glück“, dachte Jonas.",
      },
    ],
  },
  {
    id: "pfand",
    level: "A2",
    title: "Pfand – Geld für leere Flaschen",
    paragraphs: [
      "Auf vielen Flaschen in Deutschland gibt es „Pfand“. Das heißt: Beim Kauf bezahlt man etwas mehr. Für die meisten Plastikflaschen und Dosen sind es 25 Cent.",
      "Das Geld ist aber nicht weg. Wenn die Flasche leer ist, bringt man sie zurück in den Supermarkt. Dort steht ein Automat. Man legt die Flaschen hinein, und am Ende bekommt man einen Bon. Mit diesem Bon bezahlt man an der Kasse weniger, oder man bekommt das Geld zurück.",
      "Das System ist gut für die Umwelt, weil weniger Flaschen im Müll landen. Manche Leute sammeln leere Flaschen, die andere nicht mehr wollen, und verdienen so ein bisschen Geld. Deshalb stellen viele ihre Flaschen neben den Mülleimer und werfen sie nicht hinein. So muss niemand im Müll suchen.",
    ],
    glossary: [
      { de: "das Pfand", en: "deposit" },
      { de: "die Dose", en: "can" },
      { de: "der Automat", en: "machine" },
      { de: "der Bon", en: "receipt, voucher" },
      { de: "die Umwelt", en: "environment" },
      { de: "der Mülleimer", en: "rubbish bin" },
      { de: "sammeln", en: "to collect" },
    ],
    questions: [
      {
        question: "What do you get from the machine?",
        options: ["A voucher", "A new bottle", "Coins"],
        quote: "am Ende bekommt man einen Bon",
      },
      {
        question: "Why is the system good for the environment?",
        options: ["Fewer bottles end up in the rubbish", "People drink less water", "Bottles become cheaper"],
        quote: "weil weniger Flaschen im Müll landen",
      },
      {
        question: "Why do many people put bottles next to the bin?",
        options: ["So that collectors don't have to search the rubbish", "Because the bin is always full", "Because bottles in the bin are not allowed"],
        quote: "So muss niemand im Müll suchen.",
      },
    ],
  },
  {
    id: "schrebergarten",
    level: "A2",
    title: "Ein Garten in der Stadt",
    paragraphs: [
      "Viele Menschen in deutschen Städten wohnen in einer Wohnung ohne Garten. Aber einige haben trotzdem einen: Sie mieten einen „Schrebergarten“. Das ist ein kleiner Garten in einer Anlage mit vielen anderen Gärten. Oft liegt sie am Rand der Stadt oder neben den Bahngleisen.",
      "In den meisten Gärten steht ein kleines Haus. Dort kann man Kaffee kochen und Werkzeug lagern, aber man darf nicht dauerhaft darin wohnen. Die Leute pflanzen Kartoffeln, Erdbeeren und Blumen. Am Wochenende grillen sie mit Freunden.",
      "Natürlich gibt es auch Regeln. In vielen Anlagen darf die Hecke nicht zu hoch sein, und mittags muss es ruhig sein. Früher fanden viele junge Leute das langweilig. Heute möchten aber so viele Familien einen Garten, dass man in großen Städten oft jahrelang warten muss.",
    ],
    glossary: [
      { de: "mieten", en: "to rent" },
      { de: "die Anlage", en: "site, grounds" },
      { de: "der Rand", en: "edge" },
      { de: "das Werkzeug", en: "tools" },
      { de: "dauerhaft", en: "permanently" },
      { de: "pflanzen", en: "to plant" },
      { de: "die Hecke", en: "hedge" },
      { de: "jahrelang", en: "for years" },
    ],
    questions: [
      { question: "What is a “Schrebergarten”?", options: ["A small garden that you rent", "A public park with a playground", "A garden behind your own house"], quote: "Sie mieten einen „Schrebergarten“." },
      { question: "What is not allowed?", options: ["Living there permanently", "Having a barbecue", "Planting potatoes"], quote: "man darf nicht dauerhaft darin wohnen" },
      { question: "What is the problem in big cities?", options: ["You often wait years for a garden", "The gardens are too noisy", "Nobody wants the gardens any more"], quote: "dass man in großen Städten oft jahrelang warten muss" },
    ],
  },
  {
    id: "kanada",
    level: "A2+",
    title: "Ein Jahr in Kanada",
    paragraphs: [
      "Nach der Schule wollte Miriam nicht sofort studieren. Sie wollte zuerst die Welt sehen und ihr Englisch verbessern. Deshalb ist sie für ein Jahr nach Kanada gegangen und hat dort auf einem Bauernhof in der Nähe von Calgary gearbeitet.",
      "Der Anfang war nicht leicht. Miriam musste jeden Morgen um fünf Uhr aufstehen, und im Januar waren es manchmal minus 30 Grad. Außerdem hatte sie Heimweh. Sie vermisste ihre Familie und das deutsche Brot.",
      "Nach ein paar Monaten wurde alles besser. Ihre Gastfamilie nahm sie zum Eishockey mit, und sie fand schnell Freunde. Besonders gut gefiel ihr, dass die Menschen so hilfsbereit waren. Einmal blieb ihr Auto im Schnee stecken. Schon nach zwei Minuten hielten drei Fremde an, um ihr zu helfen.",
      "Jetzt ist Miriam wieder in Deutschland und studiert Landwirtschaft. Ihr Englisch ist viel besser geworden, aber das ist für sie nicht das Wichtigste. „Ich habe gelernt, dass ich mehr schaffen kann, als ich dachte“, sagt sie.",
    ],
    glossary: [
      { de: "verbessern", en: "to improve" },
      { de: "der Bauernhof", en: "farm" },
      { de: "das Heimweh", en: "homesickness" },
      { de: "vermissen", en: "to miss" },
      { de: "hilfsbereit", en: "helpful" },
      { de: "stecken bleiben", en: "to get stuck" },
      { de: "der Fremde", en: "stranger" },
      { de: "die Landwirtschaft", en: "agriculture" },
      { de: "schaffen", en: "to manage, to achieve" },
    ],
    questions: [
      {
        question: "What did Miriam do in Canada?",
        options: ["She worked on a farm", "She studied at a university", "She played ice hockey in a team"],
        quote: "hat dort auf einem Bauernhof in der Nähe von Calgary gearbeitet",
      },
      {
        question: "What happened when her car got stuck in the snow?",
        options: ["Strangers stopped and helped her", "She waited for hours", "Her host family came to get her"],
        quote: "Schon nach zwei Minuten hielten drei Fremde an, um ihr zu helfen.",
      },
      {
        question: "What is the most important thing she took from the year?",
        options: ["She can do more than she thought", "Her English is now perfect", "She wants to move to Canada"],
        quote: "Ich habe gelernt, dass ich mehr schaffen kann, als ich dachte",
      },
    ],
  },
  {
    id: "erster-arbeitstag",
    level: "A2+",
    title: "Der erste Arbeitstag",
    paragraphs: [
      "David kommt aus Irland und hat vor Kurzem eine Stelle bei einer Firma in Stuttgart gefunden. In der Nacht vor seinem ersten Arbeitstag konnte er kaum schlafen. Er hatte Angst, dass sein Deutsch nicht gut genug ist.",
      "Um fünf vor neun kam er im Büro an und war stolz, dass er so pünktlich war. Doch alle Kollegen saßen schon seit acht Uhr an ihren Schreibtischen. Niemand war böse. Seine Chefin, Frau Keller, gab ihm die Hand und zeigte ihm sein Büro.",
      "Mittags riefen plötzlich alle „Mahlzeit!“. David verstand das nicht. Er dachte, dass jemand Geburtstag hatte, und antwortete: „Herzlichen Glückwunsch!“ Zuerst war es still, dann lachten alle. Eine Kollegin erklärte ihm, dass man sich in vielen Firmen so in der Mittagspause grüßt.",
      "Am Nachmittag wollte David seine Kollegen mit dem Vornamen ansprechen, wie er es aus Irland kannte. Einige sagten sofort „du“, andere blieben lieber beim „Sie“. „Warten Sie einfach ab, was die anderen sagen“, riet ihm Frau Keller. Als David abends nach Hause fuhr, war er müde, aber zufrieden. Sein Deutsch war nicht perfekt, doch über seinen Fehler sprach die ganze Firma noch lange – und zwar sehr freundlich.",
    ],
    glossary: [
      { de: "die Stelle", en: "job, position" },
      { de: "kaum", en: "hardly" },
      { de: "pünktlich", en: "on time" },
      { de: "böse", en: "angry" },
      { de: "Herzlichen Glückwunsch!", en: "Congratulations!" },
      { de: "sich grüßen", en: "to greet each other" },
      { de: "ansprechen", en: "to address" },
      { de: "raten (er riet)", en: "to advise" },
      { de: "zufrieden", en: "satisfied" },
    ],
    questions: [
      { question: "What did David notice when he arrived?", options: ["The others had already been there for a while", "The office was still closed", "His boss was angry with him"], quote: "Doch alle Kollegen saßen schon seit acht Uhr an ihren Schreibtischen." },
      { question: "What does “Mahlzeit!” mean in many companies?", options: ["It's a greeting at lunchtime", "Somebody has a birthday", "The working day is over"], quote: "dass man sich in vielen Firmen so in der Mittagspause grüßt" },
      { question: "What is Frau Keller's advice about “du” and “Sie”?", options: ["Wait and see what the others say", "Always say “du”", "Use first names from the start"], quote: "Warten Sie einfach ab, was die anderen sagen" },
    ],
  },
];
