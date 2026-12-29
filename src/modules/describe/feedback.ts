/**
 * Feedback on a German picture description (English: feedbackEnglish.ts), without AI (always available, free, offline).
 *
 *   const feedback = checkDescription("Da ist eine Baum.", scene, nouns);
 *   // → corrections: [{ from: "eine", to: "ein", why: "Baum is a der-word …" }], mentioned: [Baum], …
 *
 * What it checks:
 * - Articles: der/die/das (and ein/eine/einen/dem …) must fit the noun's gender. After a
 *   preposition like "auf/neben/in" (where?) it expects the dative, after "es gibt" the accusative.
 *   When unsure, it only flags articles that fit no case at all, so it never "corrects" right German.
 * - Nouns start with a capital letter; so does every sentence.
 * - Small spelling slips in known words ("Baun" → "Baum", "fahrt" → "fährt").
 * - 2–3 sentences, each with a verb and a full stop; which things in the picture were mentioned.
 */
import { editDistance, normalizeGerman } from "../../core/answers.ts";
import type { LessonCourse } from "../../core/course.ts";
import type { Thing, Scene } from "./scenes.ts";
import type { Article } from "./types.ts";
import { msg, t } from "../../core/i18n/index.ts";

type Gender = "m" | "f" | "n" | "pl";
type Case = "nom" | "acc" | "dat";
type Family = "def" | "indef" | "kein";

export type Noun = Pick<Thing, "de" | "article" | "plural" | "en">;

export type Correction = {
  /** Position of the word (0 = first word). */
  index: number;
  from: string;
  to: string;
  kind: "article" | "capital" | "spelling" | "grammar";
  /** One short explanation, in the app language. */
  why: string;
};

export type Feedback = {
  sentences: number;
  /** Things from the picture the learner named. */
  mentioned: Thing[];
  /** Things in the picture that weren't named (ideas for next time). */
  missing: Thing[];
  corrections: Correction[];
  /** The learner's text with all corrections applied. */
  corrected: string;
  /** General tips (length, verbs, full stops, content). */
  notes: string[];
  verdict: "great" | "good" | "keep-going";
};

const GENDER: Record<Article, Gender> = { der: "m", die: "f", das: "n" };
const GENDER_NAME: Record<Gender, string> = {
  m: msg("a der-word (masculine)"),
  f: msg("a die-word (feminine)"),
  n: msg("a das-word (neuter)"),
  pl: msg("plural"),
};

const FORMS: Record<Family, Record<Case, Record<Gender, string>>> = {
  def: {
    nom: { m: "der", f: "die", n: "das", pl: "die" },
    acc: { m: "den", f: "die", n: "das", pl: "die" },
    dat: { m: "dem", f: "der", n: "dem", pl: "den" },
  },
  indef: {
    nom: { m: "ein", f: "eine", n: "ein", pl: "" },
    acc: { m: "einen", f: "eine", n: "ein", pl: "" },
    dat: { m: "einem", f: "einer", n: "einem", pl: "" },
  },
  kein: {
    nom: { m: "kein", f: "keine", n: "kein", pl: "keine" },
    acc: { m: "keinen", f: "keine", n: "kein", pl: "keine" },
    dat: { m: "keinem", f: "keiner", n: "keinem", pl: "keinen" },
  },
};
const CASES: Case[] = ["nom", "acc", "dat"];

function articleFamily(word: string): Family | null {
  for (const family of ["def", "indef", "kein"] as Family[]) {
    if (CASES.some((c) => Object.values(FORMS[family][c]).includes(word))) return family;
  }
  return null;
}

/** Cases an article form can stand for (any gender), e.g. "das" → nom, acc. */
function casesOf(word: string, family: Family): Case[] {
  return CASES.filter((c) => Object.values(FORMS[family][c]).includes(word));
}

