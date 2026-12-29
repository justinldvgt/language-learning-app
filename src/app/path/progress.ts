import { getBest } from "../../core/bestResults.ts";
import { getTopic } from "../../core/content/index.ts";
import { toDayKey } from "../../core/dates.ts";
import { getLearnedCheck } from "../../core/learned.ts";
import { getDone } from "../../core/suggestion.ts";
import { BEST_KEY as GRAMMAR_BEST } from "../../modules/grammar/progress.ts";
import { BEST_KEY as TEXTS_BEST } from "../../modules/reading/progress.ts";
import { DONE_KEY as CHATS_DONE } from "../../modules/tutor/suggestion.ts";
import { getStepProgress, type Path, type StepProgress } from "./steps.ts";

/** The learner's progress in every step of a path, read fresh from storage. */
export function getPathProgress(path: Path): StepProgress[] {
  const isLearned = getLearnedCheck(toDayKey());
  const grammar = getBest(GRAMMAR_BEST);
  const texts = getBest(TEXTS_BEST);
  const chats = getDone(CHATS_DONE);
  return path.steps.map((step) => {
    const wordKeys = (getTopic(step.topicId)?.words ?? []).map((word) => word.key);
    return getStepProgress(step, { wordKeys, isLearned, grammar, texts, chats });
  });
}
