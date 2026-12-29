import type { LearningModule } from "../types.ts";
import MyExercisesPage from "./MyExercisesPage.tsx";

/** My exercises: the learner makes their own word lists and practises them (mixed exercise types). */
export const myExercisesModule: LearningModule = {
  id: "my-exercises",
  title: "My exercises",
  description: "Make **your own word lists**, e.g. from your German class, and practise them with every exercise type.",
  keywords: "custom own words vocabulary create lists add",
  icon: "✏️",
  color: "#c02bff",
  route: "/my-exercises",
  component: MyExercisesPage,
  courses: ["de", "en"],
  inEnglishCourse: {
    description: "Make **your own word lists**, e.g. from your English class, and practise them with every exercise type.",
  },
  enabled: true,
};
