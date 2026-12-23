import type { ReactNode } from "react";
import { Link } from "react-router";
import { Card } from "../core/ui/Card.tsx";
import { PageHeader } from "../core/ui/PageHeader.tsx";
import { Rich } from "../core/ui/Rich.tsx";
import { LEARNED_AFTER_DAYS } from "../core/wordProgress.ts";
import { PLAN_XP, XP_PER_CORRECT, XP_PER_LEVEL } from "../core/xp.ts";
import { courseInfo, getCourse } from "../core/course.ts";
import { getDailyPlan } from "../core/dailyPlan.ts";
import { toDayKey } from "../core/dates.ts";
import { getModules } from "../modules/registry.ts";
import { APP_NAME } from "./brand.ts";

function Section({ icon, title, children }: { icon: string; title: string; children: ReactNode }) {
  return (
    <Card>
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <span aria-hidden="true">{icon}</span> {title}
      </h2>
      <div className="mt-2 space-y-2 text-stone-700 dark:text-stone-300">{children}</div>
    </Card>
  );
}

/** "Get started": explains how the app works. Linked from the banner on the home page. */
export default function GuidePage() {
  const german = getCourse() === "de";
  const { language } = courseInfo();
  const planSize = ["", "one", "two", "three", "four"][getDailyPlan(toDayKey()).length];
  return (
    <div className="space-y-4">
      <PageHeader icon="🚀" title="Get started" description={`Everything you need to know about ${APP_NAME}, in **two minutes**.`} />

      <Section icon="👋" title="How it works">
        <p>
          Pick a learning mode, practise for a few minutes a day, and watch your progress grow. You don't need an
          account: your progress is saved in this browser automatically. To use it on several devices, create a free{" "}
          <Link to="/account" className="font-medium text-amber-700 underline dark:text-amber-400">account</Link>.
        </p>
        <p>
          Most modes let you choose a <strong>topic</strong> first (greetings, food, travel …) or practise all topics at
          once.
        </p>
        <p>
          There are <strong>two courses</strong>: 🇩🇪 German for English speakers and 🇺🇸 English for German speakers. Switch any time in the
          menu. Each course keeps its own progress; XP and streak count for both.
        </p>
        {german && <p>
          Not sure where to start?{" "}
          <Link to="/level-test" className="font-medium text-amber-700 underline dark:text-amber-400">
            Take the 2-minute level test
          </Link>
          : it recommends A1, A1 + A2, or A2 (skipping the basics).
        </p>}
        <p>
          Every mode picks words that fit your level: words you've already learned come back only now and then for a
          quick review, and with A1 + A2 you start mostly with A1 and get more A2 as you learn.
        </p>
      </Section>

      <Section icon="🧭" title="The modes">
        <ul className="space-y-2">
          {getModules().map((module) => (
            <li key={module.id} className="flex gap-3">
              <span aria-hidden="true" className="text-xl">
                {module.icon}
              </span>
              <span>
                <Link to={module.route} className="font-medium text-amber-700 underline dark:text-amber-400">
                  {module.title}
                </Link>
                : <Rich text={module.description} />
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section icon="✨" title="While you practise">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>🔊 Listen:</strong> tap the speaker to hear the {language} word. Tap it again to hear it slower.
          </li>
          {german && <li>
            <strong>💡 Grammar notes:</strong> after you answer, a short note explains the grammar, especially when
            you made a mistake.
          </li>}
          <li>
            <strong>Typing:</strong> small typos are forgiven.{" "}
            {german
              ? "No ä, ö, ü or ß on your keyboard? Use the buttons, or type ae, oe, ue, ss."
              : "American and British English are both right, and “to” or “the” can be left out."}
          </li>
          <li>
            <strong>Next:</strong> after each answer, take your time and press Next (or Enter) when you're ready.
          </li>
          <li>
            <strong>Keyboard:</strong> on a computer, press 1, 2, 3 … to choose an answer.
          </li>
        </ul>
      </Section>

      <Section icon="🗓️" title="Daily plan, XP and levels">
        <p>
          The start page shows <strong>{planSize} exercises for today</strong>{german && ", including one in Grammar"}. Finish all {planSize} to earn <strong>{PLAN_XP} XP</strong>.
          Every correct answer, in any mode, gives {XP_PER_CORRECT} XP. Every {XP_PER_LEVEL} XP you reach a new{" "}
          <strong>level</strong> and collect a badge. There's also a new <strong>word of the day</strong> every day.
          XP, levels and streaks are shown <strong>when you're logged in</strong> (free).
        </p>
      </Section>

      <Section icon="📈" title="Your progress">
        <p>
          Set a <strong>daily goal</strong> (answers per day) and keep your <strong>🔥 streak</strong> going by
          practising every day. The Progress page shows your practice time, how you improve week by week, and your most
          common mistakes.
        </p>
        <p>
          Words you get wrong are collected in the <strong>🔁 Mistakes deck</strong> until you know them again. Under Progress,{" "}
          <strong>🕘 Practice history</strong> shows your last 30 sessions with every question and answer.
        </p>
        <p>
          A word counts as <strong>learned</strong> when you answer it correctly on {LEARNED_AFTER_DAYS} different days,
          in any mode, without a mistake in between. Words you've practised but not learned yet are "in progress".
        </p>
        <p>
          Practising your own words (✏️ My exercises) counts for your daily goal, streak and practice time. The “words
          learned” number counts the app's built-in words only.
        </p>
      </Section>

      <Section icon="⚙️" title="Settings and your data">
        <p>
          In <Link to="/settings" className="font-medium text-amber-700 underline dark:text-amber-400">Settings</Link>{" "}
          you can add your name, change your daily goal, pick your practice days (e.g. 3 days a week instead of
          every day) with a calendar reminder, choose levels (A1, A2) and switch to dark mode.
        </p>
        <p>
          Without an account, your progress stays on this device only. Use <strong>Save backup</strong> to keep a copy or to move your
          progress to another phone or computer, and <strong>Restore backup</strong> to load it there.
        </p>
      </Section>

      <Section icon="📱" title="Use it like an app">
        <p>
          <strong>iPhone:</strong> open {APP_NAME} in Safari, tap the Share button, then “Add to Home Screen”.
        </p>
        <p>
          <strong>Android:</strong> open it in Chrome, tap the ⋮ menu, then “Add to Home screen”.
        </p>
      </Section>

      <Link
        to="/"
        className="block gel rounded-2xl py-3 text-center font-bold text-stone-950"
      >
        Let's start learning →
      </Link>
    </div>
  );
}
