/**
 * Free AI that runs on the learner's own computer, built into the browser.
 * No account, no API key, no server, no cost: nothing is sent anywhere.
 *
 * Today this is Chrome's built-in AI (desktop/laptop only):
 * - Prompt API (`LanguageModel`, Chrome 148+): a small language model (Gemini Nano).
 *   German input and output are supported.
 * - Translator API (`Translator`, Chrome 138+): translates from the language you learn to your own.
 * The model is downloaded once by the browser (a few GB) when the learner agrees.
 *
 * Everything here fails softly: if the browser has no built-in AI, functions return
 * "unavailable" / null, and the app keeps using its hand-written content.
 * Docs: https://developer.chrome.com/docs/ai/prompt-api
 */

import { getCourse, otherLanguage, type Course } from "./course.ts";

/** What the browser reports for a built-in AI feature. */
export type AIAvailability = "unavailable" | "downloadable" | "downloading" | "available";

type Monitor = { addEventListener: (type: "downloadprogress", listener: (event: { loaded: number }) => void) => void };
type TextIO = { type: "text"; languages: string[] }[];

type LanguageModelSession = {
  prompt: (input: string, options?: { responseConstraint?: object; signal?: AbortSignal }) => Promise<string>;
  destroy: () => void;
};
type LanguageModelStatic = {
  availability: (options?: { expectedInputs?: TextIO; expectedOutputs?: TextIO }) => Promise<AIAvailability>;
  create: (options: {
    initialPrompts?: { role: "system" | "user" | "assistant"; content: string }[];
    expectedInputs?: TextIO;
    expectedOutputs?: TextIO;
    monitor?: (monitor: Monitor) => void;
    signal?: AbortSignal;
  }) => Promise<LanguageModelSession>;
};

type TranslatorInstance = { translate: (text: string) => Promise<string>; destroy?: () => void };
type TranslatorStatic = {
  availability: (options: { sourceLanguage: string; targetLanguage: string }) => Promise<AIAvailability>;
  create: (options: { sourceLanguage: string; targetLanguage: string; monitor?: (monitor: Monitor) => void }) => Promise<TranslatorInstance>;
};

/**
 * Some browsers have these functions but never answer (seen in an embedded Chromium).
 * So every check has a time limit and then counts as "not available".
 */
function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([promise.catch(() => fallback), new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms))]);
}
const CHECK_MS = 5000;
const TRANSLATE_MS = 8000;

function api() {
  const w = (typeof self !== "undefined" ? self : {}) as { LanguageModel?: LanguageModelStatic; Translator?: TranslatorStatic };
  return { LanguageModel: w.LanguageModel, Translator: w.Translator };
}

/** Learners and the tutor use both languages (the tutor adds translations in its JSON). */
const IO = {
  expectedInputs: [{ type: "text" as const, languages: ["en", "de"] }],
  expectedOutputs: [{ type: "text" as const, languages: ["de", "en"] }],
};

/** Whether the built-in language model can be used here. */
export async function languageModelAvailability(): Promise<AIAvailability> {
  const { LanguageModel } = api();
  if (!LanguageModel) return "unavailable";
  try {
    return await withTimeout(LanguageModel.availability(IO), CHECK_MS, "unavailable");
  } catch {
    return "unavailable";
  }
}

/**
 * Starts a model session with a system prompt. If the model isn't downloaded yet,
 * this starts the download (must be called from a click). `onProgress` gets 0–1.
 * Returns null if it fails.
 */
export async function createChatSession(system: string, onProgress?: (share: number) => void): Promise<LanguageModelSession | null> {
  const { LanguageModel } = api();
  if (!LanguageModel) return null;
  try {
    return await LanguageModel.create({
      ...IO,
      initialPrompts: [{ role: "system", content: system }],
      monitor: (monitor) => monitor.addEventListener("downloadprogress", (event) => onProgress?.(event.loaded)),
    });
  } catch {
    return null;
  }
}

export type ChatSession = LanguageModelSession;

/** Asks the model for JSON that matches `schema`. Returns the parsed object, or null on any problem. */
export async function promptJSON(session: ChatSession, input: string, schema: object, timeoutMs = 20000): Promise<unknown | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const text = await session.prompt(input, { responseConstraint: schema, signal: controller.signal });
    return JSON.parse(text);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** From the language you learn to the one you already speak. */
const direction = (course: Course) => ({ sourceLanguage: course, targetLanguage: otherLanguage(course) });
/** One translator per course, started when it is first needed. */
const translators: Partial<Record<Course, Promise<TranslatorInstance | null>>> = {};

/** Whether translation from the language of the course works on this device. */
export async function translatorAvailability(): Promise<AIAvailability> {
  const { Translator } = api();
  if (!Translator) return "unavailable";
  try {
    return await withTimeout(Translator.availability(direction(getCourse())), CHECK_MS, "unavailable");
  } catch {
    return "unavailable";
  }
}

/** Translates a text in the language of the course on the device, or returns null if that isn't possible. */
export async function translateOnDevice(text: string): Promise<string | null> {
  const course = getCourse();
  const { Translator } = api();
  if (!Translator) return null;
  try {
    const translator = (translators[course] ??= withTimeout<TranslatorInstance | null>(Translator.create(direction(course)), TRANSLATE_MS, null));
    const instance = await translator;
    if (!instance) {
      delete translators[course];
      return null;
    }
    return (await withTimeout<string | null>(instance.translate(text), TRANSLATE_MS, null))?.trim() || null;
  } catch {
    return null;
  }
}
