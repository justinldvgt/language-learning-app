import type { ReactNode } from "react";
import type { Level } from "../content/index.ts";
import { msg, t } from "../i18n/index.ts";
import { getCourseLevels, getLevelFilter, hasModuleLevels } from "../settings.ts";
import { Card } from "./Card.tsx";

const LEVEL_INFO: Record<Level, string> = { A1: msg("Beginner"), A2: msg("Elementary"), B1: msg("Intermediate"), B2: msg("Upper intermediate") };

function LevelButton({ active, onClick, label, children }: { active: boolean; onClick: () => void; label?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`min-h-11 flex-1 rounded-xl border px-2 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-amber-500 ${
        active ? "gel border-transparent text-stone-950" : "border-stone-300 glass-field dark:border-white/20"
      }`}
    >
      {children}
    </button>
  );
}

const describeLevel = (level: Level) => `${level} · ${t(LEVEL_INFO[level])}`;

/** The learner's general level: one button per level, several can be on. `compact` = one row without explanations. */
export function LevelToggles({ levels, onChange, compact = false }: { levels: Level[]; onChange: (levels: Level[]) => void; compact?: boolean }) {
  const all = getCourseLevels();
  function toggle(level: Level) {
    const next = all.filter((l) => (l === level ? !levels.includes(l) : levels.includes(l)));
    if (next.length > 0) onChange(next); // At least one level must stay on.
  }
  return (
    <div className={compact || all.length <= 2 ? "flex gap-2" : "grid grid-cols-2 gap-2"}>
      {all.map((level) => (
        <LevelButton key={level} active={levels.includes(level)} onClick={() => toggle(level)} label={describeLevel(level)}>
          {level}
          {!compact && <span className="font-normal"> · {t(LEVEL_INFO[level])}</span>}
        </LevelButton>
      ))}
    </div>
  );
}

type LevelPickerProps = {
  /** null = the learner's general level. */
  choice: Level[] | null;
  onChange: (choice: Level[] | null) => void;
  /** The levels this module has content for. Default: all of the course. */
  available?: Level[];
  /** True if A2 words are mixed into the general level right now. */
  refreshes?: boolean;
};

/** "Choose your level" at the top of a module. The choice only counts for this module. Hidden in courses with two levels. */
export function LevelPicker({ choice, onChange, available = getCourseLevels(), refreshes = false }: LevelPickerProps) {
  if (!hasModuleLevels()) return null;
  const isAll = choice !== null && choice.length > 1;
  return (
    <Card className="mb-4">
      <section aria-label={t("Choose your level")}>
        <h2 className="font-semibold">{t("Choose your level")}</h2>
        <div className="mt-3 flex gap-2">
          <LevelButton active={choice === null} onClick={() => onChange(null)}>
            {t("My level")} <span className="font-normal">({getLevelFilter().join(" + ")})</span>
          </LevelButton>
          <LevelButton active={isAll} onClick={() => onChange(available)}>{t("All levels")}</LevelButton>
        </div>
        <div className="mt-2 flex gap-2">
          {available.map((level) => (
            <LevelButton key={level} active={!isAll && choice?.[0] === level} onClick={() => onChange([level])} label={describeLevel(level)}>
              {level}
            </LevelButton>
          ))}
        </div>
        <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
          {t("Only for this mode. The other modes keep their own level.")}
          {refreshes && <> {t("Now and then an A2 word comes up to refresh it.")}</>}
        </p>
      </section>
    </Card>
  );
}
