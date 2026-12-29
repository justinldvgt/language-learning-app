import type { LearningModule } from "../types.ts";
import ListeningPage from "./ListeningPage.tsx";

/** Listening: hear a whole sentence and type it, or (English and Swedish) answer questions about a spoken text. (Single words: "Listen & speak".) */
export const listeningModule: LearningModule = {
  id: "listening",
  title: "Listening",
  description: "**Hear a German sentence** and type what you hear, at normal speed or slowly.",
  keywords: "dictation audio hearing sentences hören",
  icon: "👂",
  color: "#7a9a00",
  route: "/listening",
  component: ListeningPage,
  courses: ["de", "en", "sv"],
  inEnglishCourse: {
    description: "**Hear English:** type a sentence, or listen to a short text and answer three questions.",
    keywords: "dictation audio hearing sentences hören diktat",
  },
  inSwedishCourse: {
    description: "**Hear Swedish:** type a sentence, or listen to a short text and answer three questions.",
    keywords: "dictation audio hearing sentences podcast comprehension hören hörverstehen diktat",
  },
  enabled: true,
};
