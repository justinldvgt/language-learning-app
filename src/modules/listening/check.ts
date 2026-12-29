/** Compares what the learner typed with the spoken sentence, and picks the next sentence. Pure and tested. */
import { normalizeGerman } from "../../core/answers.ts";
import { foldSwedish } from "../../core/answersSwedish.ts";
import { expandShortForms } from "../../core/answersEnglish.ts";
import type { Level } from "../../core/content/types.ts";
import type { Course } from "../../core/course.ts";
import type { Sentence } from "./sentences.ts";

/** From this share of right words on, a sentence counts as understood. */
export const PASS_PERCENT = 80;

const NUMBERS = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];

const ENGLISH_NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

/** "I'm here at 6!" → ["i", "am", "here", "at", "six"]: short and long forms are the same, they sound almost alike. */
function toEnglishWords(text: string): string[] {
  return expandShortForms(text)
    .toLowerCase()
    .replace(/\d+/g, (digits) => ENGLISH_NUMBERS[Number(digits)] ?? digits)
    .replace(/\bo[' ]clock\b/g, "oclock")
    .replace(/'/g, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

const SWEDISH_NUMBERS = ["noll", "ett", "två", "tre", "fyra", "fem", "sex", "sju", "åtta", "nio", "tio", "elva", "tolv"];
/** Words that sound the same: "de" and "dem" are both spoken "dom". */
const SWEDISH_SOUNDS: Record<string, string> = { de: "dom", dem: "dom", mej: "mig", dej: "dig", sej: "sig" };

/** Spelling variants don't matter: "idag" = "i dag", a = å/ä, o = ö, 7 = sju. */
function toSwedishWords(text: string): string[] {
  return foldSwedish(text.replace(/\d+/g, (digits) => SWEDISH_NUMBERS[Number(digits)] ?? digits))
    .replace(/\bi(dag|morgon|gar|kvall|natt|stallet)\b/g, "i $1")
    .split(" ")
    .filter(Boolean)
    .map((word) => SWEDISH_SOUNDS[word] ?? word);
}

/** "Um 7 Uhr!" → ["um", "sieben", "uhr"]: capitals, punctuation, ae/ä and digits don't matter. */
function toWords(text: string, course: Course): string[] {
  if (course === "sv") return toSwedishWords(text);
  if (course === "en") return toEnglishWords(text);
  const withoutDigits = text.replace(/\d+/g, (digits) => NUMBERS[Number(digits)] ?? digits);
  return normalizeGerman(withoutDigits).split(" ").filter(Boolean);
}

export type ListeningCheck = {
  /** The words of the sentence, as written, and whether the learner got them. */
  words: { text: string; right: boolean }[];
  percent: number;
  passed: boolean;
};

export function checkSentence(typed: string, sentence: string, course: Course = "de"): ListeningCheck {
  const shown = sentence.split(" ");
  // One shown word can be two spoken ones: "I'm" = "i", "am". `owner` = the shown word each one belongs to.
  const parts = shown.map((word) => toWords(word, course));
  const target = parts.flat();
  const owner = parts.flatMap((words, i) => words.map(() => i));
  const given = toWords(typed, course);

  // best[i][j] = most words in the same order in target[i…] and given[j…]
  // (so one missing word doesn't make all following words wrong).
  const best = Array.from({ length: target.length + 1 }, () => new Array<number>(given.length + 1).fill(0));
  for (let i = target.length - 1; i >= 0; i--)
    for (let j = given.length - 1; j >= 0; j--)
      best[i][j] = target[i] === given[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);

  const right = target.map(() => false);
  for (let i = 0, j = 0; i < target.length && j < given.length; ) {
    if (target[i] === given[j]) {
      right[i] = true;
      i++;
      j++;
    } else if (best[i + 1][j] >= best[i][j + 1]) i++;
    else j++;
  }
  // Extra words count as mistakes too.
  const percent = Math.round((best[0][0] / Math.max(target.length, given.length)) * 100);
  return { words: shown.map((text, i) => ({ text, right: right.every((r, k) => r || owner[k] !== i) })), percent, passed: percent >= PASS_PERCENT };
}

/** Per sentence: the best result, and when it was last played (milliseconds). */
export type ListeningStats = Record<string, { best: number; at: number }>;

export const isUnderstood = (stats: ListeningStats, id: string) => (stats[id]?.best ?? 0) >= PASS_PERCENT;

/** Next: the learner's level first, then not understood yet, then never or longest ago, then list order. */
export function pickSentence(sentences: Sentence[], stats: ListeningStats, levels: Level[], currentId?: string): Sentence {
  const rank = (s: Sentence) => (levels.includes(s.level) ? 0 : 2) + (isUnderstood(stats, s.id) ? 1 : 0);
  const at = (s: Sentence) => stats[s.id]?.at ?? 0;
  return sentences.filter((s) => s.id !== currentId).sort((a, b) => rank(a) - rank(b) || at(a) - at(b))[0];
}
