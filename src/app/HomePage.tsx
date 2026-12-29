import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { getActivity } from "../core/activity.ts";
import { getTopic } from "../core/content/index.ts";
import { needsCourseChoice, onCourseChange } from "../core/course.ts";
import { getPlacementResult, hasLevelTest } from "../core/placement.ts";
import { getName, greeting } from "../core/profile.ts";
import { getCourse } from "../core/course.ts";
import { refreshLevel } from "../core/levels.ts";
import { LevelToggles } from "../core/ui/LevelPicker.tsx";
import { getLevelFilter, getLevelRange, hasModuleLevels, setLevelFilter } from "../core/settings.ts";
import { Card } from "../core/ui/Card.tsx";
import { PageHeader } from "../core/ui/PageHeader.tsx";
import { Rich } from "../core/ui/Rich.tsx";
import { getModules } from "../modules/registry.ts";
import { LOGO_URL } from "./brand.ts";
import { CourseChoice } from "./CourseChoice.tsx";
import { DailyPlan, Dashboard, WordOfDay } from "./HomeToday.tsx";
import LoginReminder from "./LoginReminder.tsx";
import { getPathProgress } from "./path/progress.ts";
import { B2_PATH, BUSINESS_PATH, currentStep, type Path } from "./path/steps.ts";
import { locale, t } from "../core/i18n/index.ts";
import { CourseSwitch } from "../core/ui/CourseSwitch.tsx";

/** "2026-12-19" → "19 Dec 2026". */
function formatDay(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(locale(), { day: "numeric", month: "short", year: "numeric" });
}

/** Sets the colour of a card and everything highlighted in it. */
const accent = (color: string | undefined) => (color ? ({ "--accent": color } as CSSProperties) : undefined);

/** A solid, vivid link card above the modules. */
const BANNER_COLORS = {
  gold: "bg-[#ffc400] text-stone-950",
  blue: "bg-[#1f5fff] text-white",
  green: "bg-[#0a7a55] text-white",
};

function Banner(props: { to: string; icon: string; title: string; text: string; color: keyof typeof BANNER_COLORS }) {
  const { to, icon, title, text, color } = props;
  return (
    <Link
      to={to}
      className={`gel flex h-full items-center gap-4 rounded-3xl p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent) ${BANNER_COLORS[color]}`}
    >
      <span className="text-4xl" aria-hidden="true">
        {icon}
      </span>
      <span className="flex-1">
        <span className="block text-lg leading-tight font-black">{title}</span>
        <span className="mt-1 block text-sm">{text}</span>
      </span>
      <span aria-hidden="true" className="text-2xl font-black">
        →
      </span>
    </Link>
  );
}

/** Swedish course: where the learner is on a path. */
function PathBanner({ path, color }: { path: Path; color: keyof typeof BANNER_COLORS }) {
  const current = currentStep(getPathProgress(path));
  const topic = getTopic(path.steps[current]?.topicId ?? "");
  return (
    <Banner
      to={path.route}
      color={color}
      icon={path.icon}
      title={t(path.title)}
      text={
        topic
          ? t("Step {number} of {total}: {topic}. Words, grammar and a text that belong together.", { number: current + 1, total: path.steps.length, topic: t(topic.title) })
          : t("You finished the whole path.")
      }
    />
  );
}

