import { Link } from "react-router";
import { Card } from "../core/ui/Card.tsx";
import { PageHeader } from "../core/ui/PageHeader.tsx";
import { enabledModules } from "../modules/registry.ts";
import { LOGO_URL } from "./brand.ts";

/** Home screen: one card per enabled module, generated from the registry. */
export default function HomePage() {
  return (
    <div>
      <img src={LOGO_URL} alt="Canamany logo" className="mb-4 size-20" />
      <PageHeader
        title="Willkommen bei Canamany! 👋"
        description="Pick a learning mode to practise your German (A1–A2)."
      />

      {enabledModules.length === 0 ? (
        <Card>
          <p className="text-stone-600 dark:text-stone-400">
            No learning modes yet. They are coming soon!
          </p>
        </Card>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {enabledModules.map((module) => (
            <li key={module.id}>
              <Link
                to={module.route}
                className="flex h-full gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-amber-400 hover:shadow-md focus-visible:outline-2 focus-visible:outline-amber-500 dark:border-stone-800 dark:bg-stone-900"
              >
                <span className="text-3xl" aria-hidden="true">
                  {module.icon}
                </span>
                <span>
                  <span className="block font-semibold">{module.title}</span>
                  <span className="mt-1 block text-sm text-stone-600 dark:text-stone-400">
                    {module.description}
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
