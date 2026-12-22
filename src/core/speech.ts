/**
 * German pronunciation with the browser's built-in Web Speech API.
 * Free, works offline on most devices, no account or API key.
 *
 *   speak("der Apfel");
 *
 * Saying the same text again within a few seconds plays it slower,
 * so learners can tap twice to hear a word more clearly.
 */

/** Normal speed is a bit slower than native speed, which helps beginners. */
export const NORMAL_RATE = 0.9;
export const SLOW_RATE = 0.6;
/** A repeat within this time plays slowly. */
const REPEAT_WINDOW_MS = 5000;

/** Voices that sound robotic or silly; used only if nothing else exists. */
const ROBOTIC_VOICES =
  /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox)\b/i;

/** The parts of a voice we look at (matches the browser's SpeechSynthesisVoice). */
export type VoiceInfo = Pick<SpeechSynthesisVoice, "lang" | "name" | "localService">;

/** True if this browser can speak at all. */
export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/**
 * Picks the best German voice from a list, or null if there is none.
 * Prefers Germany German, then "premium"/"enhanced"/"natural" voices, which sound best,
 * and avoids Apple's robotic "Eloquence" and novelty voices (Grandma, Rocko, …).
 */
export function chooseGermanVoice<V extends VoiceInfo>(voices: readonly V[]): V | null {
  const german = voices.filter((voice) => voice.lang.toLowerCase().replace("_", "-").startsWith("de"));
  if (german.length === 0) return null;

  const score = (voice: V) =>
    (voice.lang.replace("_", "-") === "de-DE" ? 4 : 0) +
    (/premium|enhanced|natural|neural/i.test(voice.name) ? 2 : 0) +
    (/google/i.test(voice.name) ? 1 : 0) -
    (ROBOTIC_VOICES.test(voice.name) ? 3 : 0);

  return [...german].sort((a, b) => score(b) - score(a))[0];
}

/** The best German voice on this device right now (the list can load late). */
export function getGermanVoice(): SpeechSynthesisVoice | null {
  return isSpeechSupported() ? chooseGermanVoice(window.speechSynthesis.getVoices()) : null;
}

let last = { text: "", time: 0 };
/** Counts every start and stop, so speakLong() notices when something else took over. */
let turn = 0;

/**
 * Speaks German text. Stops anything that is still playing first.
 * Returns the utterance (to listen for "end"), or null if speech isn't supported.
 */
export type SpeakOptions = {
  /** "en" speaks English (for the audio lesson); default German. */
  language?: "de" | "en";
  /** A fixed speed; turns off "repeat = slower". */
  rate?: number;
};

export function speak(text: string, options: SpeakOptions = {}): SpeechSynthesisUtterance | null {
  if (!isSpeechSupported() || text.trim() === "") return null;
  const synth = window.speechSynthesis;
  synth.cancel();
  turn++;

  const now = Date.now();
  const isRepeat = text === last.text && now - last.time < REPEAT_WINDOW_MS;
  last = { text, time: now };

  // "…" in phrases like "Ich heiße …" would be read out oddly.
  const utterance = new SpeechSynthesisUtterance(text.replace(/…/g, ""));
  if (options.language === "en") {
    utterance.lang = "en-US";
    const english = window.speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-").startsWith("en") && !ROBOTIC_VOICES.test(v.name));
    if (english) utterance.voice = english;
  } else {
    utterance.lang = "de-DE"; // used even when no German voice was found
    const voice = getGermanVoice();
    if (voice) utterance.voice = voice;
  }
  utterance.rate = options.rate ?? (isRepeat ? SLOW_RATE : NORMAL_RATE);

  synth.speak(utterance);
  return utterance;
}

/** Splits a text into sentences; the dot in a date ("6. Dezember") doesn't end one. */
export function toSentences(text: string): string[] {
  return text.split(/(?<=[^\d\s][.!?][“"]?)\s+(?=[„"A-ZÄÖÜ0-9])/).filter((sentence) => sentence.trim() !== "");
}

/**
 * Speaks a whole paragraph, one sentence at a time (Chrome cuts off long texts after about 15 seconds).
 * Calls `onDone` at the end, or when it was stopped or something else is spoken.
 */
export function speakLong(text: string, onDone: () => void): void {
  const sentences = toSentences(text);
  function say(index: number) {
    const utterance = index < sentences.length ? speak(sentences[index], { rate: NORMAL_RATE }) : null;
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
