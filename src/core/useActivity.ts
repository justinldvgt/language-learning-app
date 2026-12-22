import { useEffect, useState } from "react";
import { getActivity, type ActivityLog } from "./activity.ts";
import { onStorageChange } from "./storage.ts";
import { useToday } from "./useToday.ts";

/** The activity log; updates live after every answer and when a new day starts. */
export function useActivity(): ActivityLog {
  useToday(); // shows the component again at midnight, so "today" is never yesterday
  const [log, setLog] = useState(getActivity);
  useEffect(() => {
    const stop = onStorageChange((key) => {
      if (key === "activity") setLog(getActivity());
    });
    return () => {
      stop();
    };
  }, []);
  return log;
}
