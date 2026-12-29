/**
 * Very short grammar explanations for the English course, shown after answering.
 * grammar.ts calls this; the notes come in the app language right away.
 *
 * Word lists instead of guesses: learners can add their own words, and a rule that is
 * wrong for a word ("rided") would be worse than no note.
 */
import type { GermanWord } from "./content/types.ts";
import { firstMeaning, regularPlural, withoutNotes } from "./english.ts";
import { getAppLanguage } from "./i18n/index.ts";
import { ingForm, IRREGULAR_VERBS, regularPast } from "./irregularVerbs.ts";

type Note = { en: string; de: string };

// ---------- Notes for single words, by first English meaning ----------

const WORD_NOTES: Record<string, Note> = {
  // Verbs
  be: { en: "Irregular: I am, you are, he is. Past: I was, you were.", de: "Unregelmäßig: I am, you are, he is. Vergangenheit: I was, you were." },
  can: { en: "can never changes: she can swim, without -s and without to. Past: could.", de: "can ändert sich nie: she can swim, ohne -s und ohne to. Vergangenheit: could." },
  must: { en: "must not = not allowed. For “not necessary” say don't have to.", de: "must not = nicht dürfen. Für „nicht müssen“ sagt man don't have to." },
  may: { en: "may never changes: May I come in? In everyday English: Can I come in?", de: "may ändert sich nie: May I come in? Im Alltag: Can I come in?" },
  should: { en: "should never changes and has no to: You should sleep.", de: "should ändert sich nie und steht ohne to: You should sleep." },
  become: { en: "Careful: become = werden. The German word bekommen is get. Irregular: become, became, become.", de: "Vorsicht: become = werden, nicht bekommen (= get). Unregelmäßig: become, became, become." },
  want: { en: "want + to: I want to go. Careful: I will go is the future.", de: "want + to: I want to go. Vorsicht: I will go heißt „ich werde gehen“." },
  like: { en: "like + -ing or to: I like cooking. Polite wish: I would like …", de: "like + -ing oder to: I like cooking. Höflicher Wunsch: I would like …" },
  wait: { en: "wait needs for: I'm waiting for you.", de: "wait braucht for: I'm waiting for you." },
  remember: { en: "remember has no “myself”: I remember you.", de: "remember steht ohne „mich“: I remember you = Ich erinnere mich an dich." },
  "introduce oneself": { en: "oneself changes with the person: I introduce myself, she introduces herself.", de: "oneself ändert sich mit der Person: I introduce myself, she introduces herself." },
  "get to know": { en: "Irregular: get to know, got to know. For a first meeting you also say meet.", de: "Unregelmäßig: get to know, got to know. Beim ersten Treffen sagt man auch meet." },
  "be called": { en: "In everyday English you say My name is … or I'm …", de: "Im Alltag sagt man My name is … oder I'm …" },
  "come from": { en: "Always in the present: I come from Germany. Also: I'm from Germany.", de: "Immer in der einfachen Gegenwart: I come from Germany. Oder: I'm from Germany." },
  say: { en: "say something, but tell somebody: He said hello. He told me a story.", de: "say etwas, aber tell jemandem: He said hello. He told me a story." },
  marry: { en: "marry without “with”: He married Anna. Being married: She is married to Tom.", de: "marry steht ohne „mit“: He married Anna. Verheiratet sein: She is married to Tom." },
  read: { en: "Written the same, but said differently: read (reed), read (red), read (red).", de: "Gleich geschrieben, anders gesprochen: read (riid), read (red), read (red)." },
  lead: { en: "Irregular: lead, led, led.", de: "Unregelmäßig: lead, led, led." },
  quit: { en: "Irregular: quit, quit, quit. Also with -ing: I quit smoking.", de: "Unregelmäßig: quit, quit, quit. Auch mit -ing: I quit smoking = Ich höre auf zu rauchen." },
  "be happy": { en: "Only be changes: I am happy, she is happy. With about: happy about the gift.", de: "Nur be ändert sich: I am happy, she is happy. Mit about: happy about the gift." },
  // Nouns
  euro: { en: "It starts like “you”, so it's a euro.", de: "Es klingt am Anfang wie „ju“, deshalb heißt es a euro." },
  "Mr.": { en: "Mr. with a name: Mr. Smith. Without a name say sir or gentleman (plural: gentlemen).", de: "Mr. steht mit Namen: Mr. Smith. Ohne Namen sagt man sir oder gentleman (Plural: gentlemen)." },
  hour: { en: "The h is silent, so it's an hour.", de: "Das h ist stumm, deshalb heißt es an hour." },
  university: { en: "It starts like “you”, so it's a university.", de: "Es klingt am Anfang wie „ju“, deshalb heißt es a university." },
  police: { en: "police is always plural: The police are here.", de: "police steht immer im Plural: The police are here." },
  news: { en: "news looks plural, but takes is: The news is good.", de: "news sieht nach Plural aus, steht aber mit is: The news is good." },
  hair: { en: "hair is singular: My hair is long.", de: "hair steht im Singular: My hair is long." },
  boss: { en: "boss = Chef. A chef is a cook.", de: "boss = Chef. Ein chef ist ein Koch." },
  present: { en: "present or gift. Careful: the German word Gift means poison.", de: "present oder gift. Vorsicht: Das deutsche Gift heißt poison." },
  // Adjectives and adverbs
  "on time": { en: "on time = at the planned time. in time = early enough.", de: "on time = pünktlich. in time = rechtzeitig." },
  married: { en: "married to, not “with”: She is married to Tom.", de: "married to, nicht „with“: She is married to Tom." },
  fast: { en: "fast is also the adverb: He runs fast. Compare: faster, fastest.", de: "fast ist auch das Adverb: He runs fast. Steigerung: faster, fastest." },
  first: { en: "Order numbers: first, second, third, then + th: fourth, fifth.", de: "Ordnungszahlen: first, second, third, danach + th: fourth, fifth." },
  who: { en: "Careful: who = wer, where = wo.", de: "Vorsicht: who = wer, where = wo." },
  where: { en: "Careful: where = wo, who = wer.", de: "Vorsicht: where = wo, who = wer." },
  also: { en: "also stands before the verb, too at the end: I also like tea. I like tea, too.", de: "also (auch) steht vor dem Verb, too am Ende: I also like tea. I like tea, too." },
  very: { en: "very before adjectives, a lot after verbs: very good, I read a lot.", de: "very vor Adjektiven, a lot nach Verben: very good, I read a lot." },
  not: { en: "not needs a helper verb: I don't know. I am not tired.", de: "not braucht ein Hilfsverb: I don't know. I am not tired." },
  much: { en: "much for things you can't count, many for things you can: much time, many friends.", de: "much bei Nichtzählbarem, many bei Zählbarem: much time, many friends." },
  still: { en: "still = it goes on. yet is for questions and “not”: Not yet!", de: "still = immer noch. In Fragen und bei „noch nicht“ steht yet: Not yet!" },
  yesterday: { en: "yesterday needs the past simple: I saw him yesterday, not “I have seen”.", de: "Bei yesterday steht die einfache Vergangenheit: I saw him yesterday, nicht „I have seen“." },
  // Phrases and numbers
  "be hungry": { en: "English uses be: I am hungry, not “I have hunger”.", de: "Im Englischen mit be: I am hungry, nicht „I have hunger“." },
  "be thirsty": { en: "English uses be: I am thirsty, not “I have thirst”.", de: "Im Englischen mit be: I am thirsty, nicht „I have thirst“." },
  "I would like …": { en: "Short form: I'd like … It's more polite than I want.", de: "Kurzform: I'd like … Das ist höflicher als I want." },
  please: { en: "please is only for asking. After “thank you” say You're welcome.", de: "please sagt man nur beim Bitten. Nach einem Danke heißt es You're welcome." },
  "excuse me": { en: "excuse me = to get attention. sorry = when something went wrong.", de: "excuse me = wenn man jemanden anspricht. sorry = wenn etwas schiefging." },
  "I'm sorry": { en: "I'm sorry = when you regret something. excuse me = to get attention.", de: "I'm sorry = wenn dir etwas leidtut. excuse me = wenn man jemanden anspricht." },
  "how much": { en: "how much for things you can't count (time, money), how many for things you can.", de: "how much bei Nichtzählbarem (time, money), how many bei Zählbarem." },
  "how many": { en: "how many for things you can count (apples, people), how much for things you can't.", de: "how many bei Zählbarem (apples, people), how much bei Nichtzählbarem." },
  "how old are you?": { en: "Age uses be: How old are you? I am 20.", de: "Das Alter steht mit be: How old are you? I am 20." },
  "I'm … years old": { en: "Age uses be. The short answer is enough: I'm 20.", de: "Das Alter steht mit be. Kurz reicht: I'm 20." },
  forty: { en: "Watch the spelling: four, but forty without u.", de: "Achte auf die Schreibweise: four, aber forty ohne u." },
  hundred: { en: "a hundred or one hundred. No -s after a number: two hundred.", de: "a hundred oder one hundred. Nach einer Zahl ohne -s: two hundred." },
  thousand: { en: "a thousand or one thousand. No -s after a number: two thousand. In figures: 1,000.", de: "a thousand oder one thousand. Nach einer Zahl ohne -s: two thousand. In Ziffern mit Komma: 1,000." },
};

