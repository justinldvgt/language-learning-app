import { Link } from "react-router";
import { getActivity, getMistakes } from "../../core/activity.ts";
import { useShowsRewards } from "../../core/cloud/useAccount.ts";
import { getAllWords, getTopics, getWord, getWords } from "../../core/content/index.ts";
import { courseInfo } from "../../core/course.ts";
import { toDayKey } from "../../core/dates.ts";
import { getDailyGoal } from "../../core/goal.ts";
import { getPracticePlan, getWeekStats } from "../../core/pacing.ts";
import { getCourseLevels, getLevelFilter, getModuleLevels } from "../../core/settings.ts";
import { getAllCardStates, isLearned } from "../../core/srs/index.ts";
import { getWordProgress, isWordLearned, LEARNED_AFTER_DAYS } from "../../core/wordProgress.ts";
import { learnText, meaningText } from "../../core/words.ts";
import { badgeNames, getLevel, getReward, PLAN_XP, totalXp, XP_PER_CORRECT, XP_PER_LEVEL } from "../../core/xp.ts";
import { Card } from "../../core/ui/Card.tsx";
import { Figure } from "../../core/ui/Figure.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { Stat } from "../../core/ui/Stat.tsx";
import { DayChart } from "./DayChart.tsx";
import { DueChart } from "./DueChart.tsx";
import { accuracy, formatDuration, getDueDays, getImprovement, getLastDays, getStreaks, getTotals } from "./stats.ts";
import { t } from "../../core/i18n/index.ts";
import { Rich } from "../../core/ui/Rich.tsx";

const CHART_DAYS = 14;
/** The longest wait of a card is 14 days, so every planned card is in the chart. */
const DUE_DAYS = 14;
const TOP_MISTAKES = 8;

