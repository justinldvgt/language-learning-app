/**
 * Checks typed English answers (English course), kindly:
 * - Case, punctuation, hyphens and accents don't matter ("resume" = "résumé").
 * - "to", "a" and "the" at the start are optional, and so are notes in brackets.
 * - Each meaning is right on its own ("way" for "way / path"), and so are the
 *   `englishSynonyms`, which include British words and spellings.
 * - Short and long forms are the same ("I'm" = "I am" = "Im").
 * - One small typo (two in long words) is accepted, and the correct spelling is shown.
 */
import { allowedTypos, editDistance, type AnswerCheck, type AnswerVerdict } from "./answers.ts";
import type { GermanWord } from "./content/types.ts";
import { firstMeaning, meaningsOf, withoutNotes } from "./english.ts";

type EnglishWord = Pick<GermanWord, "english" | "englishSynonyms" | "type">;

const LONG_FORMS: [RegExp, string][] = [
  [/\bcan't\b/gi, "cannot"],
  [/\bwon't\b/gi, "will not"],
  [/n't\b/gi, " not"],
  [/'m\b/gi, " am"],
  [/'re\b/gi, " are"],
  [/'ve\b/gi, " have"],
  [/'ll\b/gi, " will"],
  [/'d\b/gi, " would"],
  [/'s\b/gi, " is"],
  [/\bmister\b/gi, "mr"],
];
/** Short forms typed without the apostrophe. */
const NO_APOSTROPHE: Record<string, string> = {
  im: "I am", id: "I would", ive: "I have", youre: "you are", theyre: "they are", shes: "she is", hes: "he is", thats: "that is", whats: "what is",
  dont: "do not", doesnt: "does not", didnt: "did not", isnt: "is not", arent: "are not", wasnt: "was not", cant: "cannot", couldnt: "could not", havent: "have not", hasnt: "has not",
  theres: "there is", whos: "who is", wheres: "where is", youve: "you have", weve: "we have", theyve: "they have", wont: "will not", wouldnt: "would not", shouldnt: "should not", werent: "were not", hadnt: "had not",
  lets: "let is", // "let's" becomes "let is" too, so both compare as equal
};

/** "I'm sure it's here" → "I am sure it is here". The capitals of the other words stay. */
export function expandShortForms(text: string): string {
  const straight = text.replace(/[’`´]/g, "'").replace(/\p{L}+(?!['\p{L}])/gu, (word, at: number, all: string) =>
    /['\p{L}]/u.test(all[at - 1] ?? "") ? word : (NO_APOSTROPHE[word.toLowerCase()] ?? word));
  return LONG_FORMS.reduce((result, [short, full]) => result.replace(short, full), straight);
}
/** The spellings to compare: with short forms ("im fine") and with long forms ("i am fine"). */
function spellings(text: string, type: GermanWord["type"]): string[] {
  const lower = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "") // é → e
    .replace(/[’`´]/g, "'")
    .replace(/[^\p{L}\p{N}']/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  const long = LONG_FORMS.reduce((result, [short, full]) => result.replace(short, full), lower);
  const start = type === "verb" ? /^to (?=.)/ : type === "noun" ? /^(a|an|the) (?=.)/ : /^$/;
  return [lower, long].map((s) => s.replace(/'/g, "").replace(start, ""));
}

const compact = (text: string) => text.replace(/ /g, ""); // "ice cream" = "ice-cream" = "icecream"

/** Compares the input with one right answer. */
function compare(input: string, answer: string, type: GermanWord["type"]): AnswerVerdict {
  const given = spellings(input, type);
  const right = spellings(answer, type);
  if (given.every((g) => g === "")) return "wrong";
  if (given.some((g) => right.some((r) => compact(g) === compact(r)))) return "correct";
  const close = given.some((g) => right.some((r) => editDistance(g, r) <= allowedTypos(r.length)));
  return close ? "typo" : "wrong";
}

const result = (verdict: AnswerVerdict, expected: string, taughtWord?: string): AnswerCheck => ({
  verdict,
  isCorrect: verdict === "correct" || verdict === "typo",
  expected,
  ...(taughtWord && { taughtWord }),
});

/**
 * Checks a German → English answer.
 * `vocabulary`: all words of the app. Typing a different word from it is a mistake, not a typo.
 */
export function checkEnglishAnswer(input: string, word: EnglishWord, vocabulary: Pick<GermanWord, "english">[]): AnswerCheck {
  const taught = withoutNotes(word.english);
  const meanings = meaningsOf(word.english);
  const synonyms = word.englishSynonyms ?? [];

  // Also right with the note: "to pack up" for "to pack (up)".
  const withNotes = word.english.split("/");
  if ([...meanings, ...withNotes].some((m) => compare(input, m, word.type) === "correct")) return result("correct", taught);
  if (synonyms.some((s) => compare(input, s, word.type) === "correct")) return result("correct", taught, taught);

  const typed = compact(spellings(input, word.type)[0]);
  const isOtherWord = vocabulary.some((other) =>
    meaningsOf(other.english).some((m) => compact(spellings(m, word.type)[0]) === typed),
  );
  if (isOtherWord) return result("wrong", taught);

  const meaning = meanings.find((m) => compare(input, m, word.type) === "typo");
  if (meaning) return result("typo", meaning);
  const synonym = synonyms.find((s) => compare(input, s, word.type) === "typo");
  return synonym ? result("typo", synonym, taught) : result("wrong", taught);
}

/**
 * Checks a dictation: only the spoken word is right.
 * British spellings of it sound the same, so they count too ("colour" for "color").
 */
export function checkEnglishDictation(input: string, word: EnglishWord): AnswerCheck {
  const spoken = firstMeaning(word.english);
  const sameSound = (word.englishSynonyms ?? []).filter(
    (s) => Math.min(s.length, spoken.length) >= 4 && editDistance(s.toLowerCase(), spoken.toLowerCase()) <= 2,
  );
  if (sameSound.some((s) => compare(input, s, word.type) === "correct")) return result("correct", spoken);
  return result(compare(input, spoken, word.type), spoken);
}
