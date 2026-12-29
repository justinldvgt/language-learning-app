import { getBest } from "../../core/bestResults.ts";
import { toDayKey } from "../../core/dates.ts";
import { getLevelFilter } from "../../core/settings.ts";
import { getDone, pickForToday } from "../../core/suggestion.ts";
import { BEST_KEY, DONE_KEY, isPassed } from "./progress.ts";
import { getGrammarTopics } from "./courseTopics.ts";

/** Today's grammar topic: one that isn't passed yet, if there is one. */
export function getTopicOfDay() {
  const best = getBest(BEST_KEY);
  return pickForToday(getGrammarTopics(), getDone(DONE_KEY), {
    today: toDayKey(),
    levels: getLevelFilter("grammar"),
    isPassed: (id) => isPassed(best[id]),
  });
}
