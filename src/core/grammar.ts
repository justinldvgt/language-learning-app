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
import type { GermanWord, Word } from "./content/index.ts";
import { getCourse } from "./course.ts";
import { getEnglishNotes } from "./grammarEnglish.ts";
import { getSwedishNotes } from "./grammarSwedish.ts";
import { noteInAppLanguage } from "./grammarGerman.ts";
import { isGermanWord } from "./words.ts";

type HintRule = {
  article: "der" | "die" | "das";
  test: (word: GermanWord) => boolean;
  text: string;
};

const endsWith = (word: GermanWord, ...endings: string[]) =>
  endings.some((ending) => word.german.toLowerCase().endsWith(ending));

const DAYS_MONTHS_SEASONS = [
  "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag",
  "januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember",
  "frühling", "sommer", "herbst", "winter",
];

/** Words like "die Eltern" that only exist in the plural: no feminine noun has the same form in singular and plural. */
const isPluralOnly = (word: GermanWord) => word.article === "die" && word.plural === word.german;

// Order matters: the first matching rule wins.
const RULES: HintRule[] = [
  { article: "die", test: isPluralOnly, text: "This word is plural, and the plural article is always die." },
  { article: "das", test: (w) => endsWith(w, "chen", "lein"), text: "Nouns ending in -chen or -lein are always das." },
  { article: "die", test: (w) => endsWith(w, "ung"), text: "Nouns ending in -ung are always die." },
  { article: "die", test: (w) => endsWith(w, "heit", "keit", "schaft"), text: "Nouns ending in -heit, -keit or -schaft are always die." },
  { article: "die", test: (w) => endsWith(w, "ion", "tät"), text: "Nouns ending in -ion or -tät are die." },
  { article: "die", test: (w) => endsWith(w, "in") && (w.plural?.endsWith("innen") ?? false), text: "Female forms ending in -in (plural -innen) are die." },
  { article: "der", test: (w) => DAYS_MONTHS_SEASONS.includes(w.german.toLowerCase()), text: "Days of the week, months and seasons are der." },
  { article: "der", test: (w) => endsWith(w, "ling", "ismus"), text: "Nouns ending in -ling or -ismus are der." },
  { article: "das", test: (w) => endsWith(w, "um") && w.plural?.endsWith("en") === true, text: "Nouns from Latin ending in -um are usually das." },
  { article: "die", test: (w) => endsWith(w, "e"), text: "Most nouns ending in -e are die (but watch out: der Junge, der Name …)." },
];

/** A hint for this noun, or null if no simple rule explains its article. */
export function getArticleHint(word: GermanWord): string | null {
  const rule = RULES.find((r) => r.test(word));
  return rule && rule.article === word.article ? rule.text : null;
}

// ---------- Notes per word type ----------

