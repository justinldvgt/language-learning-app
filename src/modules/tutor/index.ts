import type { LearningModule } from "../types.ts";
import { getScenarioOfDay } from "./suggestion.ts";
import TutorPage from "./TutorPage.tsx";

/**
 * Tutor: short guided conversations (order a coffee, ask for the bathroom, …; Swedish: conversations at work).
 * Step 1 of the AI tutor plan: hand-written scenes, no AI, free and offline.
 */
export const tutorModule: LearningModule = {
  id: "tutor",
  title: "Tutor chat",
  navTitle: "Tutor",
  description: "Practise **real situations** in short guided chats: reply chips, tap any word to translate, “Rescue me” and gentle tips.",
  keywords: "conversation dialogue roleplay talk speaking ai coffee gespräch",
  icon: "💬",
  color: "#ff3d8b",
  route: "/tutor",
  component: TutorPage,
  courses: ["de", "en", "sv"],
  inSwedishCourse: { keywords: "conversation dialogue roleplay talk speaking work job interview phone meeting fika gespräch beruf vorstellungsgespräch telefon" },
  getSuggestion: () => {
    const scenario = getScenarioOfDay();
    return scenario && { title: scenario.title, route: `/tutor?scene=${scenario.id}` };
  },
  enabled: true,
};
