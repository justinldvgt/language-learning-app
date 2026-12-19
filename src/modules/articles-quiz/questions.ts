/** Settings for the articles quiz. Question picking and stats live in src/core/quizStats.ts. */
import type { Article } from "../../core/content/index.ts";

/** Where this module saves its per-word results. */
export const STATS_KEY = "articles-quiz:stats";

/** The three answer buttons, in the usual order. */
export const ARTICLES: Article[] = ["der", "die", "das"];
