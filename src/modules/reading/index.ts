import type { LearningModule } from "../types.ts";
import ReadingPage from "./ReadingPage.tsx";

/** Reading: short texts with a glossary and three questions in the language the learner already speaks. */
export const readingModule: LearningModule = {
  id: "reading",
  title: "Reading",
  description: "**Short German texts** that get a little harder each time. Read, then answer three questions.",
  keywords: "texts stories read lesen",
  icon: "📰",
  color: "#b0651d",
  route: "/reading",
  component: ReadingPage,
  inEnglishCourse: {
    description: "**Short English texts** that get a little harder each time. Read, then answer three questions.",
    keywords: "texts stories read lesen texte geschichten",
  },
  enabled: true,
};
