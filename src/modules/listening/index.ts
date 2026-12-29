import type { LearningModule } from "../types.ts";
import ListeningPage from "./ListeningPage.tsx";

/** Listening: hear a whole sentence and type it. (Single words: "Listen & speak".) */
export const listeningModule: LearningModule = {
  id: "listening",
  title: "Listening",
  description: "**Hear a German sentence** and type what you hear, at normal speed or slowly.",
  keywords: "dictation audio hearing sentences hören",
  icon: "👂",
  color: "#7a9a00",
  route: "/listening",
  component: ListeningPage,
  courses: ["de", "en"],
  inEnglishCourse: {
    description: "**Hear an English sentence** and type what you hear, at normal speed or slowly.",
    keywords: "dictation audio hearing sentences hören diktat",
  },
  enabled: true,
};
