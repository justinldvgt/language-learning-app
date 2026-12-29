/**
 * The guidebook's content: bite-sized grammar and pronunciation notes for A1–A2 (other courses: chaptersEnglish.ts, chaptersSwedish.ts).
 * Each chapter: a few short rules, a table if useful, and examples that can be played aloud.
 */

import type { LessonPair } from "../../core/course.ts";

export type Example = LessonPair;

export type Chapter = {
  id: string;
  part: "grammar" | "pronunciation";
  icon: string;
  title: string;
  /** One line shown in the list. */
  summary: string;
  rules: string[];
  table?: { head: string[]; rows: string[][] };
  examples: Example[];
  /** A "watch out" tip. */
  tip?: string;
};

export const CHAPTERS: Chapter[] = [
  // ---------- Grammar ----------
  {
    id: "verb-second",
    part: "grammar",
    icon: "2️⃣",
    title: "The verb comes second",
    summary: "In a normal sentence, the verb is always the 2nd element.",
    rules: [
      "In statements the conjugated verb is in position 2. Position 1 can be the subject, a time, a place …",
      "If something else comes first, the subject moves behind the verb.",
      "Yes/no questions start with the verb. W-questions (wer, was, wo …) put the verb second.",
    ],
    examples: [
      { de: "Ich trinke heute Kaffee.", en: "I'm drinking coffee today." },
      { de: "Heute trinke ich Kaffee.", en: "Today I'm drinking coffee." },
      { de: "Trinkst du Kaffee?", en: "Do you drink coffee?" },
      { de: "Wo wohnst du?", en: "Where do you live?" },
    ],
    tip: "Not \"Heute ich trinke\" – after \"Heute\" the verb must come next.",
  },
  {
    id: "word-order",
    part: "grammar",
    icon: "🧩",
    title: "Time – manner – place",
    summary: "When? How? Where? – in that order.",
    rules: [
      "After the verb, information usually goes: time (wann?) → manner (wie?) → place (wo/wohin?).",
      "With two verbs (können, wollen, möchten …), the second verb goes to the very end, in the infinitive.",
    ],
    examples: [
      { de: "Ich fahre morgen mit dem Zug nach Berlin.", en: "I'm going to Berlin by train tomorrow." },
      { de: "Ich möchte einen Kaffee trinken.", en: "I would like to drink a coffee." },
      { de: "Kannst du heute kommen?", en: "Can you come today?" },
    ],
  },
  {
    id: "present-tense",
    part: "grammar",
    icon: "🔤",
    title: "Present tense endings",
    summary: "Take the stem (wohn-en) and add -e, -st, -t, -en, -t, -en.",
    rules: [
      "Remove -en from the infinitive to get the stem: wohnen → wohn-.",
      "Add the ending for the person. er/sie/es and ihr both end in -t.",
      "Stems ending in -t or -d add an e: du arbeitest, er findet.",
    ],
    table: {
      head: ["", "wohnen", "arbeiten"],
      rows: [
        ["ich", "wohne", "arbeite"],
        ["du", "wohnst", "arbeitest"],
        ["er/sie/es", "wohnt", "arbeitet"],
        ["wir", "wohnen", "arbeiten"],
        ["ihr", "wohnt", "arbeitet"],
        ["sie/Sie", "wohnen", "arbeiten"],
      ],
    },
    examples: [
      { de: "Wir wohnen in Hamburg.", en: "We live in Hamburg." },
      { de: "Arbeitest du heute?", en: "Are you working today?" },
    ],
  },
  {
    id: "sein-haben",
    part: "grammar",
    icon: "⭐",
    title: "sein and haben",
    summary: "The two most important irregular verbs: to be, to have.",
    rules: ["Learn these two by heart – they're everywhere, and you need them for the past tense later."],
    table: {
      head: ["", "sein (to be)", "haben (to have)"],
      rows: [
        ["ich", "bin", "habe"],
        ["du", "bist", "hast"],
        ["er/sie/es", "ist", "hat"],
        ["wir", "sind", "haben"],
        ["ihr", "seid", "habt"],
        ["sie/Sie", "sind", "haben"],
      ],
    },
    examples: [
      { de: "Ich bin müde.", en: "I am tired." },
      { de: "Hast du Hunger?", en: "Are you hungry? (lit. do you have hunger?)" },
      { de: "Wir sind aus Kanada.", en: "We are from Canada." },
    ],
  },
  {
    id: "vowel-change",
    part: "grammar",
    icon: "🔀",
    title: "Verbs that change their vowel",
    summary: "Some verbs change a → ä or e → i/ie, but only for du and er/sie/es.",
    rules: [
      "a → ä: fahren → du fährst, er fährt; schlafen → du schläfst.",
      "e → i: essen → du isst, er isst; sprechen → du sprichst; geben → du gibst.",
      "e → ie: sehen → du siehst; lesen → du liest.",
      "ich, wir, ihr and sie/Sie stay regular.",
    ],
    examples: [
      { de: "Er fährt nach Hause.", en: "He's driving home." },
      { de: "Was isst du gern?", en: "What do you like to eat?" },
      { de: "Sprichst du Deutsch?", en: "Do you speak German?" },
    ],
  },
  {
    id: "separable",
    part: "grammar",
    icon: "✂️",
    title: "Separable verbs",
    summary: "aufstehen → Ich stehe um 7 Uhr auf. The prefix jumps to the end.",
    rules: [
      "Many verbs have a prefix like an-, auf-, aus-, ein-, mit-, zu-.",
      "In a sentence, the verb part goes to position 2 and the prefix goes to the very end.",
      "With a second verb (möchten, können), it stays together at the end: Ich möchte aufstehen.",
    ],
    examples: [
      { de: "Ich stehe um sieben Uhr auf.", en: "I get up at seven." },
      { de: "Wann kommt der Zug an?", en: "When does the train arrive?" },
      { de: "Kaufst du heute ein?", en: "Are you going shopping today?" },
    ],
  },
  {
    id: "articles",
    part: "grammar",
    icon: "🎯",
    title: "der, die, das – and ein, eine",
    summary: "Every noun has a gender. Learn each noun with its article.",
    rules: [
      "der = masculine, die = feminine, das = neuter. In the plural it's always die.",
      "\"a/an\": ein (der and das words), eine (die words).",
      "Helpful patterns: -ung, -heit, -keit, -ion → die; -chen, -lein → das; days, months, seasons → der.",
      "Compound nouns take the article of the last part: die Tür + der Schlüssel = der Türschlüssel.",
    ],
    examples: [
      { de: "Der Tisch ist groß.", en: "The table is big." },
      { de: "Das ist eine gute Idee.", en: "That's a good idea." },
      { de: "Die Kinder spielen.", en: "The children are playing." },
    ],
  },
  {
    id: "accusative",
    part: "grammar",
    icon: "👉",
    title: "Accusative: der → den",
    summary: "The direct object changes der to den and ein to einen. Only masculine!",
    rules: [
      "The subject (who does it) is in the nominative: der, ein.",
      "The direct object (what you have, see, want …) is in the accusative.",
      "Only der-words change: der → den, ein → einen, kein → keinen. die and das stay the same.",
      "Verbs with an accusative object: haben, möchten, brauchen, kaufen, sehen, es gibt …",
    ],
    table: {
      head: ["", "der", "die", "das"],
      rows: [
        ["Nominative", "der / ein", "die / eine", "das / ein"],
        ["Accusative", "den / einen", "die / eine", "das / ein"],
      ],
    },
    examples: [
      { de: "Ich habe einen Bruder.", en: "I have a brother." },
      { de: "Ich möchte den Apfel.", en: "I'd like the apple." },
      { de: "Es gibt einen Park.", en: "There is a park." },
    ],
  },
  {
    id: "negation",
    part: "grammar",
    icon: "🚫",
    title: "nicht or kein?",
    summary: "kein replaces ein/no article; nicht negates everything else.",
    rules: [
      "kein = \"no / not a\" before nouns with ein or no article: Ich habe kein Auto.",
      "kein takes the endings of ein: kein, keine, keinen.",
      "nicht negates verbs, adjectives and nouns with der/die/das: Ich komme nicht. Das ist nicht gut.",
    ],
    examples: [
      { de: "Ich habe keine Zeit.", en: "I have no time." },
      { de: "Er hat keinen Hund.", en: "He doesn't have a dog." },
      { de: "Das Wetter ist nicht schön.", en: "The weather isn't nice." },
    ],
  },
  {
    id: "du-sie",
    part: "grammar",
    icon: "🤝",
    title: "du or Sie?",
    summary: "du for friends and family, Sie for strangers and at work.",
    rules: [
      "du (informal): friends, family, children, often young people and online.",
      "Sie (formal, always with a capital S): strangers, shops, offices, older people, at work until offered \"du\".",
      "Sie uses the same verb form as wir/sie (plural): Sie wohnen, Sie sind.",
    ],
    examples: [
      { de: "Wie heißt du?", en: "What's your name? (informal)" },
      { de: "Wie heißen Sie?", en: "What's your name? (formal)" },
      { de: "Können Sie mir helfen?", en: "Can you help me? (formal)" },
    ],
    tip: "Not sure? Use Sie. Germans will offer \"du\" if they prefer it.",
  },

  // ---------- Pronunciation ----------
  {
    id: "umlauts",
    part: "pronunciation",
    icon: "🔵",
    title: "ä, ö, ü",
    summary: "Three vowels English doesn't have – shape your lips.",
    rules: [
      "ä sounds like the e in \"bed\": Käse, Mädchen.",
      "ö: say \"e\" (as in \"bed\") with rounded lips: schön, Köln.",
      "ü: say \"ee\" with lips rounded like for \"oo\": müde, Tür.",
      "No umlaut keys? Write ae, oe, ue.",
    ],
    examples: [
      { de: "Der Käse ist schön.", en: "The cheese is nice." },
      { de: "Ich bin müde.", en: "I am tired." },
      { de: "schon – schön", en: "already – beautiful" },
    ],
  },
  {
    id: "ei-ie",
    part: "pronunciation",
    icon: "↔️",
    title: "ei or ie?",
    summary: "Say the second letter: ei = \"eye\", ie = \"ee\".",
    rules: [
      "ei sounds like English \"eye\": mein, drei, Wein.",
      "ie sounds like English \"ee\": vier, Bier, Liebe.",
      "Trick: pronounce the second letter in English. e-I → \"eye\", i-E → \"ee\".",
      "eu and äu sound like \"oy\" in \"boy\": neu, Häuser.",
    ],
    examples: [
      { de: "drei, vier", en: "three, four" },
      { de: "Wein und Bier", en: "wine and beer" },
      { de: "Das Haus ist neu.", en: "The house is new." },
    ],
  },
  {
    id: "ch",
    part: "pronunciation",
    icon: "💨",
    title: "The two ch sounds",
    summary: "Soft ch after e/i/ä/ö/ü, rough ch after a/o/u.",
    rules: [
      "After a, o, u, au: a rough sound at the back of the throat, like Scottish \"loch\": Buch, acht, Bauch.",
      "After e, i, ä, ö, ü, consonants: a soft hiss, like a whispered \"h\" in \"huge\": ich, Milch, Mädchen.",
      "-ig at the end sounds like -ich: zwanzig, richtig.",
    ],
    examples: [
      { de: "ich – ach", en: "I – oh" },
      { de: "Das Buch ist richtig.", en: "The book is right." },
      { de: "Ich trinke Milch.", en: "I drink milk." },
    ],
  },
  {
    id: "consonants",
    part: "pronunciation",
    icon: "🔠",
    title: "w, v, z, s, sch, sp, st",
    summary: "Letters that sound different from English.",
    rules: [
      "w sounds like English v: Wasser, Wein.",
      "v usually sounds like f: Vater, vier.",
      "z sounds like ts: Zeit, zehn.",
      "s before a vowel sounds like z: Sonne, Saft. ß and ss sound like a sharp s.",
      "sch = sh. At the start of a word, sp and st sound like shp and sht: Sport, Straße.",
    ],
    examples: [
      { de: "Wasser und Wein", en: "water and wine" },
      { de: "Mein Vater hat keine Zeit.", en: "My father has no time." },
      { de: "Die Straße ist schön.", en: "The street is beautiful." },
    ],
  },
  {
    id: "final-devoicing",
    part: "pronunciation",
    icon: "🔚",
    title: "Hard endings: b, d, g",
    summary: "At the end of a word, b → p, d → t, g → k.",
    rules: [
      "German \"hardens\" b, d and g at the end of a word or syllable.",
      "Hund sounds like \"Hunt\", gelb like \"gelp\", Tag like \"Tak\".",
      "In the plural they come back: Hunde, Tage.",
    ],
    examples: [
      { de: "der Hund – die Hunde", en: "the dog – the dogs" },
      { de: "Guten Tag!", en: "Hello! (Good day)" },
      { de: "Das Auto ist gelb.", en: "The car is yellow." },
    ],
  },
  {
    id: "r-stress",
    part: "pronunciation",
    icon: "🎵",
    title: "The German r and word stress",
    summary: "A soft r in the throat; stress usually on the first syllable.",
    rules: [
      "At the start of a syllable, r is a soft sound at the back of the throat (like a light gargle): rot, Brot.",
      "At the end, -er sounds almost like a short \"a\": Vater ≈ \"Fah-ta\", Lehrer.",
      "Most German words stress the first syllable: AR-beit, MOR-gen. Some don't: Fa-MI-lie.",
      "Words with be-, ge-, ver- stress the next syllable: be-ZAH-len, ver-STE-hen.",
    ],
    examples: [
      { de: "Das Brot ist rot.", en: "The bread is red." },
      { de: "Mein Vater ist Lehrer.", en: "My father is a teacher." },
      { de: "Ich möchte bezahlen.", en: "I'd like to pay." },
    ],
  },
];
