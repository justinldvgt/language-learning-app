import { useEffect, useState } from "react";
import { getStoredSession, type Session } from "./auth.ts";
import { isCloudConfigured } from "./config.ts";
import { getSyncStatus, type SyncStatus } from "./sync.ts";

/** The logged-in account (or null) and the sync status; updates live. */
export function useAccount(): { configured: boolean; session: Session | null; status: SyncStatus } {
  const [session, setSession] = useState(getStoredSession);
  const [status, setStatus] = useState(getSyncStatus);
  useEffect(() => {
    const onAuth = () => setSession(getStoredSession());
    const onSync = () => setStatus(getSyncStatus());
    window.addEventListener("lla-auth-change", onAuth);
    window.addEventListener("lla-sync-change", onSync);
    return () => {
      window.removeEventListener("lla-auth-change", onAuth);
      window.removeEventListener("lla-sync-change", onSync);
    };
  }, []);
  return { configured: isCloudConfigured(), session, status };
}
