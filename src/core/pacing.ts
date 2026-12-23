/**
 * Flexible pacing: the learner picks their practice days (e.g. Mon, Wed, Fri) and a time.
 * - Fewer than 7 days: Progress shows a weekly goal and a weekly streak instead of a daily streak.
 * - A calendar file (.ics) with a repeating reminder can be downloaded: free, no backend.
 */
import { courseInfo } from "./course.ts";
import type { DayKey } from "./dates.ts";
import { addDays } from "./dates.ts";
import { readJSON, writeJSON } from "./storage.ts";
import { msg, t } from "./i18n/index.ts";

/** 0 = Monday … 6 = Sunday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export const WEEKDAYS: { day: Weekday; short: string; ics: string }[] = [
  { day: 0, short: msg("Mo"), ics: "MO" },
  { day: 1, short: msg("Tu"), ics: "TU" },
  { day: 2, short: msg("We"), ics: "WE" },
  { day: 3, short: msg("Th"), ics: "TH" },
  { day: 4, short: msg("Fr"), ics: "FR" },
  { day: 5, short: msg("Sa"), ics: "SA" },
  { day: 6, short: msg("Su"), ics: "SU" },
];

export type PracticePlan = {
  days: Weekday[];
  /** "HH:MM", 24 hours. */
  time: string;
};

const KEY = "settings:plan";
export const DEFAULT_PLAN: PracticePlan = { days: [0, 1, 2, 3, 4, 5, 6], time: "18:00" };

export function getPracticePlan(): PracticePlan {
  const plan = readJSON<Partial<PracticePlan>>(KEY, DEFAULT_PLAN);
  const days = Array.isArray(plan.days) ? WEEKDAYS.map((w) => w.day).filter((d) => plan.days!.includes(d)) : [];
  const time = typeof plan.time === "string" && /^\d\d:\d\d$/.test(plan.time) ? plan.time : DEFAULT_PLAN.time;
  return { days: days.length > 0 ? days : DEFAULT_PLAN.days, time };
}

export function setPracticePlan(plan: PracticePlan): void {
  writeJSON(KEY, plan);
}

/** 0 = Monday … 6 = Sunday. */
export function weekdayOf(day: DayKey): Weekday {
  const [y, m, d] = day.split("-").map(Number);
  return ((new Date(y, m - 1, d).getDay() + 6) % 7) as Weekday;
}

/** Monday of the week that contains this day. */
export function weekStart(day: DayKey): DayKey {
  return addDays(day, -weekdayOf(day));
}

/** Days practised per week, and how many weeks in a row reached the target. */
export function getWeekStats(
  practisedDays: DayKey[],
  today: DayKey,
  target: number,
): { thisWeek: number; current: number; best: number } {
  const perWeek = new Map<DayKey, number>();
  for (const day of practisedDays) perWeek.set(weekStart(day), (perWeek.get(weekStart(day)) ?? 0) + 1);
  const reached = (week: DayKey) => (perWeek.get(week) ?? 0) >= target;

  const thisWeekStart = weekStart(today);
  // The current week counts once the target is reached; until then the streak isn't broken yet.
  let week = reached(thisWeekStart) ? thisWeekStart : addDays(thisWeekStart, -7);
  let current = 0;
  while (reached(week)) {
    current += 1;
    week = addDays(week, -7);
  }

  let best = 0;
  let run = 0;
  let previous: DayKey | null = null;
  for (const w of [...perWeek.keys()].filter(reached).sort()) {
    run = previous !== null && addDays(previous, 7) === w ? run + 1 : 1;
    best = Math.max(best, run);
    previous = w;
  }
  return { thisWeek: perWeek.get(thisWeekStart) ?? 0, current, best: Math.max(best, current) };
}

/**
 * A calendar file with one repeating reminder on the chosen days.
 * The time is "floating" (no time zone), so it stays at e.g. 18:00 wherever you are.
 */
export function buildReminderIcs(plan: PracticePlan, appUrl: string, today: DayKey, uid = "canamany-practice"): string {
  // Start on the first planned day from today on, so calendars don't add an extra reminder today.
  let first = today;
  for (let i = 0; i < 7 && !plan.days.includes(weekdayOf(first)); i++) first = addDays(first, 1);
  const date = first.replace(/-/g, "");
  const time = plan.time.replace(":", "") + "00";
  const byDay = plan.days.map((d) => WEEKDAYS[d].ics).join(",");
  const { flag } = courseInfo();
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Canamany//Practice reminder//EN",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${date}T000000Z`,
    `DTSTART:${date}T${time}`,
    "DURATION:PT10M",
    `RRULE:FREQ=WEEKLY;BYDAY=${byDay}`,
    `SUMMARY:${flag} ${t("{language} practice")} (Canamany)`,
    `DESCRIPTION:${t("A few minutes of {language}. Open {url}", { url: appUrl })}`,
    `URL:${appUrl}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${t("Time for {language}!")}`,
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}
