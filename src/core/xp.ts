/**
 * XP and levels. Nothing extra is stored: XP is calculated from the activity log,
 * so practice from before XP existed counts too.
 * - every correct answer = 5 XP
 * - finishing the daily plan = 50 XP (each course has its own plan)
 * - every 500 XP = next level (everyone starts at level 1)
 */
import type { ActivityLog, DayActivity } from "./activity.ts";

export const XP_PER_CORRECT = 5;
export const PLAN_XP = 50;
export const XP_PER_LEVEL = 500;

export function dayXp(day: DayActivity | undefined): number {
  if (!day) return 0;
  return day.correct * XP_PER_CORRECT + (day.planDone ? PLAN_XP : 0) + (day.en?.planDone ? PLAN_XP : 0);
}

export function totalXp(log: ActivityLog): number {
  return Object.values(log).reduce((sum, day) => sum + dayXp(day), 0);
}

/** The level, and how many XP of the current level are already collected. */
export function getLevel(xp: number): { level: number; xpInLevel: number } {
  return { level: 1 + Math.floor(xp / XP_PER_LEVEL), xpInLevel: xp % XP_PER_LEVEL };
}

export type Reward = { icon: string; german: string; english: string };

/** One badge per level up, starting with level 2. Each badge is also a German word. */
const REWARDS: Reward[] = [
  { icon: "🥨", german: "die Brezel", english: "pretzel" },
  { icon: "🧀", german: "der Käse", english: "cheese" },
  { icon: "🍫", german: "die Schokolade", english: "chocolate" },
  { icon: "🚲", german: "das Fahrrad", english: "bicycle" },
  { icon: "⚽", german: "der Fußball", english: "football" },
  { icon: "🎡", german: "das Riesenrad", english: "Ferris wheel" },
  { icon: "🏰", german: "das Schloss", english: "castle" },
  { icon: "🚀", german: "die Rakete", english: "rocket" },
  { icon: "🏆", german: "der Pokal", english: "trophy" },
  { icon: "👑", german: "die Krone", english: "crown" },
];
const LATER_REWARD: Reward = { icon: "🏅", german: "die Medaille", english: "medal" };

/** The badge for reaching this level (none for level 1). */
export function getReward(level: number): Reward | null {
  return level < 2 ? null : (REWARDS[level - 2] ?? LATER_REWARD);
}
