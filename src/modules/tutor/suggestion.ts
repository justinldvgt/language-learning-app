import { toDayKey } from "../../core/dates.ts";
import { getLevelFilter } from "../../core/settings.ts";
import { getDone, pickForToday } from "../../core/suggestion.ts";
import { getScenarios } from "./courseScenarios.ts";

export const DONE_KEY = "tutor:done";

/** Today's chat: one that wasn't done yet, or the one done longest ago. */
export function getScenarioOfDay() {
  return pickForToday(getScenarios(), getDone(DONE_KEY), { today: toDayKey(), levels: getLevelFilter("tutor") });
}
