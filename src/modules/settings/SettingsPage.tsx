import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Link } from "react-router";
import { backupFileName, createBackup, deleteAllData, parseBackup, restoreBackup } from "../../core/backup.ts";
import type { Level } from "../../core/content/index.ts";
import { CourseSwitch } from "../../core/ui/CourseSwitch.tsx";
import { courseInfo, getCourse } from "../../core/course.ts";
import { toDayKey } from "../../core/dates.ts";
import { getDailyGoal, setDailyGoal } from "../../core/goal.ts";
import { buildReminderIcs, getPracticePlan, setPracticePlan, WEEKDAYS, type PracticePlan, type Weekday } from "../../core/pacing.ts";
import { updateName } from "../../core/cloud/auth.ts";
import { useAccount } from "../../core/cloud/useAccount.ts";
import { getName, setName } from "../../core/profile.ts";
import { ALL_LEVELS, applyTheme, getLevelFilter, getTheme, setLevelFilter, setTheme, type Theme } from "../../core/settings.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";

const GOAL_PRESETS = [10, 20, 30, 50];
const THEMES: { id: Theme; label: string }[] = [
  { id: "system", label: "💻 Device" },
  { id: "light", label: "☀️ Light" },
  { id: "dark", label: "🌙 Dark" },
];
const LEVEL_INFO: Record<Level, string> = { A1: "Beginner", A2: "Elementary" };