// ---------- Verbs ----------

/** Regular verbs of the vocabulary, by their first word ("clean up" → "clean"). */
const REGULAR_VERBS = new Set(
  `celebrate bake decorate unwrap wrap turn park stay remain look watch believe use happen love visit invite argue laugh cry
  smile hope miss hate cook order taste try live examine play dance hike paint jog collect clean move rent tidy wash open close
  repair count learn study ask answer explain translate repeat practice shop exchange switch download save delete print work last
  travel arrive depart change book pack rain snow call earn search start apply plan organize sign help need stop`.split(/\s+/),
);

/** With he, she, it: "go" → "goes", "try" → "tries". */
export function thirdPerson(base: string): string {
  if (base === "have") return "has";
  return /o$/.test(base) ? `${base}es` : regularPlural(base);
}

/** Forms of a verb with more words: ("get up", "got") → "got up". */
const withRest = (phrase: string, form: string) => [form, ...phrase.split(" ").slice(1)].join(" ");

function verbNote(phrase: string): Note | null {
  const base = phrase.split(" ")[0];
  const irregular = IRREGULAR_VERBS.find((v) => v.base === base);
  if (irregular && base !== "be") {
    const forms = [base, irregular.past, irregular.participle].map((form) => withRest(phrase, form)).join(", ");
    return { en: `Irregular: ${forms}.`, de: `Unregelmäßig: ${forms}.` };
  }
  if (!REGULAR_VERBS.has(base)) return null;
  const he = withRest(phrase, thirdPerson(base));
  const past = withRest(phrase, regularPast(base));
  const ing = withRest(phrase, ingForm(base));
  // Weather and events only happen with "it".
  const it = ["rain", "snow", "happen", "last"].includes(base);
  return { en: `Regular: ${it ? "it" : "she"} ${he}, ${ing}, ${past}.`, de: `Regelmäßig: ${it ? "it" : "she"} ${he}, ${ing}, ${past}.` };
}

