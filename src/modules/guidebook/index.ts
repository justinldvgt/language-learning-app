import type { LearningModule } from "../types.ts";
import GuidebookPage from "./GuidebookPage.tsx";

/** Guidebook: short grammar and pronunciation chapters with examples to listen to. */
export const guidebookModule: LearningModule = {
  id: "guidebook",
  title: "Guidebook",
  description: "Bite-sized **grammar and pronunciation** notes: word order, verb endings, *der/den, ä/ö/ü, ch* and more.",
  keywords: "rules explanations umlaut verbs grammatik aussprache",
  icon: "📖",
  color: "#00a896",
  route: "/guidebook",
  component: GuidebookPage,
  courses: ["de", "en", "sv"],
  inEnglishCourse: {
    description: "Bite-sized **grammar and pronunciation** notes: tenses, prepositions, false friends, *th, w/v* and more.",
    keywords: "rules explanations verbs prepositions grammatik aussprache falsche freunde zeiten",
  },
  inSwedishCourse: {
    description: "Bite-sized **grammar and pronunciation** notes: plurals, verb groups, *hem/hemma*, the *sj* sound and more.",
    keywords: "rules explanations verbs prepositions pronunciation grammatik aussprache falsche freunde",
  },
  enabled: true,
};
