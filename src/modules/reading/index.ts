import type { LearningModule } from "../types.ts";
import ReadingPage from "./ReadingPage.tsx";

/** Reading: short German texts with a glossary and three questions in English. */
export const readingModule: LearningModule = {
  id: "reading",
  title: "Reading",
  description: "**Short German texts** that get a little harder each time. Read, then answer three questions.",
  keywords: "texts stories read lesen",
  icon: "📰",
  color: "#b0651d",
  route: "/reading",
  component: ReadingPage,
  courses: ["de"],
  enabled: true,
};
