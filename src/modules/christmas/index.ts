import type { LearningModule } from "../types.ts";
import ChristmasPage from "./ChristmasPage.tsx";
import { isChristmasSeason } from "./season.ts";

/**
 * Christmas special: Christmas words, practised with a mix of all exercise types.
 * Seasonal: only visible from 25 November to 6 January (always while developing locally).
 */
export const christmasModule: LearningModule = {
  id: "christmas",
  title: "Christmas special",
  navTitle: "Christmas",
  description: "*Weihnachten!* Christmas words in a **random mix** of flashcards, der/die/das, multiple choice and typing.",
  keywords: "xmas holiday weihnachten",
  icon: "🎄",
  color: "#e5152f",
  route: "/christmas",
  component: ChristmasPage,
  inEnglishCourse: {
    description: "*Merry Christmas!* Christmas words in a **random mix** of flashcards, multiple choice and typing.",
  },
  enabled: isChristmasSeason() || import.meta.env.DEV,
};
