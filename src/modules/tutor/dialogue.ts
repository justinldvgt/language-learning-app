/**
 * The tutor's "brain", without AI: checks a learner's reply against a scenario step
 * and writes a gentle one-line tip when the reply was understandable but not quite right.
 *
 *   const match = matchReply(step, "ich moechte ein kaffee bitte");
 *   // → { ok: true, replyIndex: 0, fill: "einen Kaffee", tip: "Watch the article: …" }
 *
 * Kindness rules:
 * - Case, punctuation and ae/oe/ue/ss instead of ä/ö/ü/ß never matter.
 * - Swedish: a and o work for å, ä and ö.
 * - A blank accepts any word ("Ich möchte ___, bitte" also accepts "Ich möchte Bier, bitte").
 * - Small mistakes are accepted (the conversation goes on) and get a tip.
 * - Only replies that are too far off get "Entschuldigung, wie bitte?".
 */
import { editDistance, normalizeGerman } from "../../core/answers.ts";
import { foldSwedish } from "../../core/answersSwedish.ts";
import { expandShortForms } from "../../core/answersEnglish.ts";
import { getCourse, otherLanguage, pairIn, type Course } from "../../core/course.ts";
import { BLANK, type Phrase, type Reply, type Scenario, type Step } from "./scenarios.ts";
import { t } from "../../core/i18n/index.ts";

/** Up to this share of wrong letters, a reply still counts as understood. */
export const MAX_ERROR_RATIO = 0.35;
/** A blank can hold at most this many words (so "___, bitte" can't swallow a whole sentence). */
const MAX_FILL_WORDS = 3;
/** Swedish learners (B1–B2) say more: "Jag är bra på att" + up to this many words. */
const MAX_LONG_FILL_WORDS = 8;

const ARTICLE_FORMS: Record<Course, string[]> = {
  de: ["ein", "eine", "einen", "einem", "einer", "der", "die", "das", "den", "dem"],
  en: ["a", "an", "the"],
  sv: ["en", "ett"],
};
/** An answer that starts like this is a sentence of its own ("Jag trivs bra"), not a word for the blank. Without å, ä, ö. */
const SWEDISH_SENTENCE_STARTS = new Set(["ja", "nej", "jag", "du", "vi", "ni", "det", "den", "de", "var", "vad", "hur", "nar", "varfor", "vem", "vilken", "vilket", "kan", "tack"]);

/** Swedish has no word for "please", so there is no tip about it. */
const PLEASE: Record<Course, string> = { de: "bitte", en: "please", sv: "" };

export type Match =
  | {
      ok: true;
      /** Which reply of the step was recognised. */
      replyIndex: number;
      /** What the learner put into the blank ("" if the reply has none). */
      fill: string;
      /** The correct full reply, e.g. "Ich möchte einen Kaffee, bitte." */
      expected: string;
      /** A one-line gentle correction, or null if the reply was right. */
      tip: string | null;
    }
  | { ok: false };

/** Words of a text without the punctuation around them: "Hallo, Anna!" → ["Hallo", "Anna"]. */
export function rawWords(text: string): string[] {
  return text
    .split(/\s+/)
    .map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
    .filter((word) => word !== "");
}

/** English: "I'm" and "I am" are the same reply. */
const longForm = (text: string, course: Course) => (course === "en" ? expandShortForms(text) : text);
/** How texts are compared: without case, punctuation and special letters. */
const normalize = (text: string, course: Course) => (course === "sv" ? foldSwedish(text) : normalizeGerman(text));
const normWords = (text: string, course: Course) => rawWords(longForm(text, course)).map((word) => normalize(word, course)).filter((word) => word !== "");
const join = (words: string[]) => words.join(" ");

/** "Ich möchte ___, bitte." + "einen Tee" → "Ich möchte einen Tee, bitte." */
export function fillBlank(template: string, fill: string): string {
  return template.replace(BLANK, fill);
}

type Candidate = {
  replyIndex: number;
  fill: string;
  expected: string;
  distance: number;
  /** Length the distance is compared with. */
  length: number;
  /** The learner left out "bitte" / "please". */
  missingPlease: boolean;
};

function better(a: Candidate, b: Candidate | null): boolean {
  if (!b) return true;
  const ra = a.distance / a.length;
  const rb = b.distance / b.length;
  return ra < rb || (ra === rb && a.distance < b.distance);
}