/** A row of toggle buttons where one (or more) can be selected. */
function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-11 flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
        active
          ? "gel border-transparent text-stone-950"
          : "border-stone-300 glass-field dark:border-white/20"
      }`}
    >
      {children}
    </button>
  );
}

type Message = { kind: "ok" | "error"; text: string } | null;

/** Settings: daily goal, levels, theme, backup and reset. Everything saves immediately. */
export default function SettingsPage() {
  const [goal, setGoalState] = useState(getDailyGoal);
  const [levels, setLevelsState] = useState(getLevelFilter);
  const [theme, setThemeState] = useState(getTheme);
  const [message, setMessage] = useState<Message>(null);
  const [name, setNameState] = useState(getName);
  const { session } = useAccount();
  const [plan, setPlanState] = useState<PracticePlan>(getPracticePlan);
  const fileInput = useRef<HTMLInputElement>(null);

  function changeGoal(value: number) {
    if (!Number.isFinite(value) || value < 1) return;
    const next = Math.min(500, Math.round(value));
    setDailyGoal(next);
    setGoalState(next);
  }

  function toggleLevel(level: Level) {
    const next = levels.includes(level) ? levels.filter((l) => l !== level) : [...levels, level];
    if (next.length === 0) return; // At least one level must stay on.
    const sorted = ALL_LEVELS.filter((l) => next.includes(l));
    setLevelFilter(sorted);
    setLevelsState(sorted);
  }

  function changePlan(next: PracticePlan) {
    if (next.days.length === 0) return; // At least one day stays on.
    setPracticePlan(next);
    setPlanState(next);
  }

  function toggleDay(day: Weekday) {
    const days = plan.days.includes(day) ? plan.days.filter((d) => d !== day) : [...plan.days, day].sort();
    changePlan({ ...plan, days });
  }

  /** Downloads a calendar file; opening it adds a repeating reminder to the phone's or computer's calendar. */
  function downloadReminder() {
    const appUrl = window.location.href.split("#")[0];
    const ics = buildReminderIcs(plan, appUrl, toDayKey());
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "canamany-reminder.ics";
    link.click();
    URL.revokeObjectURL(url);
  }

  function changeTheme(next: Theme) {
    setTheme(next);
    setThemeState(next);
  }

  /** Reads all values again, e.g. after restoring a backup or deleting data. */
  function reload() {
    setGoalState(getDailyGoal());
    setLevelsState(getLevelFilter());
    setThemeState(getTheme());
    setNameState(getName());
    setPlanState(getPracticePlan());
    applyTheme(); // show the (possibly restored) theme without saving anything
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(createBackup(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = backupFileName();
    link.click();
    URL.revokeObjectURL(url);
    setMessage({ kind: "ok", text: "Backup saved to your downloads." });
  }

  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow choosing the same file again later
    if (!file) return;
    const result = parseBackup(await file.text());
    if ("error" in result) {
      setMessage({ kind: "error", text: result.error });
      return;
    }
    const date = new Date(result.backup.exportedAt).toLocaleDateString("en-GB", { dateStyle: "medium" });
    if (!window.confirm(`Restore the backup from ${date}? This replaces all your current progress and settings.`)) return;
    restoreBackup(result.backup);
    reload();
    setMessage({ kind: "ok", text: `Backup from ${date} restored.` });
  }

  function resetAll() {
    if (!window.confirm("Delete all progress and settings in this browser, in both courses? This can't be undone. Tip: save a backup first.")) return;
    deleteAllData();
    reload();
    setMessage({ kind: "ok", text: "All progress and settings were deleted." });
  }

  return (
    <div className="space-y-4">
      <PageHeader icon="⚙️" title="Settings" description="Changes are saved right away, in this browser only." />

      <Card>
        <label className="block">
          <span className="font-semibold">Your name</span>
          <span className="mt-1 block text-sm text-stone-600 dark:text-stone-400">
            Optional, for a personal greeting. {session ? "Saved in your account." : "Stays on this device."}
          </span>
          <input
            value={name}
            onChange={(event) => {
              setNameState(event.target.value);
              setName(event.target.value);
            }}
            onBlur={() => session && updateName(name).catch(() => undefined)}
            maxLength={40}
            autoComplete="given-name"
            placeholder="e.g. Anna"
            className="mt-2 w-full rounded-xl border border-stone-300 glass-field px-3 py-2 outline-none focus:border-amber-500 dark:border-white/20"
          />
        </label>
      </Card>

      <Card>
        <h2 className="font-semibold">Course</h2>
        <p className="mt-1 mb-3 text-sm text-stone-600 dark:text-stone-400">
          Which language you learn. Each course keeps its own words, levels, history and best scores. XP, streak and daily goal are shared.
        </p>
        <CourseSwitch />
      </Card>

      <Card>
        <h2 className="font-semibold">Daily goal</h2>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">How many answers you want to give each day.</p>
        <div className="mt-3 flex gap-2">
          {GOAL_PRESETS.map((preset) => (
            <Choice key={preset} active={goal === preset} onClick={() => changeGoal(preset)}>
              {preset}
            </Choice>
          ))}
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm">
          Custom:
          <input
            type="number"
            min={1}
            max={500}
            value={goal}
            onChange={(event) => changeGoal(event.target.valueAsNumber)}
            className="w-24 rounded-lg border border-stone-300 glass-field px-2 py-1 tabular-nums dark:border-white/20"
          />
          answers per day
        </label>
      </Card>

      <Card>
        <h2 className="font-semibold">Practice days</h2>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          Pick days that fit your week. With fewer than 7 days, your streak counts weeks instead of days, so a day off
          doesn't break it.
        </p>
        <div className="mt-3 grid grid-cols-7 gap-1" role="group" aria-label="Practice days">
          {WEEKDAYS.map((w) => (
            <button
              key={w.day}
              type="button"
              aria-pressed={plan.days.includes(w.day)}
              onClick={() => toggleDay(w.day)}
              className={`min-h-11 rounded-xl border text-sm font-medium ${
                plan.days.includes(w.day)
                  ? "gel border-transparent text-stone-950"
                  : "border-stone-300 glass-field dark:border-white/20"
              }`}
            >
              {w.short}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
          {plan.days.length === 7 ? "Every day: daily streak." : `${plan.days.length} ${plan.days.length === 1 ? "day" : "days"} a week: weekly streak.`}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm">
            Reminder at
            <input
              type="time"
              value={plan.time}
              onChange={(event) => event.target.value && changePlan({ ...plan, time: event.target.value })}
              className="rounded-lg border border-stone-300 glass-field px-2 py-1 tabular-nums dark:border-white/20"
            />
          </label>
          <Button variant="secondary" onClick={downloadReminder} className="flex-1">
            📅 Add reminder to calendar
          </Button>
        </div>
        <p className="mt-2 text-xs text-stone-500">
          Downloads a calendar file. Open it to add a repeating reminder on these days to your phone's or computer's
          calendar. Changed your days? Delete the old reminder and add the new one.
        </p>
      </Card>

      <Card>
        <h2 className="font-semibold">Levels</h2>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          Which words to practise in the {courseInfo().language} course. At least one level stays on.
        </p>
        <div className="mt-3 flex gap-2">
          {ALL_LEVELS.map((level) => (
            <Choice key={level} active={levels.includes(level)} onClick={() => toggleLevel(level)}>
              {level} <span className="font-normal">· {LEVEL_INFO[level]}</span>
            </Choice>
          ))}
        </div>
        {getCourse() === "de" && (
          <Link to="/level-test" className="mt-2 inline-block text-sm text-amber-700 underline dark:text-amber-400">
            Not sure? Take the 2-minute level test
          </Link>
        )}
      </Card>

      <Card>
        <h2 className="font-semibold">Appearance</h2>
        <div className="mt-3 flex gap-2">
          {THEMES.map((t) => (
            <Choice key={t.id} active={theme === t.id} onClick={() => changeTheme(t.id)}>
              {t.label}
            </Choice>
          ))}
        </div>
        <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">"Device" follows your phone's or computer's setting.</p>
      </Card>

      <Card>
        <h2 className="font-semibold">Backup</h2>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          {session
            ? "Your progress is saved in your account. A backup file is an extra copy for yourself."
            : "Your progress is stored only in this browser. Save a backup file to keep it safe or to move it to another device."}
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <Button onClick={exportBackup} className="flex-1">
            ⬇️ Save backup
          </Button>
          <Button variant="secondary" onClick={() => fileInput.current?.click()} className="flex-1">
            ⬆️ Restore backup
          </Button>
          <input ref={fileInput} type="file" accept="application/json,.json" onChange={importBackup} className="hidden" />
        </div>
        {message && (
          <p
            role="status"
            className={`mt-3 text-sm ${message.kind === "ok" ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}
          >
            {message.text}
          </p>
        )}
      </Card>

      <Card>
        <h2 className="font-semibold">Start over</h2>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          Deletes all progress (both courses) and settings stored by this app in this browser.
        </p>
        <button
          type="button"
          onClick={resetAll}
          className="mt-3 rounded-xl border border-rose-300 px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-400 dark:hover:bg-rose-950"
        >
          Delete all progress
        </button>
      </Card>
    </div>
  );
}
