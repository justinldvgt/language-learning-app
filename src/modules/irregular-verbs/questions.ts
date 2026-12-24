/** The questions of the irregular verbs quiz: every verb twice, once per form. */
import { formOptions, IRREGULAR_VERBS, type IrregularVerb, type VerbForm } from "../../core/irregularVerbs.ts";
import type { QuizStats } from "../../core/quizStats.ts";
import { shuffle } from "../../core/random.ts";

/** Where this module saves its results, by question key ("go:past"). */
export const STATS_KEY = "irregular-verbs:stats";

export type VerbQuestion = { key: string; verb: IrregularVerb; form: VerbForm; text: string; answer: string; options: string[] };

const FORMS: VerbForm[] = ["past", "participle"];

export const ALL_QUESTIONS: VerbQuestion[] = IRREGULAR_VERBS.flatMap((verb) =>
  FORMS.map((form) => ({
    key: `${verb.base}:${form}`,
    verb,
    form,
    text: verb.sentences[form],
    answer: verb[form],
    options: formOptions(verb, form),
  })),
);

/** Lowest streak first, then those with more mistakes; the rest is random. Never the same verb twice. */
export function pickQuestions(stats: QuizStats, count: number): VerbQuestion[] {
  const streak = (q: VerbQuestion) => stats[q.key]?.streak ?? 0;
  const wrong = (q: VerbQuestion) => stats[q.key]?.wrong ?? 0;
  const ordered = shuffle(ALL_QUESTIONS).sort((a, b) => streak(a) - streak(b) || wrong(b) - wrong(a));
  const verbs = new Set<string>();
  return ordered
    .filter(({ verb }) => !verbs.has(verb.base) && verbs.add(verb.base))
    .slice(0, count)
    .map((q) => ({ ...q, options: shuffle(q.options) }));
}

/** A verb is known when both forms were right in their last answer. */
export function countKnown(stats: QuizStats): number {
  return IRREGULAR_VERBS.filter((v) => FORMS.every((form) => (stats[`${v.base}:${form}`]?.streak ?? 0) > 0)).length;
}
