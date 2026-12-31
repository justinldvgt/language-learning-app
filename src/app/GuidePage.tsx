import type { ReactNode } from "react";
import { Link } from "react-router";
import { Card } from "../core/ui/Card.tsx";
import { PageHeader } from "../core/ui/PageHeader.tsx";
import { Rich } from "../core/ui/Rich.tsx";
import { LEARNED_AFTER_DAYS } from "../core/wordProgress.ts";
import { hasLevelTest } from "../core/placement.ts";
import { getCourseLevels } from "../core/settings.ts";
import { getCourse } from "../core/course.ts";
import { PLAN_XP, XP_PER_CORRECT, XP_PER_LEVEL } from "../core/xp.ts";
import { getDailyPlan } from "../core/dailyPlan.ts";
import { toDayKey } from "../core/dates.ts";
import { getModules } from "../modules/registry.ts";
import { APP_NAME } from "./brand.ts";
import { t } from "../core/i18n/index.ts";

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
  const course = getCourse();
  const [lower, higher] = getCourseLevels();
  const planSize = getDailyPlan(toDayKey()).length;
  return (
    <div className="space-y-4">
      <PageHeader icon="🚀" title={t("Get started")} description={t("Everything you need to know about {app}, in **two minutes**.", { app: APP_NAME })} />

      <Section icon="👋" title={t("How it works")}>
        <p><Rich text={t("Pick a learning mode, practise for a few minutes a day, and watch your progress grow. You don't need an account: your progress is saved in this browser automatically. To use it on several devices, create a free [account](/account).")} /></p>
        <p><Rich text={t("Most modes let you choose a **topic** first (greetings, food, travel …) or practise all topics at once.")} /></p>
        <p><Rich text={t("There are **three courses**: 🇩🇪 German and 🇸🇪 Swedish for English speakers, and 🇺🇸 English for German speakers. Switch any time in the menu. Each course keeps its own progress; XP and streak count for all of them.")} /></p>
        {hasLevelTest() ? (
          <>
            <p><Rich text={t("Not sure where to start? [Take the quick level test](/level-test): it recommends the levels that fit you.")} /></p>
            <p><Rich text={t("Want a clear order? The [A1 → A2 path](/path) leads you through words, grammar and texts in twelve steps.")} /></p>
          </>
        ) : (
          <p><Rich text={t("The Swedish course has **B1 and B2 words**, so you should already know the basics. The [B1 → B2 path](/path) leads you through words, grammar and texts in six steps. Getting ready for a job in Sweden? Try [Business Swedish](/business).")} /></p>
        )}
        {course === "en" && <p><Rich text={t("English goes **from A1 up to B2**. At the start only A1 and A2 are on. Choose your level on the [start page](/), or let the level test decide. Every mode can also have its own level, so you can read B1 texts and practise A2 flashcards.")} /></p>}
        <p>{t("Every mode picks words that fit your level: words you've already learned come back only now and then for a quick review, and with {lower} + {higher} you start mostly with {lower} and get more {higher} as you learn.", { lower, higher })}</p>
      </Section>

      <Section icon="🧭" title={t("The modes")}>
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

      <Section icon="✨" title={t("While you practise")}>
        <ul className="list-disc space-y-1 pl-5">
          <li><Rich text={t("**🔊 Listen:** tap the speaker to hear the {language} word. Tap it again to hear it slower.")} /></li>
          <li><Rich text={t("**💡 Grammar notes:** after you answer, a short note explains the grammar, especially when you made a mistake.")} /></li>
          <li>
            <Rich text={course === "sv" ? t("**Typing:** small typos are forgiven. No å, ä or ö on your keyboard? Use the buttons, or type a and o.") : course === "de" ? t("**Typing:** small typos are forgiven. No ä, ö, ü or ß on your keyboard? Use the buttons, or type ae, oe, ue, ss.") : t("**Typing:** small typos are forgiven. American and British English are both right, and “to” or “the” can be left out.")} />
          </li>
          <li><Rich text={t("**Next:** after each answer, take your time and press Next (or Enter) when you're ready.")} /></li>
          <li><Rich text={t("**Keyboard:** on a computer, press 1, 2, 3 … to choose an answer.")} /></li>
        </ul>
      </Section>

      <Section icon="🗓️" title={t("Daily plan, XP and levels")}>
        <p>
          <Rich
            text={
              t("The start page shows **{planSize} exercises for today**, including one in Grammar.", { planSize }) +
              " " +
              t(
                "Finish all {planSize} to earn **{bonus} XP**. Every correct answer, in any mode, gives {perAnswer} XP. Every {perLevel} XP you reach a new **level** and collect a badge. There's also a new **word of the day** every day. XP, levels and streaks are shown **when you're logged in** (free).",
                { planSize, bonus: PLAN_XP, perAnswer: XP_PER_CORRECT, perLevel: XP_PER_LEVEL },
              )
            }
          />
        </p>
      </Section>

      <Section icon="📈" title={t("Your progress")}>
        <p><Rich text={t("Set a **daily goal** (answers per day) and keep your **🔥 streak** going by practising every day. The Progress page shows your practice time, how you improve week by week, and your most common mistakes.")} /></p>
        <p><Rich text={t("Words you get wrong are collected in the **🔁 Mistakes deck** until you know them again. Under Progress, **🕘 Practice history** shows your last 30 sessions with every question and answer.")} /></p>
        <p><Rich text={t("A word counts as **learned** when you answer it correctly on {days} different days, in any mode, without a mistake in between. Words you've practised but not learned yet are \"in progress\".", { days: LEARNED_AFTER_DAYS })} /></p>
        {course !== "sv" && <p>{t("Practising your own words (✏️ My exercises) counts for your daily goal, streak and practice time. The “words learned” number counts the app's built-in words only.")}</p>}
      </Section>

      <Section icon="⚙️" title={t("Settings and your data")}>
        <p><Rich text={t("In [Settings](/settings) you can add your name, change your daily goal, pick your practice days (e.g. 3 days a week instead of every day) with a calendar reminder, choose levels ({lower}, {higher}) and switch to dark mode.", { lower, higher })} /></p>
        <p><Rich text={t("Without an account, your progress stays on this device only. Use **Save backup** to keep a copy or to move your progress to another phone or computer, and **Restore backup** to load it there.")} /></p>
      </Section>

      <Section icon="📱" title={t("Use it like an app")}>
        <p><Rich text={t("**iPhone:** open {app} in Safari, tap the Share button, then “Add to Home Screen”.", { app: APP_NAME })} /></p>
        <p><Rich text={t("**Android:** open it in Chrome, tap the ⋮ menu, then “Add to Home screen”.")} /></p>
      </Section>

      <Link
        to="/"
        className="block gel rounded-2xl py-3 text-center font-bold text-stone-950"
      >{t("Let's start learning →")}</Link>
    </div>
  );
}