/** Verbs that are regular in the present tense: ich -e, du -st, er/sie -t. */
const REGULAR_VERBS = ["lieben", "trinken", "kochen", "zählen", "fliegen", "buchen", "schreiben", "suchen", "wohnen", "schenken", "schmücken", "singen",
  "besuchen", "schmecken", "probieren", "reparieren", "stehen", "liegen", "planen", "organisieren", "brauchen", "versuchen",
  "untersuchen", "kaufen", "verkaufen", "bezahlen", "sparen", "spielen", "schwimmen", "malen", "joggen", "fotografieren",
  "gewinnen", "lachen", "weinen", "hoffen", "scheinen", "frieren", "parken", "schicken", "drucken", "funktionieren",
  "lernen", "studieren", "fragen", "erklären", "wiederholen", "üben", "machen", "gehen", "kommen", "bleiben",
  "schauen", "hören", "sagen", "erzählen", "bringen", "holen", "bekommen", "kennen", "denken", "glauben", "packen", "löschen",
];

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
  // The most irregular verbs
  sein: "Irregular: ich bin, du bist, er ist, wir sind, ihr seid, sie sind.",
  haben: "Irregular: ich habe, du hast, er hat, wir haben.",
  werden: "Irregular: ich werde, du wirst, er wird, wir werden.",
  wissen: "Irregular: ich weiß, du weißt, er weiß, wir wissen.",
  tun: "ich tue, du tust, er tut, wir tun.",
  mögen: "Irregular: ich mag, du magst, er mag, wir mögen.",
  können: "Modal verb: ich kann, du kannst, er kann. The other verb goes to the end: Ich kann gut kochen.",
  müssen: "Modal verb: ich muss, du musst, er muss. The other verb goes to the end: Ich muss jetzt gehen.",
  wollen: "Modal verb: ich will, du willst, er will. Careful: ich will = I want, not I will.",
  dürfen: "Modal verb: ich darf, du darfst, er darf. The other verb goes to the end: Darf ich hier sitzen?",
  sollen: "Modal verb: ich soll, du sollst, er soll. The other verb goes to the end: Soll ich dir helfen?",
  // Vowel changes
  geben: "Vowel change e → i: ich gebe, du gibst, er gibt.",
  nehmen: "Vowel change e → i: ich nehme, du nimmst, er nimmt.",
  helfen: "Vowel change e → i: ich helfe, du hilfst, er hilft. It takes the dative: Ich helfe dir.",
  vergessen: "Vowel change e → i: ich vergesse, du vergisst, er vergisst.",
  "sich treffen": "Vowel change e → i: ich treffe mich, du triffst dich, er trifft sich.",
  sehen: "Vowel change e → ie: ich sehe, du siehst, er sieht.",
  laufen: "Vowel change au → äu: ich laufe, du läufst, er läuft.",
  tragen: "Vowel change a → ä: ich trage, du trägst, er trägt.",
  waschen: "Vowel change a → ä: ich wasche, du wäschst, er wäscht.",
  wachsen: "Vowel change a → ä: ich wachse, du wächst, er wächst.",
  einladen: "Separable, and a → ä: ich lade ein, du lädst ein, er lädt ein.",
  fernsehen: "Separable, and e → ie: ich sehe fern, du siehst fern.",
  herunterladen: "Separable, and a → ä: ich lade herunter, du lädst herunter.",
  aufwachsen: "Separable, and a → ä: ich wachse auf, du wächst auf.",
  // Separable
  kennenlernen: "Separable: Ich lerne deine Familie kennen. The part kennen goes to the end.",
  aufräumen: "Separable: Ich räume mein Zimmer auf. The prefix auf goes to the end.",
  aufstehen: "Separable: Ich stehe um sieben Uhr auf. The prefix auf goes to the end.",
  aufwachen: "Separable: Ich wache früh auf. The prefix auf goes to the end.",
  aufhören: "Separable: Der Regen hört auf. The prefix auf goes to the end.",
  anmachen: "Separable: Ich mache das Licht an. The opposite is ausmachen.",
  ausmachen: "Separable: Ich mache das Licht aus. The opposite is anmachen.",
  anziehen: "Separable: Ich ziehe eine Jacke an. The opposite is ausziehen.",
  ausziehen: "Separable: Ich ziehe die Schuhe aus. The opposite is anziehen.",
  anprobieren: "Separable: Ich probiere die Hose an. The prefix an goes to the end.",
  einkaufen: "Separable: Ich kaufe heute ein. The prefix ein goes to the end.",
  umtauschen: "Separable: Ich tausche das Hemd um. The prefix um goes to the end.",
  einsteigen: "Separable: Ich steige in den Bus ein. The opposite is aussteigen.",
  aussteigen: "Separable: Ich steige hier aus. The opposite is einsteigen.",
  auspacken: "Separable: Ich packe das Geschenk aus. The opposite is einpacken.",
  einpacken: "Separable: Ich packe das Geschenk ein. The opposite is auspacken.",
  abbiegen: "Separable: Ich biege links ab. The prefix ab goes to the end.",
  wehtun: "Separable: Mein Kopf tut weh. Plural: Meine Füße tun weh.",
  "spazieren gehen": "Only gehen changes, and spazieren goes to the end: Ich gehe im Park spazieren.",
  // Reflexive
  "sich streiten": "Reflexive: wir streiten uns, sie streiten sich.",
  "sich freuen": "Reflexive: ich freue mich, du freust dich, er freut sich.",
  "sich erinnern": "Reflexive, with an: Ich erinnere mich an dich = I remember you.",
  "sich bewerben": "Reflexive, and e → i: ich bewerbe mich, du bewirbst dich, er bewirbt sich.",
  "sich kümmern um": "Reflexive, with um: ich kümmere mich um den Hund.",
  // Stems that need an extra e, or drop a letter
  heiraten: "The stem ends in -t, so add an e: du heiratest, er heiratet.",
  leiten: "The stem ends in -t, so add an e: du leitest, er leitet.",
  warten: "The stem ends in -t, so add an e: du wartest, er wartet. With auf: Ich warte auf dich.",
  kosten: "Usually only er/es and sie: Das kostet zehn Euro. Die Schuhe kosten fünfzig Euro.",
  schneiden: "The stem ends in -d, so add an e: du schneidest, er schneidet.",
  finden: "The stem ends in -d, so add an e: du findest, er findet.",
  antworten: "The stem ends in -t, so add an e: du antwortest, er antwortet.",
  übernachten: "The stem ends in -t, so add an e: du übernachtest, er übernachtet.",
  öffnen: "Add an e so you can say it: du öffnest, er öffnet.",
  regnen: "Only used with es: Es regnet = it's raining.",
  schneien: "Only used with es: Es schneit = it's snowing.",
  passieren: "Only used for things: Was passiert? = What's happening?",
  dauern: "Used for things: Der Film dauert zwei Stunden.",
  schließen: "ich schließe, du schließt, er schließt. After ß the du-form only adds -t.",
  sitzen: "ich sitze, du sitzt, er sitzt. After z the du-form only adds -t.",
  tanzen: "ich tanze, du tanzt, er tanzt. After z the du-form only adds -t.",
  benutzen: "ich benutze, du benutzt, er benutzt. After z the du-form only adds -t.",
  übersetzen: "ich übersetze, du übersetzt. The prefix über does not split off here.",
  verpassen: "ich verpasse, du verpasst, er verpasst. After ss the du-form only adds -t.",
  vermissen: "ich vermisse, du vermisst, er vermisst. After ss the du-form only adds -t.",
  hassen: "ich hasse, du hasst, er hasst. After ss the du-form only adds -t.",
  wandern: "Verbs ending in -ern add only -n for wir: ich wandere, du wanderst, wir wandern.",
  ändern: "Verbs ending in -ern add only -n for wir: ich ändere, du änderst, wir ändern.",
  speichern: "Verbs ending in -ern add only -n for wir: ich speichere, du speicherst, wir speichern.",
  sammeln: "Verbs ending in -eln: ich sammle, du sammelst, wir sammeln.",
  lächeln: "Verbs ending in -eln: ich lächle, du lächelst, wir lächeln.",
  bestellen: "be- never splits off: ich bestelle, du bestellst.",
  unterschreiben: "unter does not split off here: ich unterschreibe, du unterschreibst.",
  kündigen: "Ich kündige = I quit my job. Ich kündige den Vertrag = I cancel the contract.",
  verlieren: "ver- never splits off: ich verliere, du verlierst.",
};

