/**
 * The learning paths. Each step has a word topic, a grammar topic and a text that belong together.
 * German and English: twelve steps from A1 to A2, some also with a conversation.
 * Swedish:
 * - B1 → B2: six steps (from the user's app Lagom)
 * - Business Swedish: four steps to prepare for a job in Sweden, each also with a conversation
 * Nothing extra is stored: a step's progress comes from the words, grammar rounds, texts and chats themselves,
 * so practice outside the path counts too.
 */
import { shareOf, type BestResults } from "../../core/bestResults.ts";
import type { Course } from "../../core/course.ts";
import { msg } from "../../core/i18n/index.ts";
import type { DoneLog } from "../../core/suggestion.ts";
import { isPassed } from "../../modules/grammar/progress.ts";

export type PathStep = {
  /** Topic id in src/content/ (Swedish: src/content/sv/). The step has the topic's title and icon. */
  topicId: string;
  summary: string;
  grammarId: string;
  textId: string;
  /** Optional: a chat scene of the course (modules/tutor/courseScenarios.ts). */
  chatId?: string;
};

const GERMAN_STEPS: PathStep[] = [
  { topicId: "greetings", grammarId: "present-tense", textId: "lena", chatId: "introduce", summary: msg("Say hello and tell people who you are.") },
  { topicId: "family", grammarId: "sein-haben", textId: "cafe", chatId: "coffee", summary: msg("Talk about your family and order a coffee together.") },
  { topicId: "shopping", grammarId: "articles", textId: "supermarkt", chatId: "supermarket", summary: msg("Find what you need in the supermarket and pay.") },
  { topicId: "home", grammarId: "verb-second", textId: "neue-wohnung", summary: msg("Describe your home and moving in.") },
  { topicId: "time", grammarId: "questions", textId: "sonntag", chatId: "bathroom", summary: msg("Ask questions and talk about days and times.") },
  { topicId: "everyday", grammarId: "negation", textId: "paket", summary: msg("Get to know your neighbors, and learn to say no.") },
  { topicId: "city", grammarId: "accusative", textId: "pfand", chatId: "bakery", summary: msg("Buy bread and return your bottles.") },
  { topicId: "hobbies", grammarId: "modal-verbs", textId: "schrebergarten", summary: msg("Say what you can, want and have to do in your free time.") },
  { topicId: "food", grammarId: "separable-verbs", textId: "abendbrot", chatId: "restaurant", summary: msg("Eat out, and find out why dinner is often cold.") },
  { topicId: "travel", grammarId: "dative", textId: "zug", chatId: "train", summary: msg("Buy a ticket and cope with a late train.") },
  { topicId: "nature", grammarId: "perfect-tense", textId: "kanada", summary: msg("Tell others what you have seen and done.") },
  { topicId: "work", grammarId: "weil-dass", textId: "erster-arbeitstag", summary: msg("Get through your first day at work and give reasons.") },
];

const ENGLISH_STEPS: PathStep[] = [
  { topicId: "greetings", grammarId: "be", textId: "jake", chatId: "introduce", summary: msg("Say hello and tell people who you are.") },
  { topicId: "food", grammarId: "present-simple", textId: "diner", chatId: "diner", summary: msg("Order breakfast and say what you like.") },
  { topicId: "shopping", grammarId: "plurals-much-many", textId: "farmers-market", chatId: "coffee", summary: msg("Say how much and how many you want.") },
  { topicId: "home", grammarId: "a-an-the", textId: "new-neighbor", summary: msg("Describe your home and meet a new neighbor.") },
  { topicId: "everyday", grammarId: "do-does", textId: "small-talk", summary: msg("Ask questions and make small talk.") },
  { topicId: "nature", grammarId: "present-continuous", textId: "lost-dog", summary: msg("Say what is happening right now.") },
  { topicId: "family", grammarId: "word-order", textId: "thanksgiving", summary: msg("Talk about your family and a big holiday.") },
  { topicId: "city", grammarId: "modal-verbs", textId: "tipping", chatId: "directions", summary: msg("Find your way, and know what you should and have to do.") },
  { topicId: "clothes", grammarId: "past-simple", textId: "yard-sale", chatId: "clothes", summary: msg("Buy clothes and say what happened yesterday.") },
  { topicId: "time", grammarId: "future", textId: "halloween", chatId: "plans", summary: msg("Make plans and talk about dates.") },
  { topicId: "feelings", grammarId: "comparisons", textId: "year-in-leipzig", summary: msg("Say how you feel, and compare people and places.") },
  { topicId: "travel", grammarId: "present-perfect", textId: "road-trip", chatId: "hotel", summary: msg("Check in at a hotel and tell people where you have been.") },
];

const B2_STEPS: PathStep[] = [
  { topicId: "sv-working-life", grammarId: "partikelverb", textId: "distansarbete", summary: msg("Talk about careers, contracts and how work is changing.") },
  { topicId: "sv-media", grammarId: "utbrytning", textId: "kallkritik", summary: msg("Follow the news and weigh up what you read.") },
  { topicId: "sv-consumption", grammarId: "particip", textId: "secondhand", summary: msg("Discuss what we buy, use and throw away.") },
  { topicId: "sv-education", grammarId: "relativ", textId: "folkhogskola", summary: msg("Describe studies, courses and second chances.") },
  { topicId: "sv-wellbeing", grammarId: "konditionalis", textId: "utmattning", summary: msg("Talk about stress, rest and what you would do differently.") },
  { topicId: "sv-debate", grammarId: "sambandsord", textId: "kollektivtrafik", summary: msg("Build an argument and weigh two sides against each other.") },
];

