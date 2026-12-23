/**
 * Backup: save all progress and settings to a JSON file, and restore it later
 * (e.g. on another device or browser). Everything the app stores is under "lla:" keys.
 */
import { listStoredKeys, readStored, removeStored, writeStored } from "./storage.ts";
import { t } from "./i18n/index.ts";

const APP = "language-learning-app";
const VERSION = 1;

export type Backup = {
  app: typeof APP;
  version: number;
  exportedAt: string;
  /** Every stored key (without the "lla:" prefix) and its value: both courses. */
  data: Record<string, unknown>;
};

/** Collects everything the app has stored. */
export function createBackup(now: Date = new Date()): Backup {
  const data: Record<string, unknown> = {};
  for (const key of listStoredKeys()) data[key] = readStored<unknown>(key, null);
  return { app: APP, version: VERSION, exportedAt: now.toISOString(), data };
}

/** A file name like "canamany-backup-2026-12-19.json". */
export function backupFileName(now: Date = new Date()): string {
  return `canamany-backup-${now.toISOString().slice(0, 10)}.json`;
}

/**
 * Checks a file's text. Returns the backup, or an error message in plain English.
 * Pure (no storage), so it can be tested.
 */
export function parseBackup(text: string): { backup: Backup } | { error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { error: t("This file isn't valid JSON. Please choose a backup file made by this app.") };
  }
  const value = parsed as Partial<Backup> | null;
  if (!value || typeof value !== "object" || value.app !== APP || typeof value.data !== "object" || value.data === null) {
    return { error: t("This file isn't a backup from this app.") };
  }
  if (typeof value.version !== "number" || value.version > VERSION) {
    return { error: t("This backup was made by a newer version of the app.") };
  }
  return { backup: value as Backup };
}

/** Replaces all stored data with the backup's data. */
export function restoreBackup(backup: Backup): void {
  deleteAllData();
  for (const [key, value] of Object.entries(backup.data)) writeStored(key, value);
}

/** Deletes all progress and settings of this app (only "lla:" keys, nothing else). */
export function deleteAllData(): void {
  for (const key of listStoredKeys()) removeStored(key);
}
