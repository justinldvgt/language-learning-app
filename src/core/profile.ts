/**
 * The learner's name (optional), used for the greeting on the home page.
 * With an account it is also saved there; without one it stays on this device.
 */
import { getCourse, type Course } from "./course.ts";
import { readJSON, writeJSON } from "./storage.ts";

const KEY = "profile:name";

export function getName(): string {
  const name = readJSON<unknown>(KEY, "");
  return typeof name === "string" ? name.trim() : "";
}

/** The welcome sentence on the home page (**bold** marks are shown by PageHeader). */
export function greeting(name: string, course: Course = getCourse()): string {
  if (course === "en") return name ? `Hey ${name}, ready for your **English adventure**? 🚀` : "Welcome to **Canamany**! 👋";
  if (course === "sv") return name ? `Hej ${name}, redo för ditt **svenska äventyr**? 🚀` : "Välkommen till **Canamany**! 👋";
  return name ? `Hey ${name}, bereit für dein **Deutsch-Abenteuer**? 🚀` : "Willkommen bei **Canamany**! 👋";
}

export function setName(name: string): void {
  writeJSON(KEY, name.trim().slice(0, 40));
}
