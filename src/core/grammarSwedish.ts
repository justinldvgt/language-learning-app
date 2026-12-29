/** Very short grammar notes for the Swedish course, shown after answering (see grammar.ts). */
import type { SwedishWord } from "./content/types.ts";
import type { Mistake } from "./grammar.ts";
import { t } from "./i18n/index.ts";

/** Endings that (almost) always belong to "en" words. A test checks them against all Swedish words. */
const EN_ENDINGS = ["ning", "het", "tion"];

/** The ending that tells the article, e.g. "het" for "möjlighet", or undefined. */
export const articleEnding = (word: Pick<SwedishWord, "swedish">): string | undefined =>
  EN_ENDINGS.find((ending) => word.swedish.endsWith(ending));

export function getSwedishNotes(word: SwedishWord, mistake?: Mistake): string[] {
  const notes: string[] = [];
  if (mistake === "spelling" && /[åäö]/i.test(word.swedish)) {
    notes.push(t("Watch å, ä and ö: they are letters of their own, not a or o with decoration."));
  }
  if (word.type === "noun") {
    const ending = articleEnding(word);
    if (ending && word.article === "en") notes.push(t("Nouns ending in -{ending} are en words.", { ending }));
    else if (mistake === "article") notes.push(t("Most Swedish nouns are en words, but there is rarely a rule. Learn each noun with its article."));
    if (word.definite && word.definite !== word.swedish) {
      notes.push(t("“The” goes at the end: {word} → {definite}.", { word: `${word.article} ${word.swedish}`, definite: word.definite }));
    }
  }
  return notes.slice(0, 2);
}