const BUSINESS_STEPS: PathStep[] = [
  { topicId: "sv-business-interview", grammarId: "past", textId: "arbetsintervju", chatId: "job-interview", summary: msg("Introduce yourself and talk about what you have done so far.") },
  { topicId: "sv-business-email", grammarId: "konditionalis", textId: "mejl", chatId: "customer-call", summary: msg("Write friendly emails and ask politely: skulle du kunna …?") },
  { topicId: "sv-business-meetings", grammarId: "bisats", textId: "moteskultur", chatId: "team-meeting", summary: msg("Say what you think, agree on something and follow up.") },
  { topicId: "sv-business-contract", grammarId: "passive", textId: "arbetsvillkor", chatId: "contract", summary: msg("Understand your contract, vacation and rights at work.") },
];

export type Path = {
  course: Course;
  route: string;
  icon: string;
  title: string;
  description: string;
  steps: PathStep[];
  /** At most this many learned words finish the word part, for paths with big topics. */
  maxWords?: number;
  /** Index of the first step for learners who practise A2 but not A1. */
  a2Start?: number;
};

const BEGINNER = {
  route: "/path",
  icon: "🗺️",
  title: msg("A1 → A2 path"),
  description: msg("**Twelve steps from A1 to A2.** Each step has words, a grammar topic and a text that belong together, and some have a conversation."),
  maxWords: 20,
  a2Start: 6,
};

export const GERMAN_PATH: Path = { course: "de", ...BEGINNER, steps: GERMAN_STEPS };
export const ENGLISH_PATH: Path = { course: "en", ...BEGINNER, steps: ENGLISH_STEPS };

export const B2_PATH: Path = {
  course: "sv",
  route: "/path",
  icon: "🧗",
  title: msg("B1 → B2 path"),
  description: msg("**Six steps from B1 to B2.** Each step has words, a grammar topic and a text that belong together."),
  steps: B2_STEPS,
};

export const BUSINESS_PATH: Path = {
  course: "sv",
  route: "/business",
  icon: "👔",
  title: msg("Business Swedish"),
  description: msg("**Four steps to get ready for a job in Sweden:** interview, emails, meetings and your contract."),
  steps: BUSINESS_STEPS,
};

export const PATHS: Path[] = [GERMAN_PATH, ENGLISH_PATH, B2_PATH, BUSINESS_PATH];

/** The paths of one course. */
export const getPaths = (course: Course): Path[] => PATHS.filter((path) => path.course === course);

/** Share of a topic's words to learn. Not all of them, so one stubborn word doesn't block a step. */
const WORDS_SHARE = 0.8;
/** Share of right answers about the text: 2 of 3. */
const TEXT_SHARE = 0.6;

export type StepProgress = {
  learned: number;
  total: number;
  /** How many learned words finish the word part. */
  wordsNeeded: number;
  words: boolean;
  grammar: boolean;
  text: boolean;
  /** Undefined: the step has no conversation. */
  chat?: boolean;
  done: boolean;
};

/** Whether each part of a step is finished: three parts, or four with a conversation. */
const partsOf = ({ words, grammar, text, chat }: Pick<StepProgress, "words" | "grammar" | "text" | "chat">): boolean[] =>
  chat === undefined ? [words, grammar, text] : [words, grammar, text, chat];

/**
 * How many learned words finish the word part. With `max` (big topics), never more than that, and only
 * as many as fit the levels the learner practises (`atLevels`), so everyone can finish the step.
 */
export function getWordsNeeded(total: number, atLevels: number, max?: number): number {
  if (max === undefined) return Math.ceil(total * WORDS_SHARE);
  return Math.min(max, Math.ceil((atLevels || total) * WORDS_SHARE));
}

/** Pure: how far the learner is in one step. */
export function getStepProgress(
  step: PathStep,
  data: { wordKeys: string[]; isLearned: (key: string) => boolean; grammar: BestResults; texts: BestResults; chats: DoneLog; wordsNeeded?: number },
): StepProgress {
  const total = data.wordKeys.length;
  const learned = data.wordKeys.filter(data.isLearned).length;
  const wordsNeeded = data.wordsNeeded ?? getWordsNeeded(total, total);
  const text = data.texts[step.textId];
  const parts = {
    words: total > 0 && learned >= wordsNeeded,
    grammar: isPassed(data.grammar[step.grammarId]),
    text: text !== undefined && shareOf(text) >= TEXT_SHARE,
  };
  const chat = step.chatId ? { chat: (data.chats[step.chatId]?.count ?? 0) > 0 } : {};
  return { learned, total, wordsNeeded, ...parts, ...chat, done: partsOf({ ...parts, ...chat }).every(Boolean) };
}

/**
 * Index of the first step that isn't finished, or -1 when the whole path is done.
 * `start`: look from this step on first; the steps before it come last.
 */
export function currentStep(steps: StepProgress[], start = 0): number {
  const later = steps.findIndex((step, i) => i >= start && !step.done);
  return later !== -1 ? later : steps.findIndex((step) => !step.done);
}

/** Finished parts of the whole path, in percent. */
export function pathPercent(steps: StepProgress[]): number {
  const parts = steps.flatMap(partsOf);
  return Math.round((parts.filter(Boolean).length / parts.length) * 100);
}
