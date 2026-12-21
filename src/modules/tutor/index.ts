import type { LearningModule } from "../types.ts";
import TutorPage from "./TutorPage.tsx";

/**
 * Tutor: short guided conversations for beginners (order a coffee, ask for the bathroom, …).
 * Step 1 of the AI tutor plan: hand-written scenes, no AI, free and offline.
 */
export const tutorModule: LearningModule = {
  id: "tutor",
  title: "Tutor chat",
  navTitle: "Tutor",
  description: "Practise **real situations** in short guided chats: reply chips, tap any word to translate, “Rescue me” and gentle tips.",
  icon: "💬",
  color: "#ff3d8b",
  route: "/tutor",
  component: TutorPage,
  enabled: true,
};
