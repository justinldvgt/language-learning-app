/**
 * Very short grammar explanations, shown after answering (especially after a mistake).
 *
 *   getGrammarNotes(word)                         → notes for this word, e.g. a verb's forms
 *   getGrammarNotes(word, { mistake: "article" }) → also explains der/die/das
 *
 * Article hints are only shown when the rule matches the word's real article,
 * so learners never see a "rule" that is wrong for the word in front of them.
 * Notes are hand-written for the words in src/content; new words get a general note.
 */
import type { Word } from "./content/index.ts";

type HintRule = {
  article: "der" | "die" | "das";
  test: (word: Word) => boolean;
  text: string;
};

const endsWith = (word: Word, ...endings: string[]) =>
  endings.some((ending) => word.german.toLowerCase().endsWith(ending));

const DAYS_AND_SEASONS = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag", "frühling", "sommer", "herbst", "winter"];

// Order matters: the first matching rule wins.
const RULES: HintRule[] = [
  { article: "das", test: (w) => endsWith(w, "chen", "lein"), text: "Nouns ending in -chen or -lein are always das." },
  { article: "die", test: (w) => endsWith(w, "ung"), text: "Nouns ending in -ung are always die." },
  { article: "die", test: (w) => endsWith(w, "heit", "keit", "schaft"), text: "Nouns ending in -heit, -keit or -schaft are always die." },
  { article: "die", test: (w) => endsWith(w, "ion", "tät"), text: "Nouns ending in -ion or -tät are die." },
  { article: "die", test: (w) => endsWith(w, "in") && (w.plural?.endsWith("innen") ?? false), text: "Female forms ending in -in (plural -innen) are die." },
  { article: "der", test: (w) => DAYS_AND_SEASONS.includes(w.german.toLowerCase()), text: "Days of the week and seasons are der." },
  { article: "der", test: (w) => endsWith(w, "ling", "ismus"), text: "Nouns ending in -ling or -ismus are der." },
  { article: "das", test: (w) => endsWith(w, "um") && w.plural?.endsWith("en") === true, text: "Nouns from Latin ending in -um are usually das." },
  { article: "die", test: (w) => endsWith(w, "e"), text: "Most nouns ending in -e are die (but watch out: der Junge, der Name …)." },
];

/** A hint for this noun, or null if no simple rule explains its article. */
export function getArticleHint(word: Word): string | null {
  const rule = RULES.find((r) => r.test(word));
  return rule && rule.article === word.article ? rule.text : null;
}

// ---------- Notes per word type ----------

/** Verbs that follow the regular pattern: ich -e, du -st, er/sie -t. */
const REGULAR_VERBS = ["lieben", "trinken", "kochen", "zählen", "fliegen", "buchen", "schreiben", "suchen", "wohnen", "schenken", "schmücken", "singen"];

/** Verbs with a special pattern worth knowing. */
const VERB_NOTES: Record<string, string> = {
  heißen: "ich heiße, du heißt, er heißt. After ß the du-form only adds -t.",
  essen: "Vowel change e → i: ich esse, du isst, er isst.",
  sprechen: "Vowel change e → i: ich spreche, du sprichst, er spricht.",
  lesen: "Vowel change e → ie: ich lese, du liest, er liest.",
  schlafen: "Vowel change a → ä: ich schlafe, du schläfst, er schläft.",
  fahren: "Vowel change a → ä: ich fahre, du fährst, er fährt.",
  "kommen aus": "aus + country or city: Ich komme aus Kanada. Du kommst aus Berlin.",
  verstehen: "ver- never splits off: ich verstehe, du verstehst.",
  verdienen: "ver- never splits off: ich verdiene, du verdienst.",
  beginnen: "be- never splits off: ich beginne, du beginnst.",
  mieten: "The stem ends in -t, so add an e: du mietest, er mietet.",
  arbeiten: "The stem ends in -t, so add an e: du arbeitest, er arbeitet.",
  putzen: "ich putze, du putzt. After z the du-form only adds -t.",
  reisen: "ich reise, du reist. After s the du-form only adds -t.",
  feiern: "Verbs ending in -ern add only -n for wir: ich feiere, du feierst, wir feiern.",
  backen: "ich backe, du backst, er backt (older forms: du bäckst, er bäckt).",
  "sich vorstellen": "Separable and reflexive: ich stelle mich vor (vor goes to the end).",
  umziehen: "Separable: ich ziehe um. The prefix um goes to the end of the sentence.",
  ankommen: "Separable: Der Zug kommt um 8 Uhr an. The prefix an goes to the end.",
  abfahren: "Separable, and a → ä: ich fahre ab, du fährst ab.",
  umsteigen: "Separable: Ich steige in Köln um. The prefix um goes to the end.",
  anrufen: "Separable: Ich rufe dich an. The prefix an goes to the end.",
};

function verbNote(german: string): string {
  if (VERB_NOTES[german]) return VERB_NOTES[german];
  if (REGULAR_VERBS.includes(german) && german.endsWith("en")) {
    const stem = german.slice(0, -2);
    return `Regular verb: ich ${stem}e, du ${stem}st, er/sie ${stem}t.`;
  }
  return "This is the infinitive (dictionary form). Most German verbs end in -en.";
}

