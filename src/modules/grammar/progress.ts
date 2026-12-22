/** The rules for a grammar round. The best results are saved with core/bestResults.ts. */
import { shareOf, type Result } from "../../core/bestResults.ts";

export const QUESTIONS_PER_ROUND = 6;
/** Share of correct answers needed to pass a topic. */
export const PASS_SHARE = 0.8;
export const BEST_KEY = "grammar:best";
/** Which topics were finished, and when last (for the daily suggestion). */
export const DONE_KEY = "grammar:done";

export function isPassed(result: Result | undefined): boolean {
  return result !== undefined && shareOf(result) >= PASS_SHARE;
}
