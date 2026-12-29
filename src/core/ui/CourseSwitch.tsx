import { ALL_COURSES, COURSES, getCourse, needsCourseChoice, setCourse } from "../course.ts";
import { languageName, t } from "../i18n/index.ts";

/** "I'm learning: German | English | Swedish". Each course keeps its own progress. */
export function CourseSwitch({ onSwitch, large = false }: { onSwitch?: () => void; large?: boolean }) {
  const current = getCourse();
  return (
    <div role="group" aria-label={t("Course")} className={`grid grid-cols-3 ${large ? "gap-2 sm:gap-3" : "gap-2"}`}>
      {ALL_COURSES.map((course) => {
        const { flag } = COURSES[course];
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
            className={`flex ${large ? "min-h-14 text-base font-black max-[22rem]:text-[0.8rem] sm:text-lg" : "min-h-11 text-sm font-medium"} items-center flex-wrap justify-center gap-x-2 gap-y-0.5 rounded-xl border px-1 py-1.5 sm:px-2 ${
              course === current ? "gel border-transparent text-stone-950" : "border-stone-300 glass-field dark:border-white/20"
            }`}
          >
            <span aria-hidden="true">{flag}</span> {languageName(course)}
          </button>
        );
      })}
    </div>
  );
}
