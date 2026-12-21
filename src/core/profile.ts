/**
 * The learner's name (optional), used for the greeting on the home page.
 * With an account it is also saved there; without one it stays on this device.
 */
import { readJSON, writeJSON } from "./storage.ts";

const KEY = "profile:name";

export function getName(): string {
  const name = readJSON<unknown>(KEY, "");
  return typeof name === "string" ? name.trim() : "";
}

/** The welcome sentence on the home page (**bold** marks are shown by PageHeader). */
export function greeting(name: string): string {
  return name ? `Hey ${name}, bereit für dein **Deutsch-Abenteuer**? 🚀` : "Willkommen bei **Canamany**! 👋";
}

export function setName(name: string): void {
  writeJSON(KEY, name.trim().slice(0, 40));
}
