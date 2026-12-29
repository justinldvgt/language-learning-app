/**
 * Checks typed Swedish answers, as kindly as answers.ts does for German:
 * - Case, extra spaces and punctuation don't matter; "en", "ett" and "att" are optional.
 * - Missing å, ä or ö never counts as wrong, but the right spelling is shown.
 * - A wrong article (en/ett) is pointed out; small typos are accepted.
 */
import { allowedTypos, editDistance, type AnswerCheck, type AnswerVerdict } from "./answers.ts";
import type { SwedishEntry } from "./content/types.ts";

type SwedishAnswer = Pick<SwedishEntry, "swedish" | "article" | "type">;

/** "Att ansöka!" → "att ansöka" */
function normalizeSwedish(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[.,!?;:"”…–—-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Without the special letters: "återhämta" → "aterhamta". */
const withoutDots = (text: string) => text.replace(/[åä]/g, "a").replace(/ö/g, "o").replace(/é/g, "e");

/** For comparing whole sentences: like normalizeSwedish, and å, ä, ö count as a and o. */
export const foldSwedish = (text: string) => withoutDots(normalizeSwedish(text));

/** "en lön", "att ansöka", "eftersom": the word with its article, verbs with "att". */
export function swedishText(word: SwedishAnswer): string {
  if (word.article) return `${word.article} ${word.swedish}`;
  return word.type === "verb" ? `att ${word.swedish}` : word.swedish;
}

/** Splits off "en" / "ett" before a noun, or "att" before a verb. */
function splitPrefix(given: string, type: SwedishAnswer["type"]): { prefix: string | null; rest: string } {
  const pattern = type === "noun" ? /^(en|ett) (.+)$/ : type === "verb" ? /^(att) (.+)$/ : null;
  const match = pattern && given.match(pattern);
  return match ? { prefix: match[1], rest: match[2] } : { prefix: null, rest: given };
}

/** Checks a typed answer against exactly this word. Use it for dictation. */
export function checkSwedishAnswer(input: string, word: SwedishAnswer): AnswerCheck {
  const { prefix, rest } = splitPrefix(normalizeSwedish(input), word.type);
  const right = normalizeSwedish(word.swedish);
  const result = (verdict: AnswerVerdict): AnswerCheck => ({
    verdict,
    isCorrect: verdict === "correct" || verdict === "typo",
    expected: swedishText(word),
  });

  if (rest === "") return result("wrong");
  const isClose = editDistance(withoutDots(rest), withoutDots(right)) <= allowedTypos(right.length);
  if (!isClose) return result("wrong");
  if (word.article && prefix && prefix !== word.article) return result("wrong-article");
  return result(rest === right ? "correct" : "typo");
}

/** Best first. */
const VERDICT_ORDER: AnswerVerdict[] = ["correct", "typo", "wrong-article", "wrong"];

/**
 * Checks an English → Swedish answer: the word itself or one of its synonyms. The best match counts.
 * `vocabulary`: all Swedish words of the app. Typing a different word from it is a mistake, not a typo.
 */
export function checkSwedishTranslation(
  input: string,
  word: SwedishAnswer & Pick<SwedishEntry, "synonyms">,
  vocabulary: Pick<SwedishEntry, "swedish">[],
): AnswerCheck {
  let best = checkSwedishAnswer(input, word);
  const taughtWord = best.expected;
  for (const synonym of word.synonyms ?? []) {
    // Synonyms of nouns are written with their article: "ett jobb".
    const match = word.type === "noun" ? synonym.match(/^(en|ett) (.+)$/) : null;
    const check = checkSwedishAnswer(input, {
      swedish: match ? match[2] : synonym,
      article: match ? (match[1] as "en" | "ett") : null,
      type: word.type,
    });
    if (VERDICT_ORDER.indexOf(check.verdict) < VERDICT_ORDER.indexOf(best.verdict)) best = { ...check, taughtWord };
  }
  if (best.verdict === "typo") {
    const typed = splitPrefix(normalizeSwedish(input), word.type).rest;
    if (vocabulary.some((other) => normalizeSwedish(other.swedish) === typed))
      return { verdict: "wrong", isCorrect: false, expected: taughtWord };
  }
  return best;
}
