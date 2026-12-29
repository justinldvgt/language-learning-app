/**
 * The two paths of the Swedish course. Each step has a word topic, a grammar topic and a text that belong together:
 * - B1 → B2: six steps (from the user's app Lagom)
 * - Business Swedish: four steps to prepare for a job in Sweden
 * Nothing extra is stored: a step's progress comes from the words, grammar rounds and texts themselves,
 * so practice outside the path counts too.
 */
import { shareOf, type BestResults } from "../../core/bestResults.ts";
import { msg } from "../../core/i18n/index.ts";
import { isPassed } from "../../modules/grammar/progress.ts";

export type PathStep = {
  /** Topic id in src/content/sv/. The step has the topic's title and icon. */
  topicId: string;
  summary: string;
  grammarId: string;
  textId: string;
};

const B2_STEPS: PathStep[] = [
  { topicId: "sv-working-life", grammarId: "partikelverb", textId: "distansarbete", summary: msg("Talk about careers, contracts and how work is changing.") },
  { topicId: "sv-media", grammarId: "utbrytning", textId: "kallkritik", summary: msg("Follow the news and weigh up what you read.") },
  { topicId: "sv-consumption", grammarId: "particip", textId: "secondhand", summary: msg("Discuss what we buy, use and throw away.") },
  { topicId: "sv-education", grammarId: "relativ", textId: "folkhogskola", summary: msg("Describe studies, courses and second chances.") },
  { topicId: "sv-wellbeing", grammarId: "konditionalis", textId: "utmattning", summary: msg("Talk about stress, rest and what you would do differently.") },
  { topicId: "sv-debate", grammarId: "sambandsord", textId: "kollektivtrafik", summary: msg("Build an argument and weigh two sides against each other.") },
];

const BUSINESS_STEPS: PathStep[] = [
  { topicId: "sv-business-interview", grammarId: "past", textId: "arbetsintervju", summary: msg("Introduce yourself and talk about what you have done so far.") },
  { topicId: "sv-business-email", grammarId: "konditionalis", textId: "mejl", summary: msg("Write friendly emails and ask politely: skulle du kunna …?") },
  { topicId: "sv-business-meetings", grammarId: "bisats", textId: "moteskultur", summary: msg("Say what you think, agree on something and follow up.") },
  { topicId: "sv-business-contract", grammarId: "passive", textId: "arbetsvillkor", summary: msg("Understand your contract, vacation and rights at work.") },
];

export type Path = { route: string; icon: string; title: string; description: string; steps: PathStep[] };

export const B2_PATH: Path = {
  route: "/path",
  icon: "🧗",
  title: msg("B1 → B2 path"),
  description: msg("**Six steps from B1 to B2.** Each step has words, a grammar topic and a text that belong together."),
  steps: B2_STEPS,
};

export const BUSINESS_PATH: Path = {
  route: "/business",
  icon: "👔",
  title: msg("Business Swedish"),
  description: msg("**Four steps to get ready for a job in Sweden:** interview, emails, meetings and your contract."),
  steps: BUSINESS_STEPS,
};

export const PATHS: Path[] = [B2_PATH, BUSINESS_PATH];

/** Share of a topic's words to learn. Not all of them, so one stubborn word doesn't block a step. */
const WORDS_SHARE = 0.8;
/** Share of right answers about the text: 2 of 3. */
const TEXT_SHARE = 0.6;
const PARTS = 3;

export type StepProgress = {
  learned: number;
  total: number;
  /** How many learned words finish the word part. */
  wordsNeeded: number;
  words: boolean;
  grammar: boolean;
  text: boolean;
  done: boolean;
};

/** Pure: how far the learner is in one step. */
export function getStepProgress(
  step: PathStep,
  data: { wordKeys: string[]; isLearned: (key: string) => boolean; grammar: BestResults; texts: BestResults },
): StepProgress {
  const total = data.wordKeys.length;
  const learned = data.wordKeys.filter(data.isLearned).length;
  const wordsNeeded = Math.ceil(total * WORDS_SHARE);
  const text = data.texts[step.textId];
  const parts = {
    words: total > 0 && learned >= wordsNeeded,
    grammar: isPassed(data.grammar[step.grammarId]),
    text: text !== undefined && shareOf(text) >= TEXT_SHARE,
  };
  return { learned, total, wordsNeeded, ...parts, done: parts.words && parts.grammar && parts.text };
}

/** Index of the first step that isn't finished, or -1 when the whole path is done. */
export const currentStep = (steps: StepProgress[]): number => steps.findIndex((step) => !step.done);

/** Finished parts of the whole path, in percent. */
export function pathPercent(steps: StepProgress[]): number {
  const done = steps.reduce((sum, s) => sum + Number(s.words) + Number(s.grammar) + Number(s.text), 0);
  return Math.round((done / (steps.length * PARTS)) * 100);
}
