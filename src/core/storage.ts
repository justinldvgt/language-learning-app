/**
 * Small wrapper around the browser's localStorage.
 * - Every key gets the prefix "lla:" (language-learning-app), so our data is easy to
 *   find for export/import and never clashes with other sites' data.
 * - Values are stored as JSON.
 * - Errors (private browsing, storage full, broken data) never crash the app.
 *
 * Progress is kept per course, without the modules having to know about it:
 * in the English course, readJSON("words") reads "lla:en:words". The German course keeps the
 * plain names it always had, so progress and backups from before still work. Swedish uses "lla:sv:".
 * Keys in SHARED are the same in both courses.
 */

const PREFIX = "lla:";
/** Where a course keeps its own keys. The German course has no prefix (it was first). */
const COURSE_PREFIXES: Record<string, string> = { en: "en:", sv: "sv:" };

/** Settings and totals that belong to the learner, not to a course. */
const SHARED = new Set([
  "course",
  "activity", // XP, level, streak, practice time
  "activity:last",
  "xp:level-seen",
  "profile:name",
  "account:reminder-hidden-until",
  "settings:theme",
  "settings:app-language",
  "settings:daily-goal",
  "settings:plan",
  "settings:on-device-ai",
]);

/** The name a key is really stored under, for the current course. */
function storedKey(key: string): string {
  if (SHARED.has(key)) return key;
  return (COURSE_PREFIXES[String(readStored<unknown>("course", "de"))] ?? "") + key;
}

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

// ---------- For the current course (use these in modules) ----------

/** Reads a value. Returns `fallback` if nothing is stored or the data is unreadable. */
export function readJSON<T>(key: string, fallback: T): T {
  return readStored(storedKey(key), fallback);
}

/** Saves a value. Returns false if the browser refused (e.g. storage is full). */
export function writeJSON(key: string, value: unknown): boolean {
  return writeStored(storedKey(key), value);
}

/** The keys of the current course, plus the shared ones, by the names used with readJSON. */
export function listKeys(): string[] {
  return listStoredKeys()
    .map((stored) => {
      const prefix = Object.values(COURSE_PREFIXES).find((p) => stored.startsWith(p)) ?? "";
      return stored.slice(prefix.length);
    })
    .filter((key, i, keys) => keys.indexOf(key) === i && readStored(storedKey(key), null) !== null);
}

// ---------- Exactly as stored, both courses (for backup and account sync) ----------

export function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeStored(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    notify(key);
    return true;
  } catch {
    return false;
  }
}

export function removeStored(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
    notify(key);
  } catch {
    // Nothing to do: storage is unavailable.
  }
}

/** All of this app's keys (without "lla:"), e.g. "words" and "en:words". */
export function listStoredKeys(): string[] {
  try {
    return Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .map((key) => key.slice(PREFIX.length));
  } catch {
    return [];
  }
}