const NUMBER_NOTES: Record<string, string> = {
  eins: "Counting: eins. Before a noun: ein / eine (ein Apfel, eine Banane).",
  sechzehn: "16 drops the s: sechs → sechzehn.",
  siebzehn: "17 drops -en: sieben → siebzehn.",
  zwanzig: "Tens end in -zig: zwanzig, vierzig, fünfzig … (but 30 = dreißig).",
  dreißig: "30 is the exception: dreißig with ß, not -zig.",
  hundert: "You can say hundert or einhundert. 120 = hundertzwanzig, one word.",
  tausend: "You can say tausend or eintausend. Numbers are written as one word.",
};

function numberNote(german: string): string | null {
  const lower = german.toLowerCase();
  if (NUMBER_NOTES[lower]) return NUMBER_NOTES[lower];
  if (lower.includes("und")) return "21–99: the ones come first, joined by und: einundzwanzig = one-and-twenty.";
  if (lower.endsWith("zehn") && lower !== "zehn") return "13–19: the number + zehn: dreizehn = 3 + 10.";
  if (lower.endsWith("zig")) return NUMBER_NOTES.zwanzig;
  return null;
}

const PHRASE_NOTES: Record<string, string> = {
  "Hunger haben": "German uses haben (to have): Ich habe Hunger = I am hungry.",
  "Durst haben": "German uses haben (to have): Ich habe Durst = I am thirsty.",
  Bitte: "Bitte means both please and you're welcome.",
  Entschuldigung: "Entschuldigung = excuse me (to get attention). Es tut mir leid = I'm sorry (feeling bad).",
  "Es tut mir leid": "Es tut mir leid = I'm sorry (feeling bad). Entschuldigung = excuse me.",
  "wie viel": "wie viel for things you can't count (wie viel Geld?), wie viele for things you can (wie viele Äpfel?).",
  "wie viele": "wie viele for things you can count (wie viele Äpfel?), wie viel for things you can't (wie viel Geld?).",
  "Ich heiße …": "Ich heiße Anna = My name is Anna. Asking: Wie heißt du? / Wie heißen Sie?",
};

function phraseNote(word: Word): string | null {
  if (PHRASE_NOTES[word.german]) return PHRASE_NOTES[word.german];
  if (word.english.includes("(formal)"))
    return "Formal: use it with strangers, at work and in shops. The formal you is Sie (always capital S).";
  if (word.english.includes("(informal)")) return "Informal: use it with friends, family and children (du).";
  return null;
}

const TIME_ADVERBS = ["heute", "morgen", "gestern", "jetzt", "später", "früh", "spät", "immer", "nie", "oft", "manchmal"];
const ORDINALS = ["erste", "zweite", "dritte"];

function adjectiveNote(german: string): string {
  if (ORDINALS.includes(german))
    return "Order numbers add -te: zweite, vierte … (20+ add -ste: zwanzigste). Irregular: erste, dritte.";
  return "After sein the adjective doesn't change: Er ist alt. Before a noun it gets an ending: ein alter Mann.";
}

function adverbNote(german: string): string {
  if (TIME_ADVERBS.includes(german))
    return `The verb is always in 2nd position. If a time word comes first, the subject moves after the verb: ${
      german[0].toUpperCase() + german.slice(1)
    } lerne ich Deutsch.`;
  return "Adverbs never change their form.";
}

// ---------- Public API ----------

/** What went wrong, if anything, so the note can explain it. */
export type Mistake = "article" | "spelling" | "other";

const GENDER_NOTE =
  "Every noun has a gender: der (masculine), die (feminine), das (neuter). Often there's no rule, so learn each noun with its article.";

/**
 * Up to two short grammar notes for a word.
 * `mistake` adds a note about what went wrong (e.g. the article).
 */
export function getGrammarNotes(word: Word, options: { mistake?: Mistake } = {}): string[] {
  const notes: string[] = [];
  const { mistake } = options;

  if (mistake === "spelling" && /[äöüß]/i.test(word.german)) {
    notes.push("Watch the special letters ä, ö, ü, ß. If you can't type them: ae, oe, ue, ss.");
  }

  switch (word.type) {
    case "noun": {
      const hint = getArticleHint(word);
      if (hint) notes.push(hint);
      else if (mistake === "article" || mistake === "other") notes.push(GENDER_NOTE);
      if (mistake === "article" && word.plural) notes.push(`Plural: die ${word.plural}. In the plural the article is always die.`);
      break;
    }
    case "verb":
      notes.push(verbNote(word.german));
      break;
    case "number": {
      const note = numberNote(word.german);
      if (note) notes.push(note);
      break;
    }
    case "phrase": {
      const note = phraseNote(word);
      if (note) notes.push(note);
      break;
    }
    case "adjective":
      notes.push(adjectiveNote(word.german));
      break;
    case "adverb":
      notes.push(adverbNote(word.german));
      break;
  }
  return notes.slice(0, 2);
}
