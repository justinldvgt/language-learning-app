import { getCourse, type Course } from "../core/course.ts";
import { forCourse, inAppLanguage, type LearningModule } from "./types.ts";
import { templateModule } from "./_template/index.ts";
import { christmasModule } from "./christmas/index.ts";
import { flashcardsModule } from "./flashcards/index.ts";
import { mistakesModule } from "./mistakes/index.ts";
import { irregularVerbsModule } from "./irregular-verbs/index.ts";
import { articlesQuizModule } from "./articles-quiz/index.ts";
import { multipleChoiceModule } from "./multiple-choice/index.ts";
import { typeTheAnswerModule } from "./type-the-answer/index.ts";
import { grammarModule } from "./grammar/index.ts";
import { readingModule } from "./reading/index.ts";
import { guidebookModule } from "./guidebook/index.ts";
import { listeningModule } from "./listening/index.ts";
import { listenSpeakModule } from "./listen-speak/index.ts";
import { tutorModule } from "./tutor/index.ts";
import { describeModule } from "./describe/index.ts";
import { myExercisesModule } from "./my-exercises/index.ts";
import { progressModule } from "./progress/index.ts";
import { settingsModule } from "./settings/index.ts";

/**
 * THE list of all learning modules.
 * The home screen, the navigation and the routes are all generated from it.
 * To add a module: create its folder, import it here and add it to the array.
 * The order here is the order on the home screen.
 */
export const modules: LearningModule[] = [
  christmasModule, // seasonal: only shown around Christmas
  flashcardsModule,
  mistakesModule,
  grammarModule,
  readingModule,
  articlesQuizModule,
  irregularVerbsModule,
  multipleChoiceModule,
  typeTheAnswerModule,
  listeningModule,
  listenSpeakModule,
  tutorModule,
  describeModule,
  myExercisesModule,
  guidebookModule,
  progressModule,
  settingsModule,
  templateModule,
];

const isInCourse = (module: LearningModule, course: Course) => module.enabled && (module.courses ?? [course]).includes(course);

/** The modules of the current course that are switched on (enabled: true), with that course's texts in the app language. */
export function getModules(course: Course = getCourse()): LearningModule[] {
  return modules.filter((module) => isInCourse(module, course)).map((module) => inAppLanguage(forCourse(module, course)));
}

/** Modules that only the other course has so far. */
export function getMissingModules(course: Course = getCourse()): LearningModule[] {
  return modules.filter((module) => module.enabled && !isInCourse(module, course)).map(inAppLanguage);
}

// Development safety check: warn if two modules share an id or a route.
if (import.meta.env.DEV) {
  for (const key of ["id", "route"] as const) {
    const values = modules.map((module) => module[key]);
    const duplicates = values.filter((value, index) => values.indexOf(value) !== index);
    if (duplicates.length > 0) {
      console.warn(`[registry] Duplicate module ${key}(s): ${duplicates.join(", ")}`);
    }
  }
}
