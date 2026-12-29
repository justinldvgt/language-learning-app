/**
 * Pronunciation (German, English or Swedish) with the browser's built-in Web Speech API.
 * Free, works offline on most devices, no account or API key.
 *
 *   speak("der Apfel");
 *
 * Saying the same text again within a few seconds plays it slower,
 * so learners can tap twice to hear a word more clearly.
 */

import { COURSES, getCourse, type Course } from "./course.ts";

/** Normal speed is a bit slower than native speed, which helps beginners. */
export const NORMAL_RATE = 0.9;
export const SLOW_RATE = 0.6;
/** A repeat within this time plays slowly. */
const REPEAT_WINDOW_MS = 5000;

/** Voices that sound robotic or silly; used only if nothing else exists. */
const ROBOTIC_VOICES =
  /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|katrin|ralph|monster|flüstern|glocken|gute neuigkeiten|schlechte neuigkeiten|orgel|seifenblasen|spaßvogel)(?!\p{L})/iu;

/** Clear American voices. Joke voices have other names on every device language, so a list of good ones is safer. */
const GOOD_VOICES = /^(samantha|alex|ava|allison|susan|zoe|evan|nathan|joelle|noelle|tom|microsoft)(?!\p{L})/iu;

/** The parts of a voice we look at (matches the browser's SpeechSynthesisVoice). */
export type VoiceInfo = Pick<SpeechSynthesisVoice, "lang" | "name" | "localService">;

/** True if this browser can speak at all. */
export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/**
 * Picks the best voice for a language ("de-DE", "en-US") from a list, or null if there is none.
 * Prefers that country, then "premium"/"enhanced"/"natural" voices, which sound best,
 * and avoids Apple's robotic "Eloquence" and novelty voices (Grandma, Rocko, …).
 */
export function chooseVoice<V extends VoiceInfo>(voices: readonly V[], lang: string): V | null {
  const matching = voices.filter((voice) => voice.lang.toLowerCase().startsWith(lang.slice(0, 2)));
  if (matching.length === 0) return null;

  const score = (voice: V) =>
    (voice.lang.replace("_", "-") === lang ? 4 : 0) +
    (/premium|enhanced|natural|neural/i.test(voice.name) ? 2 : 0) +
    (GOOD_VOICES.test(voice.name) ? 2 : 0) +
    (/google/i.test(voice.name) ? 1 : 0) -
    (ROBOTIC_VOICES.test(voice.name) ? 5 : 0);

  return [...matching].sort((a, b) => score(b) - score(a))[0];
}

let last = { text: "", time: 0 };
/** Counts every start and stop, so speakLong() notices when something else took over. */
let turn = 0;

/**
 * Speaks a text in the language you learn. Stops anything that is still playing first.
 * Returns the utterance (to listen for "end"), or null if speech isn't supported.
 */
export type SpeakOptions = {
  /** Default: the language of the current course. */
  language?: Course;
  /** A fixed speed; turns off "repeat = slower". */
  rate?: number;
};

/** Without "…" and notes, and with a short pause between meanings: "friend (male) / boyfriend" → "friend, boyfriend". */
export function toSpoken(text: string): string {
  return text.replace(/…/g, "").replace(/\s*\([^)]*\)/g, "").replace(/\s+\/\s+/g, ", ");
}

export function speak(text: string, options: SpeakOptions = {}): SpeechSynthesisUtterance | null {
  if (!isSpeechSupported() || text.trim() === "") return null;
  const synth = window.speechSynthesis;
  synth.cancel();
  turn++;

  const now = Date.now();
  const isRepeat = text === last.text && now - last.time < REPEAT_WINDOW_MS;
  last = { text, time: now };

  const language = options.language ?? getCourse();
  const utterance = new SpeechSynthesisUtterance(toSpoken(text));
  utterance.lang = COURSES[language].speechLang; // used even when no matching voice was found
  const voice = chooseVoice(synth.getVoices(), utterance.lang); // the list can load late
  if (voice) utterance.voice = voice;
  utterance.rate = options.rate ?? (isRepeat ? SLOW_RATE : NORMAL_RATE);

  synth.speak(utterance);
  return utterance;
}

/** Splits a text into sentences; the dot in a date ("6. Dezember") or a title ("Mr. Miller") doesn't end one. */
export function toSentences(text: string): string[] {
  return text.split(/(?<=[^\d\s][.!?][“”"]?)(?<!\b(?:Mrs?|Ms|Dr)\.)\s+(?=[„“”"A-ZÅÄÖÜ0-9])/).filter((sentence) => sentence.trim() !== "");
}

/**
 * Speaks a whole paragraph, one sentence at a time (Chrome cuts off long texts after about 15 seconds).
 * Calls `onDone` at the end, or when it was stopped or something else is spoken.
 */
export function speakLong(text: string, onDone: () => void, rate = NORMAL_RATE): void {
  const sentences = toSentences(text);
  function say(index: number) {
    const utterance = index < sentences.length ? speak(sentences[index], { rate }) : null;
    if (!utterance) return onDone();
    const myTurn = turn;
    utterance.onend = () => (turn === myTurn ? say(index + 1) : onDone());
    utterance.onerror = () => onDone();
  }
  say(0);
}

/** Stops speaking. */
export function stopSpeaking(): void {
  turn++;
  if (isSpeechSupported()) window.speechSynthesis.cancel();
}

// Some browsers (Chrome) load the voice list in the background.
// Asking for it once early makes the first click use the right voice.
if (isSpeechSupported()) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", () => window.speechSynthesis.getVoices());
}
