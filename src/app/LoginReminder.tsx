import { useState } from "react";
import { Link } from "react-router";
import { getHiddenUntil, hideReminder, shouldRemind } from "../core/cloud/reminder.ts";
import { useAccount } from "../core/cloud/useAccount.ts";
import { toDayKey } from "../core/dates.ts";
import { useActivity } from "../core/useActivity.ts";
import { t } from "../core/i18n/index.ts";

/** Start page: an eye-catching reminder for people who aren't logged in to save their progress in an account. */
export default function LoginReminder() {
  const { configured, session } = useAccount();
  const log = useActivity();
  const [hiddenUntil, setHiddenUntil] = useState(getHiddenUntil);
  const today = toDayKey();
  if (!shouldRemind({ configured, loggedIn: session !== null, hiddenUntil, today })) return null;

  const started = Object.keys(log).length > 0;
  const link =
    "inline-flex min-h-12 items-center rounded-2xl px-5 font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";
  return (
    <section aria-label={t("Save your progress")} className="login-reminder mb-4 rounded-3xl p-5 text-white sm:p-6">
      <div className="flex items-center gap-4">
        <span aria-hidden="true" className="reminder-icon text-5xl sm:text-6xl">
          {started ? "🔥" : "💾"}
        </span>
        <div>
          <h2 className="text-2xl leading-tight font-black">{started ? t("Don't lose your progress!") : t("Save your progress!")}</h2>
          <p className="mt-1">
            {started
              ? t("Your progress is only saved in this browser. Log in to see your XP, level and streak, and keep everything safe on all your devices.")
              : t("Create a free account to collect XP, levels and a day streak, safe on all your devices.")}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link to="/account?new" className={`gel text-stone-950 ${link}`}>{t("Create free account")}</Link>
        <Link to="/account" className={`border-2 border-white/80 hover:bg-white/15 ${link}`}>{t("Log in")}</Link>
        <button
          type="button"
          className={`underline underline-offset-4 ${link} !px-3`}
          onClick={() => {
            hideReminder();
            setHiddenUntil(getHiddenUntil());
          }}
        >{t("Not now")}</button>
      </div>
    </section>
  );
}
