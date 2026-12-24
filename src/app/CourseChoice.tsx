import { Link } from "react-router";
import { ALL_COURSES, COURSES, setCourse, type Course } from "../core/course.ts";
import { t } from "../core/i18n/index.ts";
import { LanguageSwitch } from "../core/ui/LanguageSwitch.tsx";
import { LOGO_URL } from "./brand.ts";

/** Shown to each group in its own language. */
const TEXTS: Record<Course, { title: string; text: string }> = {
  de: { title: "I want to learn German", text: "For English speakers · A1–A2" },
  en: { title: "Ich möchte Englisch lernen", text: "Für Deutschsprachige · A1–A2. Noch im Aufbau: Wortschatz und Grammatik sind fertig, der Rest folgt." },
};

/** First visit: which language do you want to learn? The more likely one (from the browser's language) comes first. */
export function CourseChoice() {
  const suggested: Course = navigator.language.toLowerCase().startsWith("de") ? "en" : "de";
  const courses = [suggested, ...ALL_COURSES.filter((course) => course !== suggested)];
  return (
    <div className="space-y-4">
      <div className="glass rounded-[2rem] p-6 text-center">
        <img src={LOGO_URL} alt={t("Canamany logo")} className="mx-auto size-20 drop-shadow-lg" />
        <h1 className="mt-3 text-3xl font-black tracking-tight">What do you want to learn?</h1>
        <p lang="de" className="mt-1 text-lg text-stone-700 dark:text-stone-300">
          Was möchtest du lernen?
        </p>
      </div>
      {courses.map((course) => (
        <button
          key={course}
          type="button"
          lang={course === "de" ? "en" : "de"}
          onClick={() => setCourse(course)}
          className="glass flex w-full items-center gap-4 rounded-3xl p-5 text-left transition hover:-translate-y-0.5 hover:border-(--accent) focus-visible:outline-2 focus-visible:outline-(--accent) motion-reduce:hover:translate-y-0"
        >
          <span aria-hidden="true" className="text-5xl">
            {COURSES[course].flag}
          </span>
          <span className="flex-1">
            <span className="block text-xl leading-tight font-black">
              {TEXTS[course].title}
              {COURSES[course].beta && <span className="ml-2 rounded-full bg-[#1f5fff] px-2 py-0.5 align-middle text-xs font-bold text-white">Beta</span>}
            </span>
            <span className="mt-1 block text-sm text-stone-700 dark:text-stone-300">{TEXTS[course].text}</span>
          </span>
          <span aria-hidden="true" className="text-2xl font-black">
            →
          </span>
        </button>
      ))}
      <div className="glass rounded-3xl p-4">
        <p className="mb-2 text-sm font-bold">{t("App language")}</p>
        <LanguageSwitch />
      </div>
      <p className="on-backdrop text-center text-sm">
        {t("You can switch any time in the menu.")} ·{" "}
        <Link to="/account" className="font-medium underline underline-offset-2">
          {t("I already have an account")}
        </Link>
      </p>
    </div>
  );
}
