import type { LearningModule } from "../types.ts";
import FlashcardsPage from "./FlashcardsPage.tsx";

/** Flashcards with spaced repetition (Leitner system, see src/core/srs). */
export const flashcardsModule: LearningModule = {
  id: "flashcards",
  title: "Flashcards",
  description: "**Flip cards** and rate yourself. Words come back **right before you'd forget them**.",
  keywords: "vocabulary vocab words cards karteikarten vokabeln learn",
  icon: "🃏",
  color: "#ff8a00",
  route: "/flashcards",
  component: FlashcardsPage,
  courses: ["de", "en", "sv"],
  enabled: true,
};
