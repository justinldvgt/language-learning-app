import type { LearningModule } from "../types.ts";
import MistakesPage from "./MistakesPage.tsx";

/** Mistakes deck: flashcards made automatically from wrong answers in all modes. */
export const mistakesModule: LearningModule = {
  id: "mistakes",
  title: "Mistakes deck",
  navTitle: "Mistakes",
  description: "Words you got wrong, **collected as flashcards**. They stay until you **know them again**.",
  keywords: "wrong errors review repeat fehler wiederholen",
  icon: "🔁",
  color: "#e0357a",
  route: "/mistakes",
  component: MistakesPage,
  courses: ["de", "en", "sv"],
  enabled: true,
};
