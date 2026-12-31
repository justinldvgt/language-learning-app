import { Link } from "react-router";
import { courseInfo } from "../core/course.ts";
import { Card } from "../core/ui/Card.tsx";
import { Figure } from "../core/ui/Figure.tsx";
import { t } from "../core/i18n/index.ts";

/** For links to a mode that the current course doesn't have (yet). */
export function NotInCoursePage({ title }: { title: string }) {
  const { flag } = courseInfo();
  return (
    <Card className="text-center">
      <Figure name="plug" />
      <h1 className="mt-2 text-xl font-bold">{t("“{title}” isn't in the {language} course yet", { title })}</h1>
      <p className="mt-1 text-stone-600 dark:text-stone-400">{t("You're in the {flag} {language} course. You can switch the course in the menu.", { flag })}</p>
      <Link to="/" className="mt-4 inline-block font-semibold text-(--accent-text) underline underline-offset-2">{t("Back to home")}</Link>
    </Card>
  );
}