const DATIVE_PREPS = new Set(["mit", "bei", "von", "aus", "zu", "nach", "seit", "gegenueber"]);
const TWO_WAY_PREPS = new Set(["in", "an", "auf", "neben", "unter", "ueber", "vor", "hinter", "zwischen"]);
const ACCUSATIVE_PREPS = new Set(["durch", "fuer", "ohne", "um", "gegen"]);
/** Verbs that take an object in the accusative ("Der Hund hat einen Ball"). */
const ACC_VERBS = new Set([
  "hat", "habe", "hast", "haben", "sehe", "sieht", "siehst", "sehen", "isst", "esse", "essen", "trinkt", "trinke", "trinken",
  "liest", "lese", "lesen", "kauft", "kaufe", "kaufen", "mag", "moechte", "braucht", "brauche", "haelt", "traegt", "spielt",
  "zieht", "verkauft", "kocht",
]);
const PRONOUNS = new Set(["ich", "du", "er", "sie", "es", "wir", "ihr", "man"]);

/** Common verb forms, to check that each sentence has a verb. */
const VERBS = [
  "ist", "sind", "bin", "bist", "war", "hat", "habe", "haben", "gibt", "steht", "stehen", "liegt", "liegen", "sitzt", "sitzen",
  "haengt", "haengen", "faehrt", "fahren", "geht", "gehen", "laeuft", "laufen", "spielt", "spielen", "scheint", "regnet", "schneit",
  "fliegt", "fliegen", "schlaeft", "schlafen", "isst", "essen", "trinkt", "trinken", "sieht", "sehe", "segelt", "schwimmt", "liest",
  "wartet", "kommt", "sehen", "mag", "macht", "wohnt", "arbeitet", "kocht", "lacht", "traegt", "haelt", "bellt", "blueht", "waechst",
  "esse", "sehe", "trinke", "lese", "spiele", "gehe", "fahre", "sitze", "liege", "stehe", "finde", "findet", "wohne", "schlafe",
  "laufe", "koche", "kaufe", "kauft", "mache", "glaube", "denke", "hoere", "hoert", "lebt", "bleibt", "schaut", "guckt",
  "zieht", "ziehen", "verkauft", "verkaufen", "warten", "zeigt",
];
/** Verbs of being somewhere (no movement): after in/auf/neben … only the dative fits ("liegt auf dem Tisch"). */
const STATIC_VERBS = new Set([
  "ist", "sind", "steht", "stehen", "liegt", "liegen", "sitzt", "sitzen", "schlaeft", "schlafen", "wohnt", "wartet", "spielt",
  "spielen", "gibt", "isst", "essen", "lebt", "bleibt", "schwimmt", "segelt",
]);
const MOTION_VERBS = new Set(["faehrt", "fahren", "geht", "gehen", "laeuft", "laufen", "fliegt", "fliegen", "kommt", "legt", "stellt", "setzt", "springt"]);

/** Verbs with a fixed preposition or a direction ("wartet auf den Zug", "schaut in den Topf"): dative and accusative are both possible. */
const EITHER_CASE_VERBS = new Set(["wartet", "warten", "warte", "schaut", "schauen", "guckt", "zeigt", "blickt", "freut", "denkt"]);

/** Small words that are always fine (for the spelling check). */
const COMMON = [
  "der", "die", "das", "den", "dem", "des", "ein", "eine", "einen", "einem", "einer", "eines", "kein", "keine", "keinen",
  "ich", "du", "er", "sie", "es", "wir", "ihr", "man", "mein", "meine", "sein", "seine", "ihre",
  "da", "dort", "hier", "und", "oder", "aber", "auch", "sehr", "nicht", "viele", "viel", "zwei", "drei", "vier", "fünf", "neben", "daneben",
  "in", "im", "an", "am", "auf", "unter", "über", "vor", "hinter", "zwischen", "mit", "bei", "beim", "von", "vom", "aus", "zu", "zum", "zur", "nach",
  "links", "rechts", "oben", "unten", "heute", "jetzt", "gerade", "schön", "groß", "klein", "rot", "rotes", "roter", "rote", "blau", "blaue",
  "grün", "grüne", "gelb", "gelbe", "weiß", "schwarz", "braun", "alt", "neu", "heiß", "kalt", "warm", "nass", "lecker", "glücklich", "müde",
  "himmel", "wetter", "leute", "mensch", "menschen", "tag",
  ...VERBS,
];

