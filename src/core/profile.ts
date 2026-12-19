/**
 * The learner's name, saved on this device only (optional). Used for "Hallo, Anna!".
 * Once login exists (see PLAN.md), this will come from the account.
 */
import { readJSON, writeJSON } from "./storage.ts";

const KEY = "profile:name";

export function getName(): string {
  const name = readJSON<unknown>(KEY, "");
  return typeof name === "string" ? name.trim() : "";
}

export function setName(name: string): void {
  writeJSON(KEY, name.trim().slice(0, 40));
}
