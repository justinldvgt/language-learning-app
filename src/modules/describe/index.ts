import type { LearningModule } from "../types.ts";
import DescribePage from "./DescribePage.tsx";

/** Describe the picture: write 2–3 sentences about a picture, get corrections and a sample solution. */
export const describeModule: LearningModule = {
  id: "describe",
  title: "Describe the picture",
  navTitle: "Describe",
  description: "Look at a picture and describe it in **2–3 German sentences**. Get corrections (articles, spelling, capitals) and see a possible solution.",
  keywords: "write writing image photo bild schreiben sentences",
  icon: "🖼️",
  color: "#ff5a2b",
  route: "/describe",
  component: DescribePage,
  courses: ["de", "en"],
  inEnglishCourse: {
    description: "Look at a picture and describe it in **2–3 English sentences**. Get corrections (articles, verbs, spelling) and see a possible solution.",
    keywords: "write writing image photo bild schreiben sentences sätze",
  },
  enabled: true,
};
