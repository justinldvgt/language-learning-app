import { getBest } from "../../core/bestResults.ts";
import { getTopic } from "../../core/content/index.ts";
import { toDayKey } from "../../core/dates.ts";
import { getLearnedCheck } from "../../core/learned.ts";
import { getLevelFilter } from "../../core/settings.ts";
import { getDone } from "../../core/suggestion.ts";
import { BEST_KEY as GRAMMAR_BEST } from "../../modules/grammar/progress.ts";
import { BEST_KEY as TEXTS_BEST } from "../../modules/reading/progress.ts";
import { DONE_KEY as CHATS_DONE } from "../../modules/tutor/suggestion.ts";
import { currentStep, getStepProgress, getWordsNeeded, type Path, type StepProgress } from "./steps.ts";

/** The learner's progress in every step of a path, read fresh from storage. */
export function getPathProgress(path: Path): StepProgress[] {
  const isLearned = getLearnedCheck(toDayKey());
  const grammar = getBest(GRAMMAR_BEST);
  const texts = getBest(TEXTS_BEST);
  const chats = getDone(CHATS_DONE);
  const levels = getLevelFilter();
  return path.steps.map((step) => {
    const words = getTopic(step.topicId)?.words ?? [];
    const wordKeys = words.map((word) => word.key);
    const wordsNeeded = getWordsNeeded(words.length, words.filter((word) => levels.includes(word.level)).length, path.maxWords);
    return getStepProgress(step, { wordKeys, isLearned, grammar, texts, chats, wordsNeeded });
  });
}

/** Index of the step to do next, or -1 when the path is done. Learners who practise A2 but not A1 skip the first steps. */
export function getNextStep(path: Path, progress: StepProgress[]): number {
  const levels = getLevelFilter();
  return currentStep(progress, levels.includes("A2") && !levels.includes("A1") ? path.a2Start : 0);
}
