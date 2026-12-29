/**
 * Builds the LevelFit for difficulty.ts from what's saved in this browser:
 * word progress (all modes), flashcard progress, the level test result.
 *
 *   const round = fitWords(candidates, 10, getLevelFit());
 */
import { getAllWords, type Level, type Word } from "./content/index.ts";
import { getCourse } from "./course.ts";
import { toDayKey } from "./dates.ts";
import { computeA2Share, type LevelFit } from "./difficulty.ts";
import { refreshLevel } from "./levels.ts";
import { getPlacementResult } from "./placement.ts";
import { shuffle } from "./random.ts";
import { getLevelFilter } from "./settings.ts";
import { getAllCardStates, isLearned as isCardLearned } from "./srs/index.ts";
import { getWordProgress, isWordLearned } from "./wordProgress.ts";

/** Words of the level below that come back now and then (English, only B1/B2 switched on), in random order. */
export function getRefreshWords(): Word[] {
  const level = refreshLevel(getLevelFilter(), getCourse());
  return level ? shuffle(getAllWords().filter((word) => word.level === level)) : [];
}

/** `levels`: the levels of the module, if it has its own. */
export function getLevelFit(levels: Level[] = getLevelFilter()): LevelFit {
  const progress = getWordProgress(toDayKey());
  const cards = getAllCardStates();
  const isLearned = (key: string) => isWordLearned(progress[key]) || isCardLearned(cards[key]);

  const [base] = levels;
  const a1Words = getAllWords().filter((w) => w.level === base);
  const a1Ratio = a1Words.length ? a1Words.filter((w) => isLearned(w.key)).length / a1Words.length : 0;
  // The level test only says something about the start with A1.
  return { isLearned, base, a2Share: computeA2Share(a1Ratio, base === "A1" ? (getPlacementResult()?.a1 ?? null) : null) };
}
