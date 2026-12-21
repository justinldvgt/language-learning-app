import type { LearningModule } from "../types.ts";
import GrammarPage from "./GrammarPage.tsx";

/** Grammar: foundation topics, each with the rule, examples and a short exercise. */
export const grammarModule: LearningModule = {
  id: "grammar",
  title: "Grammar",
  description: "The **foundations of German**, topic by topic: a short rule, examples and an exercise.",
  icon: "🧩",
  color: "#e6007a",
  route: "/grammar",
  component: GrammarPage,
  enabled: true,
};
