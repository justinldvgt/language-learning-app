/**
 * Small wrapper around the browser's localStorage.
 * - Every key gets the prefix "lla:" (language-learning-app), so our data is easy to
 *   find for export/import and never clashes with other sites' data.
 * - Values are stored as JSON.
 * - Errors (private browsing, storage full, broken data) never crash the app.
 */

const PREFIX = "lla:";

/** Functions to call whenever something is saved or deleted (used by account sync). */
const listeners = new Set<(key: string) => void>();

/** Calls `listener` after every change. Returns a function that stops listening. */
export function onStorageChange(listener: (key: string) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify(key: string) {
  for (const listener of listeners) listener(key);
}

/** Reads a value. Returns `fallback` if nothing is stored or the data is unreadable. */
export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

/** Saves a value. Returns false if the browser refused (e.g. storage is full). */
export function writeJSON(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    notify(key);
    return true;
  } catch {
    return false;
  }
}

/** Deletes a value. */
export function removeKey(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
    notify(key);
  } catch {
    // Nothing to do: storage is unavailable.
  }
}

/** All of this app's keys (without the prefix). Used for export/import. */
export function listKeys(): string[] {
  try {
    return Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .map((key) => key.slice(PREFIX.length));
  } catch {
    return [];
  }
}
