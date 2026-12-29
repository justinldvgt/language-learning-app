import type { LearningModule } from "../types.ts";
import ListenSpeakPage from "./ListenSpeakPage.tsx";

/** Listen & speak: dictation (text to speech), pronunciation (speech to text) and a hands-free audio lesson. */
export const listenSpeakModule: LearningModule = {
  id: "listen-speak",
  title: "Listen & speak",
  navTitle: "Listen & speak",
  description: "**Hear German** and type it, say words and get a **pronunciation score**, or play a hands-free 5-minute audio lesson.",
  keywords: "dictation pronunciation speaking microphone voice audio sprechen podcast",
  icon: "🎧",
  color: "#00b4e0",
  route: "/listen-speak",
  component: ListenSpeakPage,
  courses: ["de", "en", "sv"],
  inEnglishCourse: {
    description: "**Hear English** and type it, say words and get a **pronunciation score**, or play a hands-free 5-minute audio lesson.",
  },
  inSwedishCourse: {
    description: "**Hear Swedish** and type it, say words and get a **pronunciation score**, or play a hands-free 5-minute audio lesson.",
  },
  enabled: true,
};