/** The progress dashboard. Reads everything fresh from storage on each visit. */
export default function ProgressPage() {
  const showRewards = useShowsRewards(); // XP, level and streak: only when logged in
  const today = toDayKey();
  const log = getActivity();
  const goal = getDailyGoal();
  const todayAnswers = log[today]?.answers ?? 0;
  const streak = getStreaks(log, today);
  // Flexible pacing: fewer than 7 practice days → a weekly streak instead of a daily one.
  const plan = getPracticePlan();
  const practisedDays = Object.keys(log).filter((day) => log[day].answers > 0);
  const weekly = plan.days.length < 7 ? getWeekStats(practisedDays, today, plan.days.length) : null;
  const totals = getTotals(log);
  const xp = totalXp(log);
  const { level, xpInLevel } = getLevel(xp);
  const improvement = getImprovement(log, today);
  const avgMs = totals.sessions > 0 ? totals.ms / totals.sessions : 0;

  // Words learned, from answers in all modes (and older flashcard progress).
  const cards = getAllCardStates();
  // The same words as in Flashcards with "All topics", so both pages show the same number for today.
  const cardWords = getWords({ levels: getModuleLevels("flashcards") ?? getLevelFilter() });
  const dueDays = getDueDays(cardWords.map((w) => w.key), cards, today, DUE_DAYS);
  const progress = getWordProgress(today);
  const learned = (key: string) => isWordLearned(progress[key]) || isLearned(cards[key]);
  const practised = (key: string) => progress[key] !== undefined || cards[key] !== undefined;
  const count = (words: { key: string }[]) => ({
    total: words.length,
    learned: words.filter((w) => learned(w.key)).length,
    inProgress: words.filter((w) => practised(w.key) && !learned(w.key)).length,
  });
  const topics = getTopics().map((topic) => ({ ...topic, ...count(topic.words) }));
  const allWords = getAllWords();
  const overall = count(allWords);
  // The same, split by level (two per course, four in English).
  const byLevel = getCourseLevels().map((level) => ({ level, ...count(allWords.filter((w) => w.level === level)) }));

  // Most common mistakes (words that no longer exist in the content are skipped).
  const mistakes = Object.entries(getMistakes())
    .map(([key, m]) => ({ word: getWord(key), ...m }))
    .filter((m) => m.word !== undefined)
    .sort((a, b) => b.count - a.count || b.lastDay.localeCompare(a.lastDay))
    .slice(0, TOP_MISTAKES);

  const goalPercent = Math.min(100, Math.round((todayAnswers / goal) * 100));

  return (
    <div className="space-y-4">
      <PageHeader icon="📈" title={t("Progress")} description={showRewards ? t("Your **daily goal**, **streak** and how you're improving over time.") : t("Your **daily goal** and how you're improving over time.")} />

      {totals.answers === 0 && (
        <Card className="text-center">
          <Figure name="plot" />
          <p className="font-medium">{t("No practice yet.")}</p>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400"><Rich text={t("Answer a few questions in any mode and your progress shows up here. [Start with flashcards](/flashcards)")} /></p>
        </Card>
      )}

      {/* Today: goal and (when logged in) streak */}
      <Card>
        <div className="flex items-baseline justify-between">
          <h2 className="font-semibold">{t("Today")}</h2>
          <span className="text-sm text-stone-500">
            {todayAnswers >= goal ? t("🎉 Goal reached!") : t("{n} to go", { n: goal - todayAnswers })}
          </span>
        </div>
        <div
          className="mt-3 h-3 overflow-hidden rounded-full glass-inset"
          role="progressbar"
          aria-label={t("Daily goal")}
          aria-valuemin={0}
          aria-valuemax={goal}
          aria-valuenow={Math.min(todayAnswers, goal)}
        >
          <div className="h-full rounded-full bar-fill transition-all" style={{ width: `${goalPercent}%` }} />
        </div>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{t("{todayAnswers} / {goal} answers", { todayAnswers, goal })}</p>
        {showRewards && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          {weekly ? (
            <>
              <Stat value={`🔥 ${weekly.current}`} label={weekly.current === 1 ? t("week streak") : t("weeks streak")} />
              <Stat value={`${weekly.thisWeek} / ${plan.days.length}`} label={t("days this week")} />
            </>
          ) : (
            <>
              <Stat value={`🔥 ${streak.current}`} label={streak.current === 1 ? t("day streak") : t("days streak")} />
              <Stat value={streak.best} label={t("best streak")} />
            </>
          )}
        </div>
        )}
        {showRewards && weekly && (
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            {plan.days.length === 1 ? t("Your plan: 1 practice day a week") : t("Your plan: {n} practice days a week", { n: plan.days.length })}
            {weekly.thisWeek >= plan.days.length ? t(" · ✓ reached this week!") : ""}
            {". "}
            {weekly.best === 1 ? t("Best: 1 week in a row.") : t("Best: {n} weeks in a row.", { n: weekly.best })}
          </p>
        )}
      </Card>

      {/* Flashcards that come back in the next days */}
      {totals.answers > 0 && (
        <Card>
          <h2 className="mb-1 font-semibold">{t("Coming up in flashcards")}</h2>
          <DueChart days={dueDays} />
        </Card>
      )}

      {/* Level and badges */}
      {!showRewards && (
        <Card>
          <h2 className="font-semibold">{t("🔒 XP, level and streak")}</h2>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{t("Log in to see them. What you practise now is still counted. If your account already has progress, you choose which one to keep.")}</p>
          <Link to="/account" className="mt-2 inline-block py-2 font-medium text-(--accent-text) underline underline-offset-2">{t("👤 Log in or create a free account")}</Link>
        </Card>
      )}
      {showRewards && (
      <Card>
        <h2 className="font-semibold">{t("Level {level} · {xp} XP", { level, xp })}</h2>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{t("{n} XP to level {level}. You get {perAnswer} XP for every correct answer and {bonus} XP for finishing the daily plan. Every new level earns a badge.", { n: XP_PER_LEVEL - xpInLevel, level: level + 1, perAnswer: XP_PER_CORRECT, bonus: PLAN_XP })}</p>
        {level > 1 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {Array.from({ length: Math.min(level - 1, 11) }, (_, i) => getReward(i + 2)!).map((badge) => (
              <li key={badge.german} className="glass-inset rounded-2xl px-3 py-2 text-sm">
                <span aria-hidden="true">{badge.icon}</span> <span>{badgeNames(badge)[0]}</span>
                <span className="text-stone-500"> · {badgeNames(badge)[1]}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      )}

      {/* Practice time */}
      <Card>
        <h2 className="font-semibold">{t("Practice time")}</h2>
        <p className="mt-1 text-stone-700 dark:text-stone-300">
          <Rich text={totals.sessions === 1 ? t("**{time}** in 1 session.", { time: formatDuration(totals.ms) }) : t("**{time}** in {n} sessions.", { time: formatDuration(totals.ms), n: totals.sessions })} />{" "}
          {totals.sessions > 0 && <Rich text={t("On average **{time}** per session.", { time: formatDuration(avgMs) })} />}
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <Stat value={totals.answers} label={t("answers")} />
          <Stat value={totals.days} label={totals.days === 1 ? t("day practiced") : t("days practiced")} />
          <Stat value={accuracy(totals) === null ? "–" : `${accuracy(totals)}%`} label={t("correct")} />
        </div>
      </Card>

      {/* Practice history */}
      <Card>
        <h2 className="font-semibold">{t("Practice history")}</h2>
        <p className="mt-1 text-stone-700 dark:text-stone-300">{t("Look at your last sessions again, with every question and answer.")}</p>
        <Link to="/progress/history" className="mt-2 inline-block py-2 font-medium text-(--accent-text) underline underline-offset-2">{t("🕘 Open practice history")}</Link>
      </Card>

      {/* Improvement */}
      <Card>
        <h2 className="font-semibold">{t("Improvement")}</h2>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Stat value={improvement.lastWeek === null ? "–" : `${improvement.lastWeek}%`} label={t("last week")} />
          <Stat value={improvement.thisWeek === null ? "–" : `${improvement.thisWeek}%`} label={t("this week")} />
          <Stat
            value={
              improvement.change === null
                ? "–"
                : `${improvement.change > 0 ? "▲ +" : improvement.change < 0 ? "▼ " : "■ "}${improvement.change}`
            }
            label={t("points")}
          />
        </div>
        <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
          {improvement.change === null
            ? t("Share of correct answers, compared week by week. Practise at least 10 answers in each week to see your improvement score.")
            : improvement.change > 0
              ? t("You're getting more answers right than last week. {wellDone}", { wellDone: courseInfo().wellDone })
              : improvement.change < 0
                ? t("A bit fewer right answers than last week. That's normal when you meet new words.")
                : t("Same accuracy as last week.")}
        </p>
      </Card>

      {/* Chart */}
      <Card>
        <h2 className="mb-3 font-semibold">{t("Last {days} days", { days: CHART_DAYS })}</h2>
        <DayChart days={getLastDays(log, today, CHART_DAYS)} goal={goal} />
      </Card>

      {/* Words learned per topic */}
      <Card>
        <h2 className="font-semibold">{t("Words learned ({language})")}</h2>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Stat value={`${overall.learned} / ${overall.total}`} label={t("total")} />
          {byLevel.map(({ level, learned, total }) => (
            <Stat key={level} value={`${learned} / ${total}`} label={level} />
          ))}
        </div>
        <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
          {t("A word is learned when you answer it correctly on {days} different days, in any mode, without a mistake in between.", { days: LEARNED_AFTER_DAYS })}{" "}
          {overall.inProgress > 0 && (overall.inProgress === 1 ? t("1 more word is in progress.") : t("{n} more words are in progress.", { n: overall.inProgress }))}
        </p>
        <h3 className="mt-4 text-sm font-medium text-stone-500">{t("By topic")}</h3>
        <ul className="mt-2 space-y-3">
          {topics.map((topic) => (
            <li key={topic.id}>
              <div className="flex justify-between text-sm">
                <span>
                  {topic.icon} {t(topic.title)}
                </span>
                <span className="text-stone-500 tabular-nums">
                  {topic.learned} / {topic.total}
                  {topic.inProgress > 0 && <span className="text-xs">{" "}{t("(+{inProgress} in progress)", { inProgress: topic.inProgress })}</span>}
                </span>
              </div>
              <div
                className="mt-1 h-2 overflow-hidden rounded-full glass-inset"
                role="progressbar"
                aria-label={t("{title}: words learned", { title: t(topic.title) })}
                aria-valuemin={0}
                aria-valuemax={topic.total}
                aria-valuenow={topic.learned}
                aria-valuetext={t("{learned} learned, {inProgress} in progress, of {total}", { learned: topic.learned, inProgress: topic.inProgress, total: topic.total })}
              >
                {/* Learned (solid green), then in progress (light green), with a small gap. */}
                <div className="flex h-full gap-0.5">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${(topic.learned / topic.total) * 100}%` }} />
                  <div
                    className="h-full rounded-full bg-emerald-200 dark:bg-emerald-800"
                    style={{ width: `${(topic.inProgress / topic.total) * 100}%` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {/* Most common mistakes */}
      <Card>
        <h2 className="font-semibold">{t("Most common mistakes")}</h2>
        {mistakes.length === 0 ? (
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{t("No mistakes yet. 👀")}</p>
        ) : (
          <ul className="mt-3 divide-y divide-stone-100 dark:divide-stone-800">
            {mistakes.map(({ word, count }) => (
              <li key={word!.key} className="flex items-center gap-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{learnText(word!)}</p>
                  <p className="truncate text-sm text-stone-500">{meaningText(word!)}</p>
                </div>
                <span className="text-sm text-stone-500 tabular-nums">{count}×</span>
                <SpeakButton text={learnText(word!)} size="sm" />
              </li>
            ))}
          </ul>
        )}
        {mistakes.length > 0 && (
          <Link to="/mistakes" className="mt-2 inline-block py-2 font-medium text-(--accent-text) underline underline-offset-2">{t("🔁 Practise them in the mistakes deck")}</Link>
        )}
      </Card>
    </div>
  );
}
