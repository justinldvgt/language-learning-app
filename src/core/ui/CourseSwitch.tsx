import { ALL_COURSES, COURSES, getCourse, needsCourseChoice, setCourse } from "../course.ts";

/** "I'm learning: German | English". Each course keeps its own progress. */
export function CourseSwitch({ onSwitch }: { onSwitch?: () => void }) {
  const current = getCourse();
  return (
    <div role="group" aria-label="Course" className="grid grid-cols-2 gap-2">
      {ALL_COURSES.map((course) => {
        const { flag, language, beta } = COURSES[course];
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
            className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border px-2 text-sm font-medium ${
              course === current ? "gel border-transparent text-stone-950" : "border-stone-300 glass-field dark:border-white/20"
            }`}
          >
            <span aria-hidden="true">{flag}</span> {language}
            {beta && <span className="rounded-full bg-[#1f5fff] px-2 py-0.5 text-xs font-bold text-white">Beta</span>}
          </button>
        );
      })}
    </div>
  );
}
