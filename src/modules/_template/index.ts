import type { LearningModule } from "../types.ts";
import TemplatePage from "./TemplatePage.tsx";

/**
 * Template module: a copyable starting point for new learning modes.
 * See docs/ADDING_A_MODULE.md for the step-by-step guide.
 */
export const templateModule: LearningModule = {
  id: "template",
  title: "Template",
  description: "An example module to copy when building a new learning mode.",
  icon: "🧩",
  color: "#64748b",
  route: "/template",
  component: TemplatePage,
  courses: ["de", "en", "sv"],
  // Only visible while developing locally (npm run dev), hidden in the live app.
  enabled: import.meta.env.DEV,
};
