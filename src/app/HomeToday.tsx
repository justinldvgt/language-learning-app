import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router";
import { useShowsRewards } from "../core/cloud/useAccount.ts";
import { getDayPlan } from "../core/activity.ts";
import { getAllWords, getWords } from "../core/content/index.ts";
import { courseInfo, getCourse } from "../core/course.ts";
import { getDailyPlan } from "../core/dailyPlan.ts";
import { toDayKey } from "../core/dates.ts";
import { markWord } from "../core/emphasis.ts";
import { getDailyGoal } from "../core/goal.ts";
import { getAllCardStates, isLearned } from "../core/srs/index.ts";
import { Card } from "../core/ui/Card.tsx";
import { Rich } from "../core/ui/Rich.tsx";
import { SpeakButton } from "../core/ui/SpeakButton.tsx";
import { useActivity } from "../core/useActivity.ts";
import { useToday } from "../core/useToday.ts";
import { pickOfDay } from "../core/wordOfDay.ts";
import { exampleOf, learnText, meaningText } from "../core/words.ts";
import { getWordProgress, isWordLearned } from "../core/wordProgress.ts";
import { dayXp, getLevel, getReward, PLAN_XP, totalXp, XP_PER_CORRECT, XP_PER_LEVEL } from "../core/xp.ts";
import { isChristmasSeason } from "../modules/christmas/season.ts";
import { getModules } from "../modules/registry.ts";
import { t } from "../core/i18n/index.ts";

function Box(props: { to: string; title: string; value: ReactNode; of?: string; percent: number; note: string; className?: string }) {
  const { to, title, value, of, percent, note, className = "" } = props;
  return (
    <Link
      to={to}
      className={`glass block rounded-3xl p-4 transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-amber-500 motion-reduce:hover:translate-y-0 ${className}`}
    >
      <span className="block text-sm font-bold">{title}</span>
      <span className="mt-1 block text-3xl font-black tabular-nums">
        {value}
        {of && <span className="text-base font-bold text-stone-500"> {of}</span>}
      </span>
      <span
        className="mt-2 block h-2.5 overflow-hidden rounded-full glass-inset"
        role="progressbar"
        aria-label={title}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <span className="block h-full rounded-full bar-fill" style={{ width: `${percent}%` }} />
      </span>
      <span className="mt-2 block text-xs text-stone-700 dark:text-stone-300">{note}</span>
    </Link>
  );
}

const share = (part: number, whole: number) => (whole > 0 ? Math.min(100, Math.round((part / whole) * 100)) : 0);

/** Start page: today's goal, the level (only when logged in) and how much of the course is learned. */
export function Dashboard() {
  const showRewards = useShowsRewards();
  const log = useActivity();
  const today = toDayKey();
  const goal = getDailyGoal();
  const answers = log[today]?.answers ?? 0;
  const { level, xpInLevel } = getLevel(totalXp(log));

  const progress = getWordProgress(today);
  const cards = getAllCardStates();
  const words = getAllWords();
  const learned = words.filter((w) => isWordLearned(progress[w.key]) || isLearned(cards[w.key])).length;

  return (
    <section aria-label={t("Your progress")} className={`mb-4 grid grid-cols-2 gap-3 ${showRewards ? "sm:grid-cols-3" : ""}`}>
      <Box
        to="/settings"
        className={showRewards ? "col-span-2 sm:col-span-1" : ""}
        title={t("🎯 Today's goal")}
        value={answers}
        of={t("/ {goal} answers", { goal })}
        percent={share(answers, goal)}
        note={`${answers >= goal ? t("🎉 Goal reached!") : t("{n} to go", { n: goal - answers })}${showRewards ? t(" · {n} XP today", { n: dayXp(log[today]) }) : ""}`}
      />
      {showRewards && (
      <Box
        to="/progress"
        title={t("{icon} XP level", { icon: getReward(level)?.icon ?? "🌱" })}
        value={level}
        percent={share(xpInLevel, XP_PER_LEVEL)}
        note={t("{n} XP to level {level}", { n: XP_PER_LEVEL - xpInLevel, level: level + 1 })}
      />
      )}
      <Box
        to="/progress"
        title={t("{flag} {language} course", { flag: courseInfo().flag })}
        value={`${share(learned, words.length)}%`}
        percent={share(learned, words.length)}
        note={t("{learned} of {words} words learned", { learned, words: words.length })}
      />
    </section>
  );
}