// ---------- Nouns ----------

const NO_PLURAL = new Set(
  `clothing underwear furniture homework traffic luggage accommodation weather money work trash electricity cash bread fruit
  meat milk butter rice sugar salt water garlic pepper honey cream music luck fun oil grass sand air blood snow rain fog
  gingerbread gas lightning thunder`.split(/\s+/),
);
const ALWAYS_PLURAL = new Set(["French fries", "clothes", "fireworks", "glasses", "headphones", "jeans", "pants", "scissors", "string lights"]);
const MONTHS = "January February March April May June July August September October November December".split(" ");
const DAYS = "Monday Tuesday Wednesday Thursday Friday Saturday Sunday".split(" ");

function nounNote(word: GermanWord, noun: string): Note | null {
  if (MONTHS.includes(noun)) return { en: `Months take in: in ${noun}. Always with a capital letter.`, de: `Monate stehen mit in: in ${noun}. Immer großgeschrieben.` };
  if (DAYS.includes(noun)) return { en: `Days take on: on ${noun}. Always with a capital letter.`, de: `Wochentage stehen mit on: on ${noun}. Immer großgeschrieben.` };
  if (NO_PLURAL.has(noun)) return { en: `No plural and no a/an: some ${noun}.`, de: `Ohne Plural und ohne a/an: some ${noun}.` };
  const plural = word.englishPlural;
  if (plural && plural !== regularPlural(noun)) {
    if (plural !== noun) return { en: `Irregular plural: one ${noun}, two ${plural}.`, de: `Unregelmäßiger Plural: one ${noun}, two ${plural}.` };
    return ["fish", "sheep", "reindeer", "percent"].includes(noun)
      ? { en: `The plural is the same: one ${noun}, two ${noun}.`, de: `Der Plural ist gleich: one ${noun}, two ${noun}.` }
      : ALWAYS_PLURAL.has(noun)
        ? { en: `Always plural: the ${noun} are …`, de: `Immer Plural: the ${noun} are …` }
        : null;
  }
  if (plural === undefined && /^[aeio]/.test(noun)) return { en: `Vowel at the start: an ${noun}.`, de: `Vokal am Anfang: an ${noun}.` };
  if (plural === undefined && /[^aeiou]y$/.test(noun)) return { en: `Plural with -ies: ${regularPlural(noun)}.`, de: `Plural mit -ies: ${regularPlural(noun)}.` };
  return null;
}

// ---------- Adjectives ----------

