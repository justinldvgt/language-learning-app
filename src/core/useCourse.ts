import { useEffect, useState } from "react";
import { getCourse, onCourseChange, type Course } from "./course.ts";

/** The current course; updates when the learner switches. */
export function useCourse(): Course {
  const [course, setCourse] = useState(getCourse);
  useEffect(() => {
    const stop = onCourseChange(() => setCourse(getCourse()));
    return () => {
      stop();
    };
  }, []);
  return course;
}
