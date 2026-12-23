import { Link } from "react-router";
import { getActivity, getMistakes } from "../../core/activity.ts";
import { useShowsRewards } from "../../core/cloud/useAccount.ts";
import { getAllWords, getTopics, getWord } from "../../core/content/index.ts";
import { courseInfo, getCourse } from "../../core/course.ts";
import { toDayKey } from "../../core/dates.ts";
import { getDailyGoal } from "../../core/goal.ts";
import { getPracticePlan, getWeekStats } from "../../core/pacing.ts";
import { ALL_LEVELS } from "../../core/settings.ts";
import { getAllCardStates, isLearned } from "../../core/srs/index.ts";
import { getWordProgress, isWordLearned, LEARNED_AFTER_DAYS } from "../../core/wordProgress.ts";
import { learnText, meaningText } from "../../core/words.ts";
import { getLevel, getReward, PLAN_XP, totalXp, XP_PER_CORRECT, XP_PER_LEVEL } from "../../core/xp.ts";
import { Card } from "../../core/ui/Card.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { Stat } from "../../core/ui/Stat.tsx";
import { DayChart } from "./DayChart.tsx";
import { accuracy, formatDuration, getImprovement, getLastDays, getStreaks, getTotals } from "./stats.ts";

const CHART_DAYS = 14;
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
  // The same, split by level (A1, A2).
  const byLevel = ALL_LEVELS.map((level) => ({ level, ...count(allWords.filter((w) => w.level === level)) }));

  // Most common mistakes (words that no longer exist in the content are skipped).
  const mistakes = Object.entries(getMistakes())
    .map(([key, m]) => ({ word: getWord(key), ...m }))
    .filter((m) => m.word !== undefined)
    .sort((a, b) => b.count - a.count || b.lastDay.localeCompare(a.lastDay))
    .slice(0, TOP_MISTAKES);

  const goalPercent = Math.min(100, Math.round((todayAnswers / goal) * 100));

  return (
    <div className="space-y-4">
      <PageHeader icon="📈" title="Progress" description={`Your **daily goal**${showRewards ? ", **streak**" : ""} and how you're improving over time.`} />

      {totals.answers === 0 && (
        <Card className="text-center">
          <p className="font-medium">No practice yet.</p>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Answer a few questions in any mode and your progress shows up here.{" "}
            <Link to="/flashcards" className="text-amber-700 underline dark:text-amber-400">
              Start with flashcards
            </Link>
          </p>
        </Card>
      )}

      {/* Today: goal and (when logged in) streak */}
      <Card>
        <div className="flex items-baseline justify-between">
          <h2 className="font-semibold">Today</h2>
          <span className="text-sm text-stone-500">
            {todayAnswers >= goal ? "🎉 Goal reached!" : `${goal - todayAnswers} to go`}
          </span>
        </div>
        <div
          className="mt-3 h-3 overflow-hidden rounded-full glass-inset"
          role="progressbar"
          aria-label="Daily goal"
          aria-valuemin={0}
          aria-valuemax={goal}
          aria-valuenow={Math.min(todayAnswers, goal)}
        >
          <div className="h-full rounded-full bar-fill transition-all" style={{ width: `${goalPercent}%` }} />
        </div>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          {todayAnswers} / {goal} answers
        </p>
        {showRewards && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          {weekly ? (
            <>
              <Stat value={`🔥 ${weekly.current}`} label={weekly.current === 1 ? "week streak" : "weeks streak"} />
              <Stat value={`${weekly.thisWeek} / ${plan.days.length}`} label="days this week" />
            </>
          ) : (
            <>
              <Stat value={`🔥 ${streak.current}`} label={streak.current === 1 ? "day streak" : "days streak"} />
              <Stat value={streak.best} label="best streak" />
            </>
          )}
        </div>
        )}
        {showRewards && weekly && (
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            Your plan: {plan.days.length} practice {plan.days.length === 1 ? "day" : "days"} a week
            {weekly.thisWeek >= plan.days.length ? " · ✓ reached this week!" : ""}. Best: {weekly.best}{" "}
            {weekly.best === 1 ? "week" : "weeks"} in a row.
          </p>
        )}
      </Card>

      {/* Level and badges */}
      {!showRewards && (
        <Card>
          <h2 className="font-semibold">🔒 XP, level and streak</h2>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Log in to see them. What you practise now is still counted. If your account already has progress, you choose which one to keep.
          </p>
          <Link to="/account" className="mt-2 inline-block py-2 font-medium text-(--accent-text) underline underline-offset-2">
            👤 Log in or create a free account
          </Link>
        </Card>
      )}
      {showRewards && (
      <Card>
        <h2 className="font-semibold">
          Level {level} · {xp} XP
        </h2>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          {XP_PER_LEVEL - xpInLevel} XP to level {level + 1}. You get {XP_PER_CORRECT} XP for every correct answer and {PLAN_XP} XP for
          finishing the daily plan. Every new level earns a badge.
        </p>
        {level > 1 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {Array.from({ length: Math.min(level - 1, 11) }, (_, i) => getReward(i + 2)!).map((badge) => (
              <li key={badge.german} className="glass-inset rounded-2xl px-3 py-2 text-sm">
                <span aria-hidden="true">{badge.icon}</span> <span>{getCourse() === "de" ? badge.german : badge.english}</span>
                <span className="text-stone-500"> · {getCourse() === "de" ? badge.english : badge.german}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      )}

      {/* Practice time */}
      <Card>
        <h2 className="font-semibold">Practice time</h2>
        <p className="mt-1 text-stone-700 dark:text-stone-300">
          <strong>{formatDuration(totals.ms)}</strong> across <strong>{totals.sessions}</strong>{" "}
          {totals.sessions === 1 ? "session" : "sessions"}
          {totals.sessions > 0 && <>, avg. <strong>{formatDuration(avgMs)}</strong> per session</>}.
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <Stat value={totals.answers} label="answers" />
          <Stat value={totals.days} label={totals.days === 1 ? "day practiced" : "days practiced"} />
          <Stat value={accuracy(totals) === null ? "–" : `${accuracy(totals)}%`} label="correct" />
        </div>
      </Card>

      {/* Practice history */}
      <Card>
        <h2 className="font-semibold">Practice history</h2>
        <p className="mt-1 text-stone-700 dark:text-stone-300">Look at your last sessions again, with every question and answer.</p>
        <Link to="/progress/history" className="mt-2 inline-block py-2 font-medium text-(--accent-text) underline underline-offset-2">
          🕘 Open practice history
        </Link>
      </Card>

      {/* Improvement */}
      <Card>
        <h2 className="font-semibold">Improvement</h2>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Stat value={improvement.lastWeek === null ? "–" : `${improvement.lastWeek}%`} label="last week" />
          <Stat value={improvement.thisWeek === null ? "–" : `${improvement.thisWeek}%`} label="this week" />
          <Stat
            value={
              improvement.change === null
                ? "–"
                : `${improvement.change > 0 ? "▲ +" : improvement.change < 0 ? "▼ " : "■ "}${improvement.change}`
            }
            label="points"
          />
        </div>
        <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
          {improvement.change === null
            ? "Share of correct answers, compared week by week. Practise at least 10 answers in each week to see your improvement score."
            : improvement.change > 0
              ? `You're getting more answers right than last week. ${courseInfo().wellDone}`
              : improvement.change < 0
                ? "A bit fewer right answers than last week. That's normal when you meet new words."
                : "Same accuracy as last week."}
        </p>
      </Card>

      {/* Chart */}
      <Card>
        <h2 className="mb-3 font-semibold">Last {CHART_DAYS} days</h2>
        <DayChart days={getLastDays(log, today, CHART_DAYS)} goal={goal} />
      </Card>

      {/* Words learned per topic */}
      <Card>
        <h2 className="font-semibold">Words learned ({courseInfo().language})</h2>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Stat value={`${overall.learned} / ${overall.total}`} label="total" />
          {byLevel.map(({ level, learned, total }) => (
            <Stat key={level} value={`${learned} / ${total}`} label={level} />
          ))}
        </div>
        <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
          A word is <strong className="text-emerald-700 dark:text-emerald-400">learned</strong> when you answer it
          correctly on {LEARNED_AFTER_DAYS} different days, in any mode, without a mistake in between.{" "}
          {overall.inProgress > 0 && (
            <>
              <strong className="text-emerald-700 dark:text-emerald-400">{overall.inProgress}</strong> more{" "}
              {overall.inProgress === 1 ? "word is" : "words are"} in progress.
            </>
          )}
        </p>
        <h3 className="mt-4 text-sm font-medium text-stone-500">By topic</h3>
        <ul className="mt-2 space-y-3">
          {topics.map((topic) => (
            <li key={topic.id}>
              <div className="flex justify-between text-sm">
                <span>
                  {topic.icon} {topic.title}
                </span>
                <span className="text-stone-500 tabular-nums">
                  {topic.learned} / {topic.total}
                  {topic.inProgress > 0 && <span className="text-xs"> (+{topic.inProgress} in progress)</span>}
                </span>
              </div>
              <div
                className="mt-1 h-2 overflow-hidden rounded-full glass-inset"
                role="progressbar"
                aria-label={`${topic.title}: words learned`}
                aria-valuemin={0}
                aria-valuemax={topic.total}
                aria-valuenow={topic.learned}
                aria-valuetext={`${topic.learned} learned, ${topic.inProgress} in progress, of ${topic.total}`}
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
        <h2 className="font-semibold">Most common mistakes</h2>
        {mistakes.length === 0 ? (
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">No mistakes yet. 👀</p>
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
          <Link to="/mistakes" className="mt-2 inline-block py-2 font-medium text-(--accent-text) underline underline-offset-2">
            🔁 Practise them in the mistakes deck
          </Link>
        )}
      </Card>
    </div>
  );
}
