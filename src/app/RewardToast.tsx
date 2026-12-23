import { useEffect, useRef, useState } from "react";
import { useShowsRewards } from "../core/cloud/useAccount.ts";
import { getDayPlan } from "../core/activity.ts";
import { courseInfo, getCourse } from "../core/course.ts";
import { toDayKey } from "../core/dates.ts";
import { readJSON, writeJSON } from "../core/storage.ts";
import { useActivity } from "../core/useActivity.ts";
import { getLevel, getReward, PLAN_XP, totalXp } from "../core/xp.ts";
import { t } from "../core/i18n/index.ts";

const SEEN_KEY = "xp:level-seen";
const SHOW_MS = 9000;

type Toast = { icon: string; title: string; text: string };

/**
 * Celebrates a finished daily plan and every new level, on any page, without interrupting the exercise.
 * Logged out: no XP or levels. A level reached meanwhile is celebrated after logging in.
 */
export function RewardToast() {
  const showRewards = useShowsRewards();
  const log = useActivity();
  const [toast, setToast] = useState<Toast | null>(null);
  const { level } = getLevel(totalXp(log));
  const planDone = getDayPlan(log[toDayKey()]).planDone === true;
  const planWasDone = useRef(planDone);

  useEffect(() => {
    const justFinished = planDone && !planWasDone.current;
    planWasDone.current = planDone;
    if (!showRewards) {
      // Also after logging out: no old message with XP stays on screen.
      setToast(justFinished ? { icon: "🎉", title: t("Plan done!"), text: t("You finished today's plan. {seeYouTomorrow}", { seeYouTomorrow: courseInfo().seeYouTomorrow }) } : null);
      return;
    }
    const reward = getReward(level);
    const seen = readJSON<number>(SEEN_KEY, 1);
    // The level can drop when the XP rules change. Then celebrate reaching it again.
    if (seen > level) writeJSON(SEEN_KEY, level);
    if (level > seen && reward) {
      writeJSON(SEEN_KEY, level);
      setToast({
        icon: reward.icon,
        title: t("Level {level}! {wellDone}", { level, wellDone: courseInfo().wellDone }),
        text: (justFinished ? t("Plan done, +{bonus} XP. ", { bonus: PLAN_XP }) : "") + t("Your new badge: {badge}.", { badge: getCourse() === "de" ? `${reward.german} (${reward.english})` : `${reward.english} (${reward.german})` }),
      });
    } else if (justFinished) {
      setToast({ icon: "🎉", title: t("Plan done: +{bonus} XP!", { bonus: PLAN_XP }), text: t("You finished today's plan. {seeYouTomorrow}", { seeYouTomorrow: courseInfo().seeYouTomorrow }) });
    }
  }, [level, planDone, showRewards]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), SHOW_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-20 flex justify-center">
      {toast && (
        <div className="reward-toast gel pointer-events-auto flex w-full max-w-md items-center gap-4 rounded-3xl p-4 text-stone-950">
          <span aria-hidden="true" className="text-5xl">
            {toast.icon}
          </span>
          <span className="flex-1">
            <span className="block text-lg leading-tight font-black">{toast.title}</span>
            <span className="mt-0.5 block text-sm">{toast.text}</span>
          </span>
          <button type="button" onClick={() => setToast(null)} aria-label={t("Close")} className="size-11 shrink-0 rounded-full text-xl font-bold">
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
