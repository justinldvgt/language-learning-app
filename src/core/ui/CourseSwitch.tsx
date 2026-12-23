import { ALL_COURSES, COURSES, getCourse, needsCourseChoice, setCourse } from "../course.ts";
import { languageName, t } from "../i18n/index.ts";

/** "I'm learning: German | English". Each course keeps its own progress. */
export function CourseSwitch({ onSwitch, large = false }: { onSwitch?: () => void; large?: boolean }) {
  const current = getCourse();
  return (
    <div role="group" aria-label={t("Course")} className={`grid grid-cols-2 ${large ? "gap-3" : "gap-2"}`}>
      {ALL_COURSES.map((course) => {
        const { flag, beta } = COURSES[course];
        return (
          <button
            key={course}
            type="button"
            aria-pressed={course === current}
            onClick={() => {
              onSwitch?.();
              if (course === current && !needsCourseChoice()) return;
              // Start page first: the open page may not exist in the other course.
              window.location.hash = "#/";
              setCourse(course);
            }}
            className={`flex ${large ? "min-h-14 text-lg font-black" : "min-h-11 text-sm font-medium"} items-center flex-wrap justify-center gap-x-2 gap-y-0.5 rounded-xl border px-2 py-1.5 ${
              course === current ? "gel border-transparent text-stone-950" : "border-stone-300 glass-field dark:border-white/20"
            }`}
          >
            <span aria-hidden="true">{flag}</span> {languageName(course)}
            {beta && <span className="rounded-full bg-[#1f5fff] px-2 py-0.5 text-xs font-bold text-white">Beta</span>}
          </button>
        );
      })}
    </div>
  );
}
