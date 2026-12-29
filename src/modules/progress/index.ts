import type { LearningModule } from "../types.ts";
import ProgressPage from "./ProgressPage.tsx";

/** Progress dashboard: daily goal, streak, practice time, improvement, words learned, mistakes. */
export const progressModule: LearningModule = {
  id: "progress",
  title: "Progress",
  description: "**Daily goal, streak**, practice time, improvement over time and your most common mistakes.",
  keywords: "statistics stats xp level streak badges fortschritt",
  icon: "📈",
  color: "#4f46ff",
  route: "/progress",
  component: ProgressPage,
  courses: ["de", "en", "sv"],
  enabled: true,
};