/** "Bäume" → "baeume" */
const norm = (word: string) => normalizeGerman(word);

type NounHit = { noun: Noun; plural: boolean };

function nounIndex(nouns: Noun[]): Map<string, NounHit> {
  const map = new Map<string, NounHit>();
  for (const noun of nouns) {
    if (!map.has(norm(noun.de))) map.set(norm(noun.de), { noun, plural: false });
    if (noun.plural && !map.has(norm(noun.plural))) map.set(norm(noun.plural), { noun, plural: true });
  }
  return map;
}

/** Splits text into words and the gaps between them (gaps keep spaces and punctuation). English: "it's" is one word. */
export function splitText(text: string, course: LessonCourse = "de"): { words: string[]; gaps: string[] } {
  const parts = text.split(course === "en" ? /(\p{L}+(?:['’]\p{L}+)*)/u : /(\p{L}+)/u);
  const words: string[] = [];
  const gaps: string[] = [];
  parts.forEach((part, i) => (i % 2 === 1 ? words.push(part) : gaps.push(part)));
  return { words, gaps };
}

const capitalise = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

/**
 * Checks a description of `scene`. `vocabulary` adds nouns from the app's word lists
 * (so articles of other words are checked too) and known words for the spelling check.
 */
export function checkDescription(text: string, scene: Scene, vocabulary: { nouns: Noun[]; words: string[] } = { nouns: [], words: [] }): Feedback {
  const { words, gaps } = splitText(text);
  const lower = words.map(norm);
  const nouns = nounIndex([...scene.things, ...vocabulary.nouns]);
  const known = new Set<string>([
    ...COMMON.map(norm),
    ...nouns.keys(),
    ...vocabulary.words.map(norm),
    ...scene.verbs.flatMap((v) => splitText(v.de).words.map(norm)),
    ...scene.solution.flatMap((s) => splitText(s.de).words.map(norm)),
  ]);
  const knownList = [...known];
  const nonNouns = new Set([...COMMON, ...vocabulary.words].map(norm));

  // Which words start a sentence.
  const sentenceStart = words.map((_, i) => i === 0 || /[.!?]/.test(gaps[i]));
  const sentenceOf: number[] = [];
  words.forEach((_, i) => sentenceOf.push(i === 0 ? 0 : sentenceOf[i - 1] + (sentenceStart[i] ? 1 : 0)));

  const corrections: Correction[] = [];
  const fixed = new Set<number>();
  const add = (correction: Correction) => {
    if (fixed.has(correction.index) || correction.from === correction.to) return;
    fixed.add(correction.index);
    corrections.push(correction);
  };

  // 1. Spelling of unknown words that are very close to a known word.
  words.forEach((word, i) => {
    const w = lower[i];
    if (w.length < 4 || known.has(w)) return;
    const limit = w.length >= 8 ? 2 : 1;
    // Closest known word; on a tie, a capitalised word is probably a noun, and same length wins.
    const capital = word.charAt(0) !== word.charAt(0).toLowerCase() && !sentenceStart[i];
    let best: string | null = null;
    let bestScore = Infinity;
    for (const candidate of knownList) {
      if (Math.abs(candidate.length - w.length) > limit) continue;
      const d = editDistance(w, candidate);
      if (d > limit) continue;
      const nounBonus = nouns.has(candidate) === capital || (sentenceStart[i] && nouns.has(candidate)) ? 0 : 1;
      // Only the umlaut is missing ("fahrt" → "fährt"): the most likely slip.
      const umlautOnly = candidate.replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u") === w;
      const score = umlautOnly ? 0 : d * 10 + nounBonus * 2 + (candidate.length === w.length ? 0 : 1);
      if (score < bestScore) {
        bestScore = score;
        best = candidate;
      }
    }
    if (!best) return;
    // A lowercase word that is also a verb or small word ("esse" → "essen", not "Essen").
    const hit = !capital && nonNouns.has(best) ? undefined : nouns.get(best);
    let to = hit ? (hit.plural ? hit.noun.plural! : hit.noun.de) : denormalise(best, scene, vocabulary.words);
    if (sentenceStart[i] || hit) to = capitalise(to);
    add({ index: i, from: word, to, kind: "spelling", why: t("Spelling: “{word}”.", { word: to }) });
    lower[i] = best;
  });

  // 2. Articles and capital letters of nouns.
  lower.forEach((w, i) => {
    const hit = nouns.get(w);
    if (!hit) return;
    // "essen" (verb) vs "das Essen" (noun): a lowercase word that is also a common non-noun stays a non-noun.
    if (words[i].charAt(0) === words[i].charAt(0).toLowerCase() && nonNouns.has(w)) return;
    const { noun, plural } = hit;
    const shown = plural ? noun.plural! : noun.de;
    const current = corrections.find((c) => c.index === i)?.to ?? words[i];
    if (current.charAt(0) !== current.charAt(0).toUpperCase()) {
      add({ index: i, from: words[i], to: capitalise(current), kind: "capital", why: t("Nouns start with a capital letter: “{word}”.", { word: shown }) });
    }

    // Find the article: right before the noun, or before one or two adjectives.
    const a = findArticle(i);
    if (a < 0) return;
    const family = articleFamily(lower[a]);
    if (!family || lower[a] === "des" || lower[a] === "eines") return;
    const gender: Gender = plural ? "pl" : GENDER[noun.article];
    if (family === "indef" && gender === "pl") return; // "ein Bäume": rare, skip

    // Which cases are possible here?
    const prev = lower[a - 1];
    let allowed: Case[] = CASES;
    let reason = "";
    if (a > 0 && sentenceOf[a - 1] === sentenceOf[a]) {
      if (DATIVE_PREPS.has(prev)) [allowed, reason] = [["dat"], t("After “{word}” use the dative", { word: words[a - 1] })];
      else if (TWO_WAY_PREPS.has(prev)) {
        const sentence = lower.filter((_, k) => sentenceOf[k] === sentenceOf[a]);
        const staticOnly = sentence.some((w2) => STATIC_VERBS.has(w2)) && !sentence.some((w2) => MOTION_VERBS.has(w2) || EITHER_CASE_VERBS.has(w2));
        [allowed, reason] = staticOnly
          ? [["dat"], t("After “{word}” (where? no movement) use the dative", { word: words[a - 1] })]
          : [["dat", "acc"], t("After “{word}” use the dative for “where?” (or the accusative for “where to?”)", { word: words[a - 1] })];
      }
      else if (ACCUSATIVE_PREPS.has(prev)) [allowed, reason] = [["acc"], t("After “{word}” use the accusative", { word: words[a - 1] })];
      else if (prev === "gibt" && lower[a - 2] === "es") [allowed, reason] = [["acc"], t("After “{word}” use the accusative", { word: "es gibt" })];
      else if (ACC_VERBS.has(prev) && verbAfterSubject(a - 1)) [allowed, reason] = [["acc"], t("“{word}” takes the accusative", { word: words[a - 1] })];
    }
    const right = allowed.map((c) => FORMS[family][c][gender]).filter(Boolean);
    if (right.includes(lower[a])) return;

    // Suggest the form in the case the learner most likely meant.
    const meant = allowed.find((c) => casesOf(lower[a], family).includes(c)) ?? allowed[0];
    let to = FORMS[family][meant][gender];
    if (!to) return;
    if (sentenceStart[a]) to = capitalise(to);
    const article = `${noun.article} ${noun.de}`;
    const kind = t("{noun} is {gender}: {article}.", { noun: noun.de, gender: t(GENDER_NAME[GENDER[noun.article]]), article });
    const why = `${kind}${reason ? ` ${reason}: “${to.toLowerCase()} ${shown}”.` : ""}`;
    add({ index: a, from: words[a], to, kind: "article", why });
  });

  // 3. Every sentence starts with a capital letter.
  words.forEach((word, i) => {
    if (!sentenceStart[i] || fixed.has(i)) return;
    if (word.charAt(0) !== word.charAt(0).toUpperCase()) {
      add({ index: i, from: word, to: capitalise(word), kind: "capital", why: t("Start each sentence with a capital letter.") });
    }
  });

  corrections.sort((x, y) => x.index - y.index);
  const finalWords = words.map((word, i) => corrections.find((c) => c.index === i)?.to ?? word);
  const corrected = gaps.map((gap, i) => gap + (finalWords[i] ?? "")).join("");

  // Content and general tips.
  const sentenceCount = words.length === 0 ? 0 : sentenceOf[words.length - 1] + 1;
  const mentioned = scene.things.filter((thing) => lower.includes(norm(thing.de)) || (thing.plural !== null && lower.includes(norm(thing.plural))));
  const missing = scene.things.filter((thing) => !mentioned.includes(thing));
  const notes: string[] = [];
  if (sentenceCount === 1) notes.push(t("Write 2–3 sentences: say what you see, where it is, and what is happening."));
  if (sentenceCount > 0 && !/[.!?]\s*$/.test(text)) notes.push(t("End each sentence with a full stop (.)."));
  const verbSet = new Set(VERBS);
  for (let s = 0; s < sentenceCount; s++) {
    const inSentence = lower.filter((_, i) => sentenceOf[i] === s);
    const hasVerb = inSentence.some((w) => verbSet.has(w) || (/(t|en)$/.test(w) && !nouns.has(w) && !COMMON.includes(w)));
    if (inSentence.length >= 1 && !hasVerb) {
      notes.push(t("Every sentence needs a verb, e.g. “ist”, “steht”, “liegt”. Check sentence {n}.", { n: s + 1 }));
      break;
    }
  }
  if (mentioned.length === 0) notes.push(t("Name things you can see, e.g. {things}.", { things: scene.things.slice(0, 2).map((thing) => `${thing.article} ${thing.de}`).join(", ") }));
  else if (mentioned.length === 1) notes.push(t("Try to mention 2–3 things in the picture."));

  const verdict = corrections.length === 0 && notes.length === 0 ? "great" : corrections.length <= 2 && sentenceCount >= 2 ? "good" : "keep-going";
  return { sentences: sentenceCount, mentioned, missing, corrections, corrected, notes, verdict };

  /** Index of the article before the noun at `i` (skipping up to 2 adjectives), or -1. */
  function findArticle(i: number): number {
    for (let a = i - 1; a >= 0 && i - a <= 3; a--) {
      if (sentenceStart[a + 1] && a + 1 <= i && a + 1 !== i + 1 && sentenceOf[a] !== sentenceOf[i]) return -1;
      const w = lower[a];
      if (articleFamily(w)) return a;
      const isAdjective = !nouns.has(w) && !DATIVE_PREPS.has(w) && !TWO_WAY_PREPS.has(w) && !ACCUSATIVE_PREPS.has(w) && !VERBS.includes(w) && w !== "und";
      if (!isAdjective || sentenceStart[a]) return -1;
    }
    return -1;
  }

  /** The verb at `v` comes right after the sentence's subject ("Der Hund hat …", "Er hat …"). */
  function verbAfterSubject(v: number): boolean {
    let s = v;
    while (s > 0 && !sentenceStart[s]) s--;
    const offset = v - s;
    if (offset === 1) return PRONOUNS.has(lower[s]);
    return (offset === 2 || offset === 3) && articleFamily(lower[s]) !== null && nouns.has(lower[v - 1]);
  }
}

/** Turns a normalised known word ("faehrt") back into its real spelling ("fährt"). */
function denormalise(normalised: string, scene: Scene, words: string[]): string {
  const all = [
    ...COMMON,
    ...words,
    ...scene.verbs.flatMap((v) => splitText(v.de).words),
    ...scene.solution.flatMap((s) => splitText(s.de).words),
  ];
  if (VERB_SPELLING[normalised]) return VERB_SPELLING[normalised];
  const found = all.find((word) => norm(word) === normalised);
  return found ? found.toLowerCase() : normalised;
}

/** Real spellings of the umlaut verb forms in VERBS. */
const VERB_SPELLING: Record<string, string> = {
  haengt: "hängt", haengen: "hängen", faehrt: "fährt", laeuft: "läuft", schlaeft: "schläft", traegt: "trägt", haelt: "hält",
  blueht: "blüht", waechst: "wächst", moechte: "möchte",
};
