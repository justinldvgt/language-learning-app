import { useState } from "react";
import { Link } from "react-router";
import { hasProgress } from "../core/cloud/sync.ts";
import { getHiddenUntil, hideReminder, shouldRemind } from "../core/cloud/reminder.ts";
import { useAccount } from "../core/cloud/useAccount.ts";
import { toDayKey } from "../core/dates.ts";
import { readJSON } from "../core/storage.ts";
import { Card } from "../core/ui/Card.tsx";

/** Start page: reminds people who aren't logged in to save their progress in an account. */
export default function LoginReminder() {
  const { configured, session } = useAccount();
  const [hiddenUntil, setHiddenUntil] = useState(getHiddenUntil);
  if (!shouldRemind({ configured, loggedIn: session !== null, hiddenUntil, today: toDayKey() })) return null;

  const started = hasProgress({ activity: readJSON<unknown>("activity", null) });
  const link = "min-h-12 rounded-2xl px-5 font-bold inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500";
  return (
    <Card className="mb-4">
      <section aria-label="Save your progress">
        <h2 className="text-lg font-extrabold">💾 {started ? "Don't lose your progress!" : "Save your progress"}</h2>
        <p className="mt-1 text-sm text-stone-700 dark:text-stone-300">
          {started
            ? "You're not logged in, so your progress is only saved in this browser. Log in or create a free account to keep it safe and use it on all your devices."
            : "You're not logged in. With a free account, your progress is kept safe and works on all your devices."}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link to="/account?new" className={`gel text-stone-950 ${link}`}>
            Create free account
          </Link>
          <Link to="/account" className={`glass-field border border-stone-300 dark:border-white/20 ${link}`}>
            Log in
          </Link>
          <button
            type="button"
            className={`${link} underline underline-offset-4`}
            onClick={() => {
              hideReminder();
              setHiddenUntil(getHiddenUntil());
            }}
          >
            Not now
          </button>
        </div>
      </section>
    </Card>
  );
}