/** Start page: today's exercises. Finishing all of them earns bonus XP. */
export function DailyPlan() {
  const showRewards = useShowsRewards();
  const log = useActivity();
  const today = toDayKey();
  const entry = getDayPlan(log[today]);
  const modules = getModules();
  const done = entry.planDone === true;
  const tasks = getDailyPlan(today).flatMap((task) => {
    const module = modules.find((m) => m.id === task.moduleId);
    const suggestion = module?.getSuggestion?.();
    return module ? [{ ...task, module, suggestion, count: Math.min(entry.modules?.[task.moduleId] ?? 0, task.target) }] : [];
  });

  return (
    <Card className="mb-4">
      <section aria-label={t("Today's plan")}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">{t("🗓️ Today's plan")}</h2>
          {(showRewards || done) && (
            <span className={`rounded-full px-3 py-1 text-sm font-bold ${done ? "bg-emerald-700 text-white" : "gel text-stone-950"}`}>
              {!showRewards ? t("✓ Done") : done ? t("✓ +{bonus} XP earned", { bonus: PLAN_XP }) : t("+{bonus} XP", { bonus: PLAN_XP })}
            </span>
          )}
        </div>
        <ul className="mt-3 space-y-2">
          {tasks.map(({ module, suggestion, text, count, target }) => (
            <li key={module.id}>
              <Link
                to={suggestion?.route ?? module.route}
                style={module.color ? ({ "--accent": module.color } as CSSProperties) : undefined}
                className="glass-field flex items-center gap-3 rounded-2xl border border-stone-300 p-3 transition hover:border-(--accent) focus-visible:outline-2 focus-visible:outline-(--accent) dark:border-white/20"
              >
                <span aria-hidden="true" className="gel icon-tile flex size-11 shrink-0 items-center justify-center rounded-xl text-2xl">
                  {module.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block leading-tight font-bold">{module.title}</span>
                  <span className="block text-sm text-stone-700 dark:text-stone-300">{suggestion ? t("Today: {title}", { title: t(suggestion.title) }) : t(text)}</span>
                </span>
                <span className="shrink-0 font-bold tabular-nums">
                  {count >= target ? (
                    <>
                      <span aria-hidden="true">✅</span>
                      <span className="sr-only">{t("Done")}</span>
                    </>
                  ) : (
                    `${count}/${target}`
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {(showRewards || done) && (
          <p className="mt-3 text-sm text-stone-700 dark:text-stone-300">
            {done ? t("All done for today. Super! ") : ""}
            {showRewards && t("Every correct answer gives +{perAnswer} XP, in all modes.", { perAnswer: XP_PER_CORRECT })}
          </p>
        )}
      </section>
    </Card>
  );
}

/** Start page: a new word every day, at the learner's level (Christmas words around Christmas). */
export function WordOfDay() {
  const today = useToday();
  const christmas = isChristmasSeason();
  const word = pickOfDay(
    getWords().filter((w) => (w.topicId === "christmas") === christmas && w.type !== "number"),
    today,
  );
  if (!word) return null;
  const text = learnText(word);
  const example = exampleOf(word);
  return (
    <section aria-label={t("Word of the day")} className="word-of-day glass-solid mr-2 mb-6 rounded-3xl p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xs font-bold tracking-widest text-stone-500 uppercase">
            {christmas ? "🎄" : "☀️"} {word.type === "phrase" ? t("Phrase of the day") : t("Word of the day")}
          </h2>
          <p lang={getCourse()} className="mt-2 text-3xl leading-tight font-black break-words text-(--accent-text) sm:text-4xl">
            {text}
          </p>
          <p className="mt-1 text-lg text-stone-700 dark:text-stone-300">{meaningText(word)}</p>
        </div>
        <SpeakButton text={text} />
      </div>
      <div className="mt-4 flex items-center gap-3 border-l-4 border-[#ffb800] pl-4">
        <div className="min-w-0 flex-1">
          <p lang={getCourse()} className="text-lg">
            <Rich text={markWord(example.text, example.highlight)} />
          </p>
          <p className="text-sm text-stone-700 dark:text-stone-300">{example.translation}</p>
        </div>
        <SpeakButton text={example.text} size="sm" />
      </div>
    </section>
  );
}
