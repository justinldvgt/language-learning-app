import { Link } from "react-router";
import { Card } from "../core/ui/Card.tsx";
import { t } from "../core/i18n/index.ts";

/** Shown when the URL does not match any page. */
export default function NotFoundPage() {
  return (
    <Card className="text-center">
      <p className="text-4xl" aria-hidden="true">
        🤷
      </p>
      <h1 className="mt-2 text-xl font-bold">{t("Page not found")}</h1>
      <p className="mt-1 text-stone-600 dark:text-stone-400">{t("This page does not exist.")}</p>
      <Link to="/" className="mt-4 inline-block font-semibold text-amber-600 hover:underline">{t("Back to home")}</Link>
    </Card>
  );
}
