import { useState } from "react";
import { Link } from "react-router";
import { getHiddenUntil, hideReminder, shouldRemind } from "../core/cloud/reminder.ts";
import { useAccount } from "../core/cloud/useAccount.ts";
import { toDayKey } from "../core/dates.ts";
import { useActivity } from "../core/useActivity.ts";
import { totalXp } from "../core/xp.ts";
import { getStreaks } from "../modules/progress/stats.ts";

/** Start page: an eye-catching reminder for people who aren't logged in to save their progress in an account. */
export default function LoginReminder() {
  const { configured, session } = useAccount();
  const log = useActivity();
  const [hiddenUntil, setHiddenUntil] = useState(getHiddenUntil);
  const today = toDayKey();
  if (!shouldRemind({ configured, loggedIn: session !== null, hiddenUntil, today })) return null;

  const started = Object.keys(log).length > 0;
  const streak = getStreaks(log, today).current;
  const xp = totalXp(log);
  const link =
    "inline-flex min-h-12 items-center rounded-2xl px-5 font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";
  return (
    <section aria-label="Save your progress" className="login-reminder mb-4 rounded-3xl p-5 text-white sm:p-6">
      <div className="flex items-center gap-4">
        <span aria-hidden="true" className="reminder-icon text-5xl sm:text-6xl">
          {started ? "🔥" : "💾"}
        </span>
        <div>
          <h2 className="text-2xl leading-tight font-black">{started ? "Don't lose your progress!" : "Save your progress!"}</h2>
          <p className="mt-1">
            {started
              ? `Your ${xp >= 10 ? `${xp} XP and your ` : ""}${streak > 1 ? `${streak}-day streak` : "progress"} ${xp >= 10 ? "are" : "is"} only saved in this browser. A free account keeps everything safe, on all your devices.`
              : "Create a free account first, and your words, XP and streak are safe on all your devices."}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link to="/account?new" className={`gel text-stone-950 ${link}`}>
          Create free account
        </Link>
        <Link to="/account" className={`border-2 border-white/80 hover:bg-white/15 ${link}`}>
          Log in
        </Link>
        <button
          type="button"
          className={`underline underline-offset-4 ${link} !px-3`}
          onClick={() => {
            hideReminder();
            setHiddenUntil(getHiddenUntil());
          }}
        >
          Not now
        </button>
      </div>
    </section>
  );
}
