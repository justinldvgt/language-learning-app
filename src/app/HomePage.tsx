import { Link } from "react-router";
import { getPlacementResult } from "../core/placement.ts";
import { getName } from "../core/profile.ts";
import { getLevelFilter } from "../core/settings.ts";
import { Card } from "../core/ui/Card.tsx";
import { PageHeader } from "../core/ui/PageHeader.tsx";
import { enabledModules } from "../modules/registry.ts";
import { LOGO_URL } from "./brand.ts";

/** "2026-12-19" → "19 Dec 2026". */
function formatDay(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** A highlighted link card above the modules. */
const BANNER_COLORS = {
  amber: {
    box: "border-amber-300 bg-amber-50 hover:border-amber-500 focus-visible:outline-amber-500 dark:border-amber-800 dark:bg-amber-950",
    arrow: "text-amber-600",
  },
  sky: {
    box: "border-sky-300 bg-sky-50 hover:border-sky-500 focus-visible:outline-sky-500 dark:border-sky-800 dark:bg-sky-950",
    arrow: "text-sky-600 dark:text-sky-400",
  },
};

function Banner(props: { to: string; icon: string; title: string; text: string; color: keyof typeof BANNER_COLORS }) {
  const { to, icon, title, text, color } = props;
  return (
    <Link
      to={to}
      className={`flex h-full items-center gap-4 rounded-2xl border p-4 transition hover:shadow-md focus-visible:outline-2 ${BANNER_COLORS[color].box}`}
    >
      <span className="text-3xl" aria-hidden="true">
        {icon}
      </span>
      <span className="flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-stone-700 dark:text-stone-300">{text}</span>
      </span>
      <span aria-hidden="true" className={`text-xl ${BANNER_COLORS[color].arrow}`}>
        →
      </span>
    </Link>
  );
}

/** Home screen: one card per enabled module, generated from the registry. */
export default function HomePage() {
  const name = getName();
  const placement = getPlacementResult();
  const levels = getLevelFilter().join(" + ");
  return (
    <div>
      <img src={LOGO_URL} alt="Canamany logo" className="mb-4 size-20" />
      <PageHeader
        title={name ? `Hi ${name}, es ist Zeit, Deutsch zu lernen! 👋` : "Willkommen bei Canamany! 👋"}
        description="Pick a learning mode to practise your German (A1–A2)."
      />

      {/* Two banners of the same size between the intro line and the module cards. */}
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <Banner
          to="/guide"
          color="amber"
          icon="🚀"
          title="New here? Get started"
          text="A 2-minute guide to all features: modes, grammar notes, progress, backup and more."
        />
        {placement ? (
          <Banner
            to="/level-test"
            color="sky"
            icon="🧭"
            title={`Your level: ${levels}`}
            text={`Every mode picks words at this level. Tested on ${formatDay(placement.day)}. Retake the level test any time.`}
          />
        ) : (
          <Banner
            to="/level-test"
            color="sky"
            icon="🧭"
            title="Find your level"
            text="A 2-minute level test with 12 questions, so every mode is neither too easy nor too hard."
          />
        )}
      </div>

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
