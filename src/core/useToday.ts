import { useEffect, useState } from "react";
import { toDayKey, type DayKey } from "./dates.ts";

/**
 * Today's day key. Updates by itself when a new day starts, also if the app
 * stayed open overnight: checked every minute and when the learner comes back to it.
 */
export function useToday(): DayKey {
  const [today, setToday] = useState(() => toDayKey());
  useEffect(() => {
    const check = () => setToday(toDayKey());
    const timer = setInterval(check, 60_000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, []);
  return today;
}
