import type { LearningModule } from "../types.ts";
import MultipleChoicePage from "./MultipleChoicePage.tsx";

/** Pick the right meaning out of four, in both directions. */
export const multipleChoiceModule: LearningModule = {
  id: "multiple-choice",
  title: "Multiple choice",
  description: "Choose the **right translation** out of four options, in either direction.",
  keywords: "quiz vocabulary words translate options",
  icon: "✅",
  color: "#00b86b",
  route: "/multiple-choice",
  component: MultipleChoicePage,
  courses: ["de", "en", "sv"],
  enabled: true,
};
