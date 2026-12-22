/**
 * The "log in to save your progress" reminder on the start page.
 * "Not now" hides it for a few days, so it reminds without nagging.
 */
import { addDays, toDayKey, type DayKey } from "../dates.ts";
import { readJSON, writeJSON } from "../storage.ts";

const KEY = "account:reminder-hidden-until";
export const HIDE_DAYS = 3;

/** Pure rule (tested): only for people who aren't logged in, and not while hidden. */
export function shouldRemind(state: { configured: boolean; loggedIn: boolean; hiddenUntil: DayKey | null; today: DayKey }): boolean {
  if (!state.configured || state.loggedIn) return false;
  return !state.hiddenUntil || state.today >= state.hiddenUntil;
}

/**
 * Rule (tested): XP, levels and streaks are only shown to people who are logged in.
 * They are still counted, so they appear after logging in.
 * If accounts are switched off, nobody could log in, so everyone sees them.
 */
export function showsRewards(state: { configured: boolean; loggedIn: boolean }): boolean {
  return state.loggedIn || !state.configured;
}

export function getHiddenUntil(): DayKey | null {
  const value = readJSON<unknown>(KEY, null);
  return typeof value === "string" ? value : null;
}

export function hideReminder(today: DayKey = toDayKey()): void {
  writeJSON(KEY, addDays(today, HIDE_DAYS));
}
