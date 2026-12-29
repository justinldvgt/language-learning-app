import type { LearningModule } from "../types.ts";
import TypeAnswerPage from "./TypeAnswerPage.tsx";

/** See the English, type the German. Uses the shared answer checking in src/core/answers.ts. */
export const typeTheAnswerModule: LearningModule = {
  id: "type-the-answer",
  title: "Type the answer",
  navTitle: "Typing",
  description: "See the English and **type the German** word. Small typos are forgiven.",
  keywords: "writing spelling vocabulary words translate schreiben",
  icon: "⌨️",
  color: "#8b3dff",
  route: "/type-the-answer",
  component: TypeAnswerPage,
  courses: ["de", "en", "sv"],
  inEnglishCourse: {
    description: "See the German and **type the English** word. Small typos are forgiven.",
  },
  inSwedishCourse: {
    description: "See the English and **type the Swedish** word. Small typos are forgiven.",
  },
  enabled: true,
};