/** Home screen: one card per enabled module, generated from the registry. */
export default function HomePage() {
  const [choosing, setChoosing] = useState(needsCourseChoice);
  // Choosing the German course doesn't remount the app (it is the default), so listen for it here.
  useEffect(() => {
    const stop = onCourseChange(() => setChoosing(needsCourseChoice()));
    return () => {
      stop();
    };
  }, []);
  const [levelList, setLevelList] = useState(getLevelFilter);
  if (choosing) return <CourseChoice />;

  const name = getName();
  const enabledModules = getModules();
  const placement = getPlacementResult();
  const levels = levelList.join(" + ");
  const started = Object.keys(getActivity()).length > 0;
  // Link cards: the guide, and the level test or (Swedish) the two paths.
  const banners = (
    <div className="mb-4 grid gap-3 sm:grid-cols-2">
      <Banner
        to="/guide"
        color="gold"
        icon="🚀"
        title={t("New here? Get started")}
        text={t("A 2-minute guide to all features: modes, courses, progress, backup and more.")}
      />
      {!hasLevelTest() ? (
        <>
          <PathBanner path={B2_PATH} color="blue" />
          <div className="sm:col-span-2">
            <PathBanner path={BUSINESS_PATH} color="green" />
          </div>
        </>
      ) : placement ? (
        <Banner
          to="/level-test"
          color="blue"
          icon="🧭"
          title={t("Your {language} level: {levels}", { levels })}
          text={t("Every mode picks words at this level. Tested on {day}. Retake the level test any time.", { day: formatDay(placement.day) })}
        />
      ) : (
        <Banner
          to="/level-test"
          color="blue"
          icon="🧭"
          title={t("Find your {language} level")}
          text={t("A quick level test, so every mode is neither too easy nor too hard.")}
        />
      )}
    </div>
  );
  return (
    <div>
      <div className="glass mb-4 flex items-center gap-5 rounded-[2rem] p-5 max-[24rem]:gap-3 max-[24rem]:p-4 sm:p-7 [&>header]:mb-0">
        <img src={LOGO_URL} alt={t("Canamany logo")} className="size-20 shrink-0 max-[24rem]:size-16 drop-shadow-lg sm:size-24" />
        <PageHeader
          title={greeting(name)}
          description={t("Pick a **learning mode** to practise your {language} ({levels}).", { levels: getLevelRange() })}
        />
      </div>

      {/* Right under the greeting, so nobody has to look for it. */}
      <section aria-labelledby="course-heading" className="glass mb-4 rounded-3xl p-4 sm:p-5">
        <h2 id="course-heading" className="mb-3 font-bold">
          {t("I'm learning")}
        </h2>
        <CourseSwitch large />
      </section>

      {hasModuleLevels() && (
        <section aria-labelledby="level-heading" className="glass mb-4 rounded-3xl p-4 sm:p-5">
          <h2 id="level-heading" className="mb-3 font-bold">{t("Choose your level")}</h2>
          <LevelToggles
            compact
            levels={levelList}
            onChange={(next) => {
              setLevelFilter(next);
              setLevelList(next);
            }}
          />
          <p className="mt-2 text-sm text-stone-700 dark:text-stone-300">
            {t("You can pick more than one. Every mode can also have its own level.")}
            {refreshLevel(levelList, getCourse()) && <> {t("Now and then an A2 word comes up to refresh it.")}</>}{" "}
            <Link to="/level-test" className="text-(--accent-text) underline">{t("Not sure? Take the quick level test")}</Link>
          </p>
        </section>
      )}

      <LoginReminder />

      {/* Beginners see the guide and level test first; later the daily plan comes first. */}
      {!started && banners}
      <Dashboard />
      <DailyPlan />
      <WordOfDay />
      {started && banners}

      <h2 className="on-backdrop mb-3 w-fit text-xl font-black">{t("All learning modes")}</h2>
      {enabledModules.length === 0 ? (
        <Card>
          <p className="text-stone-600 dark:text-stone-400">{t("No learning modes yet. They are coming soon!")}</p>
        </Card>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {enabledModules.map((module) => (
            <li key={module.id}>
              <Link
                to={module.route}
                style={accent(module.color)}
                className="glass flex h-full gap-4 rounded-3xl p-5 transition hover:-translate-y-0.5 hover:border-(--accent) focus-visible:outline-2 focus-visible:outline-(--accent) motion-reduce:hover:translate-y-0"
              >
                <span aria-hidden="true" className="gel icon-tile flex size-13 shrink-0 items-center justify-center rounded-2xl text-3xl">
                  {module.icon}
                </span>
                <span>
                  <span className="block text-lg leading-tight font-extrabold">{module.title}</span>
                  <span className="mt-1 block text-sm text-stone-700 dark:text-stone-300">
                    <Rich text={module.description} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
