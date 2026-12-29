/**
 * Speech to text: the browser listens to the learner and writes down what it heard
 * (Web Speech API "SpeechRecognition"). Free, no account. Works in Chrome, Edge and Safari;
 * Firefox has no support. Chrome sends the audio to Google to recognise it.
 *
 *   const heard = await listenOnce();   // e.g. ["der Apfel", "der Apfeln"]
 *   const score = pronunciationScore(heard, "der Apfel");   // 0–100
 */
import { editDistance, normalizeGerman } from "./answers.ts";
import { COURSES, getCourse, type Course } from "./course.ts";
import { t } from "./i18n/index.ts";

type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function getRecognitionClass(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** True if this browser can listen. */
export function isListeningSupported(): boolean {
  return getRecognitionClass() !== null;
}

let current: Recognition | null = null;

/** Stops listening early; the result so far is used. */
export function stopListening(): void {
  current?.stop();
}

/**
 * Listens to one phrase in the language you learn. Resolves with what was heard (best guess first),
 * or an empty list if nothing was heard. Rejects with a plain-English message on errors.
 */
export function listenOnce(): Promise<string[]> {
  const Recognition = getRecognitionClass();
  if (!Recognition) return Promise.reject(new Error(t("Your browser can't listen. Try Chrome, Edge or Safari.")));
  current?.abort();

  return new Promise((resolve, reject) => {
    const recognition = new Recognition();
    current = recognition;
    recognition.lang = COURSES[getCourse()].speechLang;
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.maxAlternatives = 5;
    let heard: string[] = [];

    recognition.onresult = (event) => {
      const result = event.results[0];
      heard = Array.from({ length: result.length }, (_, i) => result[i].transcript.trim()).filter(Boolean);
    };
    recognition.onerror = (event) => {
      const messages: Record<string, string> = {
        "not-allowed": t("Microphone access was blocked. Allow the microphone for this site and try again."),
        "service-not-allowed": t("Speech recognition is turned off in this browser."),
        "audio-capture": t("No microphone found."),
        network: t("Speech recognition needs an internet connection."),
      };
      if (event.error === "no-speech" || event.error === "aborted") return; // ends with an empty result
      reject(new Error(messages[event.error] ?? t("Speech recognition failed ({error}).", { error: event.error })));
    };
    recognition.onend = () => {
      if (current === recognition) current = null;
      resolve(heard);
    };
    recognition.start();
  });
}

/** How close one heard phrase is to the target, 0–100 (articles and punctuation count less). */
function similarity(heard: string, target: string): number {
  const a = normalizeGerman(heard);
  const b = normalizeGerman(target);
  if (!a || !b) return 0;
  if (a === b) return 100;
  const distance = editDistance(a, b);
  return Math.max(0, Math.round(100 * (1 - distance / Math.max(a.length, b.length))));
}

/** The best score among everything the browser thought it heard. */
export function pronunciationScore(heard: string[], target: string): number {
  const withoutArticle = target.replace(/^(der|die|das|to|en|ett|att)\s+/i, "");
  return Math.max(0, ...heard.flatMap((h) => [similarity(h, target), similarity(h, withoutArticle)]));
}

/** A short verdict for a score. */
export function scoreLabel(score: number, course: Course = getCourse()): { text: string; good: boolean } {
  const [excellent, good] = { de: ["Ausgezeichnet!", "Gut!"], en: ["Excellent!", "Good!"], sv: ["Utmärkt!", "Bra!"] }[course];
  if (score >= 90) return { text: excellent, good: true };
  if (score >= 70) return { text: `${good} ${t("Very close.")}`, good: true };
  if (score >= 40) return { text: t("Almost. Listen again and try once more."), good: false };
  return { text: t("Not recognised yet. Listen and try again, slowly."), good: false };
}