/** Candidates for one reply: every suggested fill, plus "any words in the blank". */
function candidatesFor(reply: Reply, replyIndex: number, given: string[], givenRaw: string[], course: Course): Candidate[] {
  const list: Candidate[] = [];
  const template = pairIn(reply, course).learned;
  const hasBlank = template.includes(BLANK);
  const suggestions = hasBlank ? (reply.fill ?? []).map((fill) => pairIn(fill, course).learned) : [""];

  // 1. The reply as written (with each suggested fill), with and without "bitte".
  for (const fill of suggestions) {
    const expected = hasBlank ? fillBlank(template, fill) : template;
    const target = normWords(expected, course);
    const length = join(target).length || 1;
    list.push({ replyIndex, fill, expected, distance: editDistance(join(given), join(target)), length, missingPlease: false });
    const withoutPlease = target.filter((word) => word !== PLEASE[course]);
    if (withoutPlease.length > 0 && withoutPlease.length < target.length) {
      list.push({ replyIndex, fill, expected, distance: editDistance(join(given), join(withoutPlease)), length, missingPlease: true });
    }
  }

  // 2. Any words in the blank: compare only the fixed words before and after it.
  if (hasBlank) {
    const [before, after] = template.split(BLANK);
    const pre = normWords(before, course);
    const post = normWords(after, course);
    const length = join([...pre, ...post]).length || 1;
    // A reaction like "Hej {fill}!" needs a short answer, and so does a reply with almost no fixed words.
    const maxWords = course === "sv" && pre.length >= 2 && !reply.reaction?.sv?.includes("{fill}") ? MAX_LONG_FILL_WORDS : MAX_FILL_WORDS;
    // Also allow leaving out the words after the blank (costs their length), e.g. a missing "bitte".
    for (const tail of post.length > 0 ? [post, []] : [post]) {
      const fillWords = given.length - pre.length - tail.length;
      if (fillWords < 1 || fillWords > maxWords) continue;
      let distance =
        editDistance(join(given.slice(0, pre.length)), join(pre)) +
        editDistance(join(given.slice(given.length - tail.length)), join(tail)) +
        (tail === post ? 0 : join(post).length);
      let fill = join(givenRaw.slice(pre.length, pre.length + fillWords));
      // Very close to a suggestion ("ein Kaffee" vs "einen Kaffee")? Then correct it gently.
      for (const suggestion of suggestions) {
        const off = editDistance(normalize(fill, course), normalize(suggestion, course));
        if (off > 0 && off <= 2) {
          fill = suggestion;
          distance += off;
          break;
        }
      }
      list.push({ replyIndex, fill, expected: fillBlank(template, fill), distance, length, missingPlease: false });
    }

    // 3. Just the answer, no sentence ("Kanada" for "Ich komme aus ___."): understood, with a tip.
    //    Only when the blank ends the sentence, so the full sentence stays correct.
    const blankAtEnd = post.every((word) => word === PLEASE[course]);
    const isOwnSentence = course === "sv" && SWEDISH_SENTENCE_STARTS.has(given[0]);
    if (pre.length > 0 && blankAtEnd && !isOwnSentence && given.length <= MAX_FILL_WORDS) {
      const fill = givenRaw.join(" ");
      const near = suggestions.find((suggestion) => editDistance(normalize(fill, course), normalize(suggestion, course)) <= 2);
      // "Nästa vecka" goes into the middle of a sentence. A blank without suggestions is for a name.
      const used = near ?? (course === "sv" && reply.fill ? fill[0].toLowerCase() + fill.slice(1) : fill);
      list.push({ replyIndex, fill: used, expected: fillBlank(template, used), distance: Math.max(1, Math.floor(length * 0.3)), length, missingPlease: false });
    }
  }
  return list;
}

/** "Det går inte" must not count as "Det går", although only one word is different. */
const isNegative = (words: string[]) => words.includes("inte") || words.includes("aldrig");

/** Checks the learner's reply against a step. */
export function matchReply(step: Step, input: string, course: Course = getCourse()): Match {
  const givenRaw = rawWords(longForm(input, course));
  const given = givenRaw.map((word) => normalize(word, course)).filter((word) => word !== "");
  if (given.length === 0) return { ok: false };

  let best: Candidate | null = null;
  step.replies.forEach((reply, index) => {
    for (const candidate of candidatesFor(reply, index, given, givenRaw, course)) {
      if (course === "sv" && isNegative(given) !== isNegative(normWords(candidate.expected, course))) continue;
      if (better(candidate, best)) best = candidate;
    }
  });

  const found = best as Candidate | null;
  if (!found || found.distance / found.length > MAX_ERROR_RATIO) return { ok: false };
  return {
    ok: true,
    replyIndex: found.replyIndex,
    fill: found.fill,
    expected: capitalise(found.expected),
    tip: makeTip(input, { ...found, expected: capitalise(found.expected) }, course),
  };
}

