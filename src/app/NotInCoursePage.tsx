import { Link } from "react-router";
import { courseInfo } from "../core/course.ts";
import { Card } from "../core/ui/Card.tsx";

/** For links to a mode that the current course doesn't have (yet). */
export function NotInCoursePage({ title }: { title: string }) {
  const { flag, language } = courseInfo();
  return (
    <Card className="text-center">
      <p className="text-4xl" aria-hidden="true">
        🚧
      </p>
      <h1 className="mt-2 text-xl font-bold">“{title}” isn't in the {language} course yet</h1>
      <p className="mt-1 text-stone-600 dark:text-stone-400">
        You're in the {flag} {language} course. You can switch the course in the menu.
      </p>
      <Link to="/" className="mt-4 inline-block font-semibold text-(--accent-text) underline underline-offset-2">
        Back to home
      </Link>
    </Card>
  );
}
