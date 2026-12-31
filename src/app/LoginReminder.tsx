import { useState } from "react";
import { Link } from "react-router";
import { getHiddenUntil, hideReminder, shouldRemind } from "../core/cloud/reminder.ts";
import { useAccount } from "../core/cloud/useAccount.ts";
import { toDayKey } from "../core/dates.ts";
import { useActivity } from "../core/useActivity.ts";
import { t } from "../core/i18n/index.ts";

/**
 * Start page: an eye-catching reminder for people who aren't logged in to save their progress in an account.
 * Phones get a shorter one, with "Not now" as a ✕ in the corner.
 */
export default function LoginReminder() {
  const { configured, session } = useAccount();
  const log = useActivity();
  const [hiddenUntil, setHiddenUntil] = useState(getHiddenUntil);
  const today = toDayKey();
  if (!shouldRemind({ configured, loggedIn: session !== null, hiddenUntil, today })) return null;

  const started = Object.keys(log).length > 0;
  const link =
    "inline-flex min-h-12 items-center rounded-2xl px-5 font-bold max-sm:min-h-11 max-sm:px-4 max-sm:text-sm focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";
  return (
    <section aria-label={t("Save your progress")} className="login-reminder relative mb-4 rounded-3xl p-4 text-white sm:p-6">
      <div className="flex items-center gap-3 max-sm:pr-8 sm:gap-4">
        <span aria-hidden="true" className="reminder-icon text-4xl sm:text-6xl">
          {started ? "🔥" : "💾"}
        </span>
        <div>
          <h2 className="text-lg leading-tight font-black sm:text-2xl">{started ? t("Don't lose your progress!") : t("Save your progress!")}</h2>
          <p className="mt-1 text-sm sm:hidden">{t("It is only saved in this browser.")}</p>
          <p className="mt-1 max-sm:hidden">
            {started
              ? t("Your progress is only saved in this browser. Log in to see your XP, level and streak, and keep everything safe on all your devices.")
              : t("Create a free account to collect XP, levels and a day streak, safe on all your devices.")}
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 sm:mt-4">
        <Link to="/account?new" className={`gel text-stone-950 ${link}`}>{t("Create free account")}</Link>
        <Link to="/account" className={`border-2 border-white/80 hover:bg-white/15 ${link}`}>{t("Log in")}</Link>
        <button
          type="button"
          className={`underline underline-offset-4 ${link} !px-3 max-sm:absolute max-sm:top-1 max-sm:right-1 max-sm:size-11 max-sm:justify-center max-sm:!px-0 max-sm:no-underline`}
          onClick={() => {
            hideReminder();
            setHiddenUntil(getHiddenUntil());
          }}
        >
          <span aria-hidden="true" className="text-lg sm:hidden">✕</span>
          <span className="max-sm:sr-only">{t("Not now")}</span>
        </button>
      </div>
    </section>
  );
}
