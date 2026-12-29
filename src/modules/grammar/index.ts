import type { LearningModule } from "../types.ts";
import GrammarPage from "./GrammarPage.tsx";
import { getTopicOfDay } from "./suggestion.ts";

/** Grammar: foundation topics, each with the rule, examples and a short exercise. */
export const grammarModule: LearningModule = {
  id: "grammar",
  title: "Grammar",
  description: "The **foundations of German**, topic by topic: a short rule, examples and an exercise.",
  keywords: "rules verbs cases accusative dative word order grammatik",
  icon: "🧩",
  color: "#e6007a",
  route: "/grammar",
  component: GrammarPage,
  courses: ["de", "en", "sv"],
  getSuggestion: () => {
    const topic = getTopicOfDay();
    return topic && { title: topic.title, route: `/grammar/${topic.id}` };
  },
  inEnglishCourse: {
    description: "The **foundations of English**, topic by topic: a short rule, examples and an exercise.",
    keywords: "rules verbs tenses past perfect future questions grammatik zeiten vergangenheit",
  },
  inSwedishCourse: {
    description: "**Swedish grammar from B1 to B2**, topic by topic: a short rule, examples and an exercise.",
    keywords: "rules verbs word order passive particle prepositions grammatik ordföljd",
  },
  enabled: true,
};