/** One friendly line about what to improve, or null if nothing. */
function makeTip(input: string, found: Candidate, course: Course): string | null {
  const { expected, distance, missingPlease } = found;
  if (distance === 0 && !missingPlease) return null;
  if (distance === 0 && missingPlease) return t("Add “{please}” to sound polite: “{expected}”", { please: PLEASE[course], expected });

  const polite = missingPlease ? ` ${t("Add “{please}” to sound polite.", { please: PLEASE[course] })}` : "";
  const givenRaw = rawWords(longForm(input, course));
  const expectedRaw = rawWords(longForm(expected, course)).filter((word) => !(missingPlease && normalize(word, course) === PLEASE[course]));
  const given = givenRaw.map((word) => normalize(word, course));
  const want = expectedRaw.map((word) => normalize(word, course));

  // Exactly one word is different: say which one.
  if (given.length === want.length) {
    const diff = want.map((word, i) => (word === given[i] ? -1 : i)).filter((i) => i >= 0);
    if (diff.length === 1) {
      const i = diff[0];
      if (ARTICLE_FORMS[course].includes(want[i]) && ARTICLE_FORMS[course].includes(given[i])) {
        const why =
          want[i] === "einen" && given[i] === "ein"
            ? ` ${t("Masculine words (der Kaffee) become “einen” when you order them.")}`
            : want[i] === "an" && given[i] === "a"
              ? ` ${t("Before a vowel sound, “a” becomes “an”.")}`
              : "";
        return `${t("Watch the article: “{right}”, not “{wrong}”.", { right: expectedRaw[i], wrong: givenRaw[i] })}${why} → “${expected}”${polite}`;
      }
      const isSlip = editDistance(given[i], want[i]) <= 2 && Math.abs(given[i].length - want[i].length) <= 1;
      if (isSlip) return `${t("Spelling: “{right}” (you wrote “{wrong}”).", { right: expectedRaw[i], wrong: givenRaw[i] })} → “${expected}”${polite}`;
    }
  }
  if (given.length === 1 && want.length > 1) return t("Try a full sentence: “{expected}”", { expected });
  return t("A more natural way to say it: “{expected}”", { expected });
}

const capitalise = (text: string) => (text ? text[0].toUpperCase() + text.slice(1) : text);

/** Changes the text of a phrase in every language it has. */
const mapPhrase = (phrase: Phrase, change: (text: string, language: Course) => string) =>
  Object.fromEntries(Object.entries(phrase).map(([language, text]) => [language, change(text, language as Course)])) as Phrase;

/** "{fill}" in a reaction → what the learner said (first letter capitalised, e.g. a name). */
export function fillReaction(reaction: Phrase, fill: string): Phrase {
  const nice = capitalise(fill);
  return mapPhrase(reaction, (text) => text.replaceAll("{fill}", nice));
}

/** "Rescue me": a reply the learner can use right now. `name` fills a free blank (e.g. "Ich heiße ___"). */
export function suggestReply(step: Step, name = "", course: Course = getCourse()): Phrase {
  const reply = step.replies[0];
  const own = otherLanguage(course);
  const { learned, meaning } = pairIn(reply, course);
  const phrase = { [course]: learned, [own]: meaning } as Phrase;
  if (!learned.includes(BLANK)) return phrase;
  const fill = reply.fill?.[0];
  return mapPhrase(phrase, (text, language) => capitalise(fillBlank(text, fill?.[language] ?? (name || "Alex"))));
}

/** Index of the step after this reply, or -1 when the scene is over. */
export function nextStepIndex(scenario: Scenario, stepIndex: number, reply: Reply): number {
  if (reply.next === "end") return -1;
  if (reply.next) return scenario.steps.findIndex((step) => step.id === reply.next);
  return stepIndex + 1 < scenario.steps.length ? stepIndex + 1 : -1;
}

/** Problems in the scenario data (used by the tests). Empty list = all fine. */
export function validateScenarios(scenarios: Scenario[], knownWord: (word: string) => boolean, course: Course = "de"): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const scenario of scenarios) {
    if (ids.has(scenario.id)) problems.push(`Duplicate scenario id ${scenario.id}`);
    ids.add(scenario.id);
    const stepIds = scenario.steps.map((step) => step.id);
    const lines: string[] = [];
    for (const step of scenario.steps) {
      if (step.replies.length < 1 || step.replies.length > 3) problems.push(`${scenario.id}/${step.id}: needs 1–3 replies`);
      lines.push(pairIn(step.tutor, course).learned);
      for (const phrase of [step.tutor, ...step.replies.flatMap((reply) => [reply, ...(reply.fill ?? []), ...(reply.reaction ? [reply.reaction] : [])])]) {
        const { learned, meaning } = pairIn(phrase, course);
        if (!learned || !meaning) problems.push(`${scenario.id}/${step.id}: a text or its meaning is missing`);
      }
      for (const reply of step.replies) {
        if (reply.next && reply.next !== "end" && !stepIds.includes(reply.next)) problems.push(`${scenario.id}/${step.id}: unknown next "${reply.next}"`);
        if (reply.reaction) lines.push(pairIn(reply.reaction, course).learned.replaceAll("{fill}", ""));
        const { learned, meaning } = pairIn(reply, course);
        const blanks = [learned, meaning].map((text) => text.split(BLANK).length - 1);
        if (blanks[0] > 1 || blanks[0] !== blanks[1]) problems.push(`${scenario.id}/${step.id}: one blank per reply, also in the translation`);
      }
    }
    if (scenario.steps.length === 0) problems.push(`${scenario.id}: no steps`);
    for (const line of lines) {
      for (const word of line.match(/\p{L}+(?:'\p{L}+)*/gu) ?? []) {
        if (!knownWord(word)) problems.push(`${scenario.id}: "${word}" is missing from the glossary`);
      }
    }
  }
  return problems;
}
