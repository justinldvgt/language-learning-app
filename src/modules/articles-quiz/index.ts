import type { LearningModule } from "../types.ts";
import ArticlesQuizPage from "./ArticlesQuizPage.tsx";

/** der/die/das practice with nouns from all topics. */
export const articlesQuizModule: LearningModule = {
  id: "articles-quiz",
  title: "der, die, das",
  description: "Pick the **right article** for each noun. Mistakes come back until they stick.",
  keywords: "articles gender nouns artikel der die das",
  icon: "🎯",
  color: "#1f6bff",
  route: "/articles-quiz",
  component: ArticlesQuizPage,
  courses: ["de"],
  enabled: true,
};
