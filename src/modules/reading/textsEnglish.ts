/**
 * The reading texts of the English course, from easy to harder (American English).
 * Same rules as in texts.ts. The questions are in German, the language the learner already speaks.
 */
import type { ReadingText } from "./texts.ts";

export const ENGLISH_TEXTS: ReadingText[] = [
  {
    id: "jake",
    level: "A1",
    title: "Hi, I'm Jake!",
    paragraphs: [
      "Hi! My name is Jake and I'm 31 years old. I'm from Texas, but now I live in Chicago. I'm a nurse and I work in a big hospital.",
      "My apartment is small, but I like it. I live with my brother Sam. We have a dog. His name is Biscuit and he is always hungry.",
      "I get up at five thirty and drink a cup of coffee. Then I take the train to work. In the evening, Sam cooks and I wash the dishes. On weekends we play basketball in the park.",
    ],
    glossary: [
      { en: "nurse", de: "Krankenpfleger, Krankenschwester" },
      { en: "hospital", de: "Krankenhaus" },
      { en: "always", de: "immer" },
      { en: "to get up", de: "aufstehen" },
      { en: "to wash the dishes", de: "abwaschen" },
    ],
    questions: [
      { question: "Wo wohnt Jake jetzt?", options: ["In Chicago", "In Texas", "In New York"], quote: "I'm from Texas, but now I live in Chicago." },
      { question: "Mit wem wohnt er zusammen?", options: ["Mit seinem Bruder", "Mit einem Kollegen", "Mit seinen Eltern"], quote: "I live with my brother Sam." },
      { question: "Was macht Jake am Abend?", options: ["Er wäscht ab", "Er kocht", "Er spielt Basketball"], quote: "In the evening, Sam cooks and I wash the dishes." },
    ],
  },
  {
    id: "diner",
    level: "A1",
    title: "At the Diner",
    paragraphs: [
      "It is Sunday morning. Emma and her father are in a small diner. It is cold outside, but the diner is warm and smells of coffee.",
      "The waitress comes to the table. “Good morning! What can I get you?” Emma wants pancakes with strawberries. Her father orders eggs, toast and a black coffee. He doesn't like sweet food in the morning.",
      "The pancakes are very big, and Emma can't finish them. “No problem,” says the waitress. She puts the food in a box. Emma is happy: now she has a snack for the afternoon.",
    ],
    glossary: [
      { en: "outside", de: "draußen" },
      { en: "to smell of", de: "riechen nach" },
      { en: "waitress", de: "Kellnerin" },
      { en: "strawberry", de: "Erdbeere" },
      { en: "to order", de: "bestellen" },
      { en: "to finish", de: "aufessen, beenden" },
    ],
    questions: [
      { question: "Wann sind Emma und ihr Vater im Diner?", options: ["Am Sonntagmorgen", "Am Samstagabend", "Am Montagmittag"], quote: "It is Sunday morning." },
      { question: "Warum bestellt der Vater keine Pancakes?", options: ["Er mag morgens nichts Süßes", "Er hat keinen Hunger", "Sie sind ihm zu teuer"], quote: "He doesn't like sweet food in the morning." },
      { question: "Was passiert mit dem Rest von Emmas Essen?", options: ["Sie nimmt ihn in einer Box mit", "Ihr Vater isst ihn auf", "Er bleibt auf dem Tisch stehen"], quote: "She puts the food in a box." },
    ],
  },
  {
    id: "new-neighbor",
    level: "A1+",
    title: "The New Neighbor",
    paragraphs: [
      "Mrs. Lopez lives in a quiet street in Denver. Today there is a big truck in front of the house next door. A young man is carrying boxes. He looks tired.",
      "Mrs. Lopez goes over and says hello. “I'm Ben,” says the man. “I'm from Boston, and I don't know anyone here.” He can't make coffee, because his coffee machine is still in a box. But which one? There are forty boxes!",
      "Mrs. Lopez laughs. She goes home and comes back with hot coffee and a chocolate cake. They sit down on two boxes and talk for an hour. “Now you know someone,” she says.",
    ],
    glossary: [
      { en: "neighbor", de: "Nachbar, Nachbarin" },
      { en: "truck", de: "Lastwagen" },
      { en: "next door", de: "nebenan" },
      { en: "to carry", de: "tragen" },
      { en: "anyone / someone", de: "irgendjemand / jemand" },
      { en: "still", de: "noch" },
    ],
    questions: [
      { question: "Was macht Ben heute?", options: ["Er zieht ein", "Er verkauft Kaffee", "Er besucht seine Mutter"], quote: "A young man is carrying boxes." },
      { question: "Warum kann er keinen Kaffee machen?", options: ["Die Maschine ist noch eingepackt", "Die Maschine ist kaputt", "Er hat kein Wasser"], quote: "his coffee machine is still in a box" },
      { question: "Was bringt Mrs. Lopez mit?", options: ["Kaffee und Kuchen", "Brot und Salz", "Eine Kaffeemaschine"], quote: "She goes home and comes back with hot coffee and a chocolate cake." },
    ],
  },
  {
    id: "small-talk",
    level: "A1+",
    title: "How Are You?",
    paragraphs: [
      "In the U.S. and Canada, people often ask “How are you?” when they say hello. You hear it in stores, at work and in elevators. It is friendly, but it is usually not a real question.",
      "Most people just say: “Good, thanks. And you?” A long answer about your headache can surprise them. With good friends it is different, of course. They really want to know.",
      "After “How are you?” people like to make small talk. They talk about the weather, sports or plans for the weekend. Many people don't talk about money or politics with strangers. Small talk is easy to learn: smile, ask a question and listen.",
    ],
    glossary: [
      { en: "store", de: "Geschäft" },
      { en: "elevator", de: "Aufzug" },
      { en: "usually", de: "normalerweise" },
      { en: "to surprise", de: "überraschen" },
      { en: "stranger", de: "Fremder, Fremde" },
      { en: "to smile", de: "lächeln" },
    ],
    questions: [
      { question: "Was bedeutet „How are you?“ meistens?", options: ["Es ist eine freundliche Begrüßung", "Man möchte alles genau wissen", "Man fragt nach dem Weg"], quote: "It is friendly, but it is usually not a real question." },
      { question: "Wem kann man ehrlich und lang antworten?", options: ["Guten Freunden", "Dem Verkäufer im Geschäft", "Leuten im Aufzug"], quote: "With good friends it is different, of course. They really want to know." },
      { question: "Welches Thema passt gut zum Small Talk?", options: ["Das Wetter", "Geld", "Politik"], quote: "They talk about the weather, sports or plans for the weekend." },
    ],
  },
  {
    id: "yard-sale",
    level: "A2",
    title: "The Yard Sale",
    paragraphs: [
      "On Saturday morning, the Miller family had a yard sale. They put old toys, books, lamps and clothes on tables in front of their house. Yard sales are popular in America: you can sell things that you don't need anymore.",
      "The first visitors came at seven o'clock. A woman bought three books for one dollar. A little boy found a red toy car. He only had fifty cents, but Mr. Miller smiled and gave him the car.",
      "Then an old man looked at a brown lamp. “How much is it?” he asked. “Five dollars,” said Mrs. Miller. The man was very excited. “My grandmother had the same lamp when I was a child!”",
      "In the evening, the family counted the money. They had 84 dollars, and the garage was finally empty. They used the money to go out for dinner.",
    ],
    glossary: [
      { en: "yard sale", de: "privater Flohmarkt vor dem Haus" },
      { en: "toy", de: "Spielzeug" },
      { en: "not … anymore", de: "nicht mehr" },
      { en: "popular", de: "beliebt" },
      { en: "excited", de: "aufgeregt, begeistert" },
      { en: "to count", de: "zählen" },
      { en: "empty", de: "leer" },
    ],
    questions: [
      { question: "Was verkauft man bei einem „yard sale“?", options: ["Dinge, die man nicht mehr braucht", "Obst und Gemüse aus dem Garten", "Neue Möbel aus dem Geschäft"], quote: "you can sell things that you don't need anymore" },
      { question: "Warum freute sich der alte Mann über die Lampe?", options: ["Seine Großmutter hatte die gleiche", "Sie war sehr billig", "Er sammelt Lampen"], quote: "My grandmother had the same lamp when I was a child!" },
      { question: "Was machte die Familie mit dem Geld?", options: ["Sie ging essen", "Sie kaufte eine neue Garage", "Sie sparte es für den Urlaub"], quote: "They used the money to go out for dinner." },
    ],
  },
  {
    id: "tipping",
    level: "A2",
    title: "Tipping in America",
    paragraphs: [
      "When you eat at a restaurant in the U.S., the price on the menu is not the final price. First, the tax is added in most states. Then you should also leave a tip for the waiter or waitress.",
      "In Germany, people often give five or ten percent. In America, 15 to 20 percent is normal. Many waiters don't earn much per hour, so they need the tips to pay their rent.",
      "If you pay by card, you usually get a check with an empty line. There you write down the tip and the total, and then you sign. In a fast-food restaurant you don't have to tip.",
      "Tom from Hamburg didn't know this on his first trip to New York. He left one dollar for a meal that cost sixty. The waiter asked politely: “Was something wrong with the food?”",
    ],
    glossary: [
      { en: "tip", de: "Trinkgeld" },
      { en: "tax", de: "Steuer" },
      { en: "to add", de: "hinzufügen, dazurechnen" },
      { en: "to earn", de: "verdienen" },
      { en: "rent", de: "Miete" },
      { en: "check", de: "Rechnung (im Restaurant)" },
      { en: "to sign", de: "unterschreiben" },
    ],
    questions: [
      { question: "Wie viel Trinkgeld ist in den USA normal?", options: ["15 bis 20 Prozent", "5 bis 10 Prozent", "Genau ein Dollar"], quote: "In America, 15 to 20 percent is normal." },
      { question: "Warum ist das Trinkgeld so wichtig?", options: ["Viele Kellner verdienen wenig pro Stunde", "Die Restaurants zahlen damit die Steuer", "Das Essen kostet sonst mehr"], quote: "Many waiters don't earn much per hour, so they need the tips to pay their rent." },
      { question: "Warum fragte der Kellner, ob etwas nicht in Ordnung war?", options: ["Tom gab sehr wenig Trinkgeld", "Tom aß seinen Teller nicht leer", "Tom wollte nicht bezahlen"], quote: "He left one dollar for a meal that cost sixty." },
    ],
  },
  {
    id: "thanksgiving",
    level: "A2",
    title: "Thanksgiving",
    paragraphs: [
      "Thanksgiving is one of the most important holidays in the United States. It is always on the fourth Thursday in November. In Canada, people celebrate it earlier, in October.",
      "Millions of people travel home to be with their families. The airports are full, and there is a lot of traffic. For many families, the big meal is the best part of the day: turkey, potatoes, vegetables and pumpkin pie.",
      "Before dinner, some families go around the table, and everyone says what they are thankful for. After dinner, many people watch football or fall asleep on the couch.",
      "The next day is called “Black Friday”. Stores have big sales, and many people start buying their Christmas presents. Others stay home and eat turkey sandwiches, because there is always too much food.",
    ],
    glossary: [
      { en: "holiday", de: "Feiertag" },
      { en: "traffic", de: "Verkehr" },
      { en: "turkey", de: "Truthahn" },
      { en: "pumpkin pie", de: "Kürbiskuchen" },
      { en: "thankful", de: "dankbar" },
      { en: "to fall asleep", de: "einschlafen" },
      { en: "sale", de: "Ausverkauf, Rabattaktion" },
    ],
    questions: [
      { question: "Wann feiert man Thanksgiving in Kanada?", options: ["Im Oktober", "Im November", "Im Dezember"], quote: "In Canada, people celebrate it earlier, in October." },
      { question: "Was machen manche Familien vor dem Essen?", options: ["Jeder sagt, wofür er dankbar ist", "Sie kaufen Geschenke", "Sie sehen Football"], quote: "everyone says what they are thankful for" },
      { question: "Warum essen viele am nächsten Tag Truthahn-Sandwiches?", options: ["Es ist viel Essen übrig", "Die Geschäfte sind geschlossen", "Es ist eine alte Regel"], quote: "because there is always too much food" },
    ],
  },
  {
    id: "year-in-leipzig",
    level: "A2+",
    title: "A Year in Leipzig",
    paragraphs: [
      "When Maya finished college in Oregon, she didn't want to look for a job right away. She had learned some German at school, so she decided to work as an assistant teacher in Leipzig for a year.",
      "The first weeks were full of surprises. On her first Sunday she wanted to buy milk, but all the supermarkets were closed. People crossed the street only when the light was green, even at night when there were no cars. And nobody smiled at her on the streetcar. “I thought everyone was angry with me,” she says.",
      "Slowly, things changed. A colleague invited her to go hiking, and she joined a choir. She noticed that Germans often need more time to become friends. “But when they say you're a friend, they mean it,” says Maya. She also fell in love with German bread and long walks on Sundays.",
      "Now she is back in Oregon, where she teaches German at a high school. She still misses the bakeries. And if a traffic light is red, she waits, although her American friends laugh at her.",
    ],
    glossary: [
      { en: "college", de: "Uni, Hochschule" },
      { en: "right away", de: "sofort" },
      { en: "to decide", de: "entscheiden, beschließen" },
      { en: "to cross the street", de: "die Straße überqueren" },
      { en: "streetcar", de: "Straßenbahn" },
      { en: "to join a choir", de: "in einen Chor eintreten" },
      { en: "to notice", de: "bemerken" },
      { en: "to mean it", de: "es ernst meinen" },
      { en: "although", de: "obwohl" },
    ],
    questions: [
      { question: "Was machte Maya in Leipzig?", options: ["Sie half als Lehrerin an einer Schule", "Sie studierte Musik", "Sie arbeitete in einer Bäckerei"], quote: "she decided to work as an assistant teacher in Leipzig for a year" },
      { question: "Was dachte sie, weil in der Straßenbahn niemand lächelte?", options: ["Dass alle böse auf sie waren", "Dass alle müde waren", "Dass sie im falschen Zug saß"], quote: "I thought everyone was angry with me" },
      { question: "Was hat sie aus Deutschland mitgenommen?", options: ["Sie wartet bei Rot", "Sie kauft sonntags nicht ein", "Sie lächelt weniger"], quote: "And if a traffic light is red, she waits, although her American friends laugh at her." },
    ],
  },
];