const IRREGULAR_ADJECTIVES: Record<string, string> = { good: "better, best", bad: "worse, worst", far: "farther, farthest" };
/** Adjectives that take -er / -est. */
const SHORT = new Set(
  `long short tight new slow light heavy wide old young happy sad angry lonely friendly funny pretty ugly smart lazy strong weak
  shy sweet spicy fresh healthy big small bright quiet dark cozy clean dirty loud easy cheap near warm cold hot cool sunny windy
  cloudy wet dry busy nice`.split(/\s+/),
);
/** Adjectives that take more / most. */
const LONG = new Set(
  `colorful difficult nervous excited surprised satisfied proud boring interesting beautiful stupid polite honest
  delicious comfortable expensive modern important tired hard-working`.split(/\s+/),
);

/** "big" → "bigger", "happy" → "happier", "nice" → "nicer". */
export function comparative(adjective: string): string {
  if (adjective === "shy") return "shyer";
  if (/e$/.test(adjective)) return `${adjective}r`;
  if (/[^aeiou]y$/.test(adjective)) return `${adjective.slice(0, -1)}ier`;
  if (/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(adjective)) return `${adjective}${adjective.at(-1)}er`;
  return `${adjective}er`;
}

function adjectiveNote(adjective: string): Note {
  const irregular = IRREGULAR_ADJECTIVES[adjective];
  if (irregular) return { en: `Irregular: ${adjective}, ${irregular}.`, de: `Unregelmäßig: ${adjective}, ${irregular}.` };
  if (SHORT.has(adjective)) {
    const more = comparative(adjective);
    return { en: `Comparing: ${adjective}, ${more}, ${more.slice(0, -1)}st.`, de: `Steigerung: ${adjective}, ${more}, ${more.slice(0, -1)}st.` };
  }
  if (LONG.has(adjective)) return { en: `Comparing: more ${adjective}, most ${adjective}.`, de: `Steigerung: more ${adjective}, most ${adjective}.` };
  return { en: "Adjectives never change in English: a red car, two red cars.", de: "Adjektive ändern sich im Englischen nie: a red car, two red cars." };
}

// ---------- Adverbs and numbers ----------

function adverbNote(adverb: string): Note | null {
  if (["what", "when", "why", "how"].includes(adverb))
    return { en: "Question word + do/does: When do you start? But with be: When is it?", de: "Fragewort + do/does: When do you start? Aber bei be: When is it?" };
  if (["always", "never", "often", "sometimes", "usually", "rarely"].includes(adverb))
    return { en: `Before the main verb: I ${adverb} drink tea. But after be: I am ${adverb} late.`, de: `Vor dem Vollverb: I ${adverb} drink tea. Aber nach be: I am ${adverb} late.` };
  if (["today", "tomorrow", "now", "later", "soon", "the day after tomorrow"].includes(adverb))
    return { en: `Time goes at the end: I'm leaving ${adverb}. At the start, the order stays: subject, verb.`, de: `Zeit steht am Ende: I'm leaving ${adverb}. Auch am Satzanfang bleibt es bei: Subjekt, Verb.` };
  return null;
}

function numberNote(number: string): Note | null {
  if (number.includes("-")) return { en: "Tens first, with a hyphen: twenty-one = 20 + 1.", de: "Erst die Zehner, mit Bindestrich: twenty-one = 20 + 1." };
  if (number.endsWith("teen")) return { en: "13–19 end in -teen, and the stress is on -teen: thirTEEN.", de: "13–19 enden auf -teen und werden dort betont: thirTEEN." };
  if (number.endsWith("ty")) return { en: "Tens end in -ty, and the stress is at the start: THIRty, but thirTEEN.", de: "Zehner enden auf -ty und werden vorne betont: THIRty, aber thirTEEN." };
  return null;
}

// ---------- Public API ----------

function noteFor(word: GermanWord): Note | null {
  const isVerb = word.type === "verb";
  const text = word.type === "phrase" ? withoutNotes(word.english).split(" / ")[0] : firstMeaning(word.english);
  const english = isVerb || word.type === "phrase" ? text.replace(/^to (?=be |[a-z])/, "") : text;
  if (Object.hasOwn(WORD_NOTES, english)) return WORD_NOTES[english];
  switch (word.type) {
    case "verb":
      return verbNote(english);
    case "noun":
      return nounNote(word, english);
    case "adjective":
      return adjectiveNote(english);
    case "adverb":
      return adverbNote(english);
    case "number":
      return numberNote(english);
    default:
      return null;
  }
}

/** The note for the English word, or an empty list if there is nothing worth saying. */
export function getEnglishNotes(word: GermanWord): string[] {
  const note = noteFor(word);
  return note ? [note[getAppLanguage()]] : [];
}

/** For the test: the words that have a note of their own. */
export const NOTED_WORDS = Object.keys(WORD_NOTES);
