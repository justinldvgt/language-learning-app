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
  courses: ["de"],
  enabled: true,
};
