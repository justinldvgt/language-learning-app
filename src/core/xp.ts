/**
 * XP and levels. Nothing extra is stored: XP is calculated from the activity log,
 * so practice from before XP existed counts too.
 * - every correct answer = 5 XP
 * - finishing the daily plan = 50 XP (each course has its own plan)
 * - every 500 XP = next level (everyone starts at level 1)
 */
import type { ActivityLog, DayActivity } from "./activity.ts";
import { getCourse, otherLanguage, type Course } from "./course.ts";

export const XP_PER_CORRECT = 5;
export const PLAN_XP = 50;
export const XP_PER_LEVEL = 500;

export function dayXp(day: DayActivity | undefined): number {
  if (!day) return 0;
  const plansDone = [day, day.en, day.sv].filter((plan) => plan?.planDone).length;
  return day.correct * XP_PER_CORRECT + plansDone * PLAN_XP;
}

export function totalXp(log: ActivityLog): number {
  return Object.values(log).reduce((sum, day) => sum + dayXp(day), 0);
}

/** The level, and how many XP of the current level are already collected. */
export function getLevel(xp: number): { level: number; xpInLevel: number } {
  return { level: 1 + Math.floor(xp / XP_PER_LEVEL), xpInLevel: xp % XP_PER_LEVEL };
}

export type Reward = { icon: string; german: string; english: string; swedish: string };

/** One badge per level up, starting with level 2. Each badge is also a word to learn. */
const REWARDS: Reward[] = [
  { icon: "🥨", german: "die Brezel", english: "pretzel", swedish: "en kringla" },
  { icon: "🧀", german: "der Käse", english: "cheese", swedish: "en ost" },
  { icon: "🍫", german: "die Schokolade", english: "chocolate", swedish: "en choklad" },
  { icon: "🚲", german: "das Fahrrad", english: "bicycle", swedish: "en cykel" },
  { icon: "⚽", german: "der Fußball", english: "football", swedish: "en fotboll" },
  { icon: "🎡", german: "das Riesenrad", english: "Ferris wheel", swedish: "ett pariserhjul" },
  { icon: "🏰", german: "das Schloss", english: "castle", swedish: "ett slott" },
  { icon: "🚀", german: "die Rakete", english: "rocket", swedish: "en raket" },
  { icon: "🏆", german: "der Pokal", english: "trophy", swedish: "en pokal" },
  { icon: "👑", german: "die Krone", english: "crown", swedish: "en krona" },
];
const LATER_REWARD: Reward = { icon: "🏅", german: "die Medaille", english: "medal", swedish: "en medalj" };

/** The badge for reaching this level (none for level 1). */
export function getReward(level: number): Reward | null {
  return level < 2 ? null : (REWARDS[level - 2] ?? LATER_REWARD);
}

/** A badge's name in the language you learn, and what it means. */
export function badgeNames(reward: Reward, course: Course = getCourse()): [learned: string, meaning: string] {
  const names = { de: reward.german, en: reward.english, sv: reward.swedish };
  return [names[course], names[otherLanguage(course)]];
}
