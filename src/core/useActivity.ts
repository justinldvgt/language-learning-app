import { useEffect, useState } from "react";
import { getActivity, type ActivityLog } from "./activity.ts";
import { onStorageChange } from "./storage.ts";

/** The activity log; updates live after every answer. */
export function useActivity(): ActivityLog {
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
