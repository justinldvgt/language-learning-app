import type { LearningModule } from "../types.ts";
import IrregularVerbsPage from "./IrregularVerbsPage.tsx";

/** go, went, gone: a table to learn from and a quiz. Only in the English course. */
export const irregularVerbsModule: LearningModule = {
  id: "irregular-verbs",
  title: "Irregular verbs",
  description: "*go, went, gone:* learn the **most common irregular verbs** and fill the gaps.",
  keywords: "past participle simple perfect vergangenheit unregelmäßige verben",
  icon: "🔀",
  color: "#1f6bff",
  route: "/irregular-verbs",
  component: IrregularVerbsPage,
  courses: ["en"],
  enabled: true,
};
