/**
 * Picks the wrong answer options ("distractors") for a multiple-choice question.
 * Good distractors are similar (same word type, ideally same topic) so the
 * question isn't too easy, but never mean the same thing as the right answer.
 */
import type { Word } from "./content/index.ts";
import { shuffle } from "./random.ts";
import { bareText, isGermanWord } from "./words.ts";

/** The single meanings in an English field: "friend (male) / boyfriend" → ["friend", "boyfriend"]. */
function meanings(english: string): string[] {
  return english
    .toLowerCase()
    .split("/")
    .map((part) => part.replace(/\(.*?\)/g, "").replace(/^to /, "").trim())
    .filter(Boolean);
}

/** True if the two words could both be a correct answer. */
function overlaps(a: Word, b: Word): boolean {
  const all = (w: Word) => [bareText(w), ...(w.synonyms ?? [])].map((text) => text.toLowerCase().replace(isGermanWord(w) ? /^(der|die|das) / : /^(en|ett) /, ""));
  const textsB = all(b);
  if (all(a).some((text) => textsB.includes(text))) return true;
  const english = (w: Word) => meanings([w.english, ...((isGermanWord(w) && w.englishSynonyms) || [])].join("/"));
  const other = english(b);
  return english(a).some((meaning) => other.includes(meaning));
}

export function pickDistractors(word: Word, pool: Word[], count = 3): Word[] {
  const candidates = pool.filter((other) => other.key !== word.key && !overlaps(word, other));

  // Best first: same type + same topic, then same type, then anything.
  const tiers = [
    candidates.filter((w) => w.type === word.type && w.topicId === word.topicId),
    candidates.filter((w) => w.type === word.type && w.topicId !== word.topicId),
    candidates.filter((w) => w.type !== word.type),
  ];

  const picked: Word[] = [];
  for (const tier of tiers) {
    for (const candidate of shuffle(tier)) {
      if (picked.length === count) return picked;
      // Distractors must not overlap with each other either.
      if (!picked.some((p) => overlaps(p, candidate))) picked.push(candidate);
    }
  }
  return picked;
}
