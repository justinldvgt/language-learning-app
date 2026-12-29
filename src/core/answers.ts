/**
 * Checks typed German answers, kindly:
 * - Case, extra spaces and punctuation don't matter.
 * - ae / oe / ue / ss count the same as ä / ö / ü / ß (for keyboards without umlauts).
 * - For nouns, the article is optional, but a wrong article is pointed out.
 * - One small typo (two in long words) is accepted, and the correct spelling is shown.
 */
import type { GermanWord } from "./content/index.ts";

export type AnswerVerdict =
  /** Exactly right (after normalizing). */
  | "correct"
  /** Right apart from a small typo; counts as correct. */
  | "typo"
  /** The noun is right but the article is wrong; counts as wrong. */
  | "wrong-article"
  | "wrong";

export type AnswerCheck = {
  verdict: AnswerVerdict;
  /** Whether this counts as a correct answer. */
  isCorrect: boolean;
  /** The full expected answer, e.g. "der Apfel". */
  expected: string;
  /** Set if the learner used a synonym: the word the app teaches, e.g. "schmücken" for "dekorieren". */
  taughtWord?: string;
};

const ARTICLES = ["der", "die", "das"] as const;

/** Makes two spellings comparable: "Die Straße!" → "die strasse". */
export function normalizeGerman(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/['’]/g, "") // "geht's" → "gehts"
    .replace(/[.,!?¿¡;:"…–—-]/g, " ") // other punctuation becomes a space…
    .replace(/\s+/g, " ") // …and repeated spaces collapse into one
    .trim();
}

/**
 * Number of single-letter edits to turn `a` into `b`: insert, delete, replace,
 * or swap two neighbouring letters ("Apfle" → "Apfel" is 1 edit).
 */
export function editDistance(a: string, b: string): number {
  // d[i][j] = edits to turn the first i letters of a into the first j letters of b.
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); // swapped letters
      }
    }
  }
  return d[a.length][b.length];
}

/** How many typos we forgive for an answer of this length. */
export function allowedTypos(length: number): number {
  if (length < 4) return 0;
  if (length < 10) return 1;
  return 2;
}

/**
 * Checks a typed answer against exactly this word. Use it for dictation;
 * for English → German use checkTranslation, which also accepts synonyms.
 */
export function checkGermanAnswer(input: string, word: Pick<GermanWord, "german" | "article">): AnswerCheck {
  const expected = word.article ? `${word.article} ${word.german}` : word.german;
  const given = normalizeGerman(input);
  const bare = normalizeGerman(word.german);
  const full = normalizeGerman(expected);
  const result = (verdict: AnswerVerdict): AnswerCheck => ({
    verdict,
    isCorrect: verdict === "correct" || verdict === "typo",
    expected,
  });

  if (given === "") return result("wrong");

  // Exact: with or without the article.
  if (given === full || given === bare) return result("correct");

  // Split off an article the learner typed, e.g. "die apfel" → "die" + "apfel".
  const [first, ...rest] = given.split(" ");
  const typedArticle = word.article && ARTICLES.some((a) => a === first) && rest.length > 0 ? first : null;
  const typedNoun = typedArticle ? rest.join(" ") : given;
  const nounIsClose = editDistance(typedNoun, bare) <= allowedTypos(bare.length);

  if (typedArticle && typedArticle !== word.article && nounIsClose) return result("wrong-article");
  if (nounIsClose) return result("typo");
  return result("wrong");
}

/** Best first. */
const VERDICT_ORDER: AnswerVerdict[] = ["correct", "typo", "wrong-article", "wrong"];

/**
 * Checks an English → German answer: the word itself or one of its synonyms. The best match counts.
 * `vocabulary`: all words of the app. Typing a different word from it is a mistake, not a typo
 * ("Butter" for "Mutter", "verheiratet" for "unverheiratet").
 */
export function checkTranslation(
  input: string,
  word: Pick<GermanWord, "german" | "article" | "synonyms">,
  vocabulary: Pick<GermanWord, "german">[],
): AnswerCheck {
  let best = checkGermanAnswer(input, word);
  const taughtWord = best.expected;
  for (const synonym of word.synonyms ?? []) {
    const article = word.article && ARTICLES.find((a) => synonym.startsWith(`${a} `));
    const check = checkGermanAnswer(
      input,
      article ? { german: synonym.slice(article.length + 1), article } : { german: synonym, article: null },
    );
    if (VERDICT_ORDER.indexOf(check.verdict) < VERDICT_ORDER.indexOf(best.verdict)) best = { ...check, taughtWord };
  }
  if (best.verdict === "typo") {
    const typed = normalizeGerman(input).replace(/^(der|die|das) /, "");
    if (vocabulary.some((other) => normalizeGerman(other.german) === typed))
      return { verdict: "wrong", isCorrect: false, expected: taughtWord };
  }
  return best;
}
