/**
 * Grammar hints: common patterns that help guess a noun's gender.
 * A hint is only shown when it matches the word's real article,
 * so learners never see a "rule" that is wrong for the word in front of them.
 */
import type { Word } from "../../core/content/index.ts";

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