function verbNote(german: string): string {
  if (VERB_NOTES[german]) return VERB_NOTES[german];
  if (REGULAR_VERBS.includes(german) && german.endsWith("en")) {
    const stem = german.slice(0, -2);
    return `Regular in the present tense: ich ${stem}e, du ${stem}st, er/sie ${stem}t.`;
  }
  return "This is the infinitive (dictionary form). Most German verbs end in -en.";
}

const NUMBER_NOTES: Record<string, string> = {
  eins: "Counting: eins. Before a noun: ein / eine (ein Apfel, eine Banane).",
  sechzehn: "16 drops the s: sechs → sechzehn.",
  sechzig: "60 drops the s: sechs → sechzig.",
  siebzig: "70 drops -en: sieben → siebzig.",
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

function phraseNote(word: GermanWord): string | null {
  if (PHRASE_NOTES[word.german]) return PHRASE_NOTES[word.german];
  if (word.english.includes("(formal)"))
    return "Formal: use it with strangers, at work and in shops. The formal you is Sie (always capital S).";
  if (word.english.includes("(informal)")) return "Informal: use it with friends, family and children (du).";
  return null;
}

const TIME_ADVERBS = ["heute", "morgen", "jetzt", "später", "früh", "spät", "immer", "nie", "oft", "manchmal", "übermorgen", "bald", "dann", "danach", "plötzlich", "endlich", "meistens", "selten"];
const PAST_ADVERBS = ["gestern", "vorgestern"];
const QUESTION_WORDS = ["was", "wo", "wann", "warum", "wie"];
const ORDINALS = ["erste", "zweite", "dritte"];

function adjectiveNote(german: string): string {
  if (ORDINALS.includes(german))
    return "Order numbers add -te: zweite, vierte … (20+ add -ste: zwanzigste). Irregular: erste, dritte.";
  if (["nächste", "letzte"].includes(german))
    return `Always has an ending: der ${german} Zug, die ${german} Woche, ${german}s Jahr.`;
  return "After sein the adjective doesn't change: Er ist alt. Before a noun it gets an ending: ein alter Mann.";
}

function adverbNote(german: string): string {
  const capitalized = german[0].toUpperCase() + german.slice(1);
  if (TIME_ADVERBS.includes(german) || PAST_ADVERBS.includes(german))
    return `The verb is always in 2nd position. If a time word comes first, the subject moves after the verb: ${capitalized} ${
      PAST_ADVERBS.includes(german) ? "habe ich Deutsch gelernt" : "lerne ich Deutsch"
    }.`;
  if (QUESTION_WORDS.includes(german)) return "Question word: it comes first, and the verb follows right after it: Wo wohnst du?";
  if (german === "wer") return "wer changes its form: Wer ist das? (who is that), Wen siehst du? (whom), Wem hilfst du? (to whom).";
  if (german === "nicht") return "nicht makes a sentence negative. With a noun and ein or no article, use kein: Ich habe kein Auto.";
  return "Adverbs never change their form.";
}

// ---------- Public API ----------

/** What went wrong, if anything, so the note can explain it. */
export type Mistake = "article" | "spelling" | "other";

const GENDER_NOTE =
  "Every noun has a gender: der (masculine), die (feminine), das (neuter). Often there's no rule, so learn each noun with its article.";

/**
 * Up to two short grammar notes for a word (in the English course: about the English word).
 * `mistake` adds a note about what went wrong (e.g. the article).
 */
export function getGrammarNotes(word: Word, options: { mistake?: Mistake } = {}): string[] {
  if (!isGermanWord(word)) return getSwedishNotes(word, options.mistake);
  if (getCourse() === "en") return getEnglishNotes(word);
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
      if (mistake === "article" && word.plural && !isPluralOnly(word)) notes.push(`Plural: die ${word.plural}. In the plural the article is always die.`);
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
  return notes.slice(0, 2).map(noteInAppLanguage);
}
