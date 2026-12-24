/**
 * Keeps the logged-in user's progress in their Supabase account.
 *
 * - The whole progress is the same data a backup file contains (all "lla:" keys), saved as
 *   one row per user in the table "progress" (see docs/ACCOUNTS.md).
 *   Big progress is packed first (pack.ts), so it stays below the 1 MB limit of that table.
 * - After every change it uploads a few seconds later (and right away when the tab is hidden).
 * - On app start it downloads the account's progress if it is newer than this device's.
 * - Logging out uploads once more and then clears this device, so the next person starts fresh.
 * - If the server is asleep or offline, everything keeps working on this device and syncs later.
 */
import { createBackup, deleteAllData, restoreBackup } from "../backup.ts";
import { onStorageChange } from "../storage.ts";
import { cloudRequest, getSession, logOut, type Session } from "./auth.ts";
import { isCloudConfigured } from "./config.ts";
import { pack, unpack } from "./pack.ts";

export type Progress = Record<string, unknown>;
export type Remote = { data: Progress; updatedAt: number } | null;
type Meta = { userId: string; lastSyncedAt: number; localChangedAt: number };

const META_KEY = "lla-sync:meta";
const UPLOAD_DELAY_MS = 3000;
const KEEPALIVE_LIMIT = 60_000;

// ---------- Pure decisions (tested) ----------

/** True if this data contains real learning progress (not just settings). */
export function hasProgress(data: Progress): boolean {
  const activity = data["activity"];
  return !!activity && typeof activity === "object" && Object.keys(activity).length > 0;
}

/**
 * Right after logging in on this device:
 * - "upload": the account has nothing yet → it takes this device's progress.
 * - "download": this device has nothing → load the account's progress.
 * - "ask": both have progress → the learner chooses.
 */
export function decideOnLogin(local: Progress, remote: Remote): "upload" | "download" | "ask" {
  if (!remote || !hasProgress(remote.data)) return "upload";
  if (!hasProgress(local)) return "download";
  return "ask";
}

/** When the app opens while logged in: which side is newer? */
export function decideOnStart(meta: Meta | null, userId: string, remote: Remote): "upload" | "download" | "nothing" {
  if (!remote) return "upload";
  if (!meta || meta.userId !== userId) return "download";
  const remoteNewer = remote.updatedAt > meta.lastSyncedAt;
  const localChanged = meta.localChangedAt > meta.lastSyncedAt;
  if (remoteNewer && localChanged) return remote.updatedAt > meta.localChangedAt ? "download" : "upload";
  if (remoteNewer) return "download";
  if (localChanged) return "upload";
  return "nothing";
}

const LANGUAGE_KEY = "settings:app-language";

/** Accounts from before the app language existed don't contain it: then this device's choice stays. */
export function keepAppLanguage(remote: Progress, local: Progress): Progress {
  return LANGUAGE_KEY in remote || !(LANGUAGE_KEY in local) ? remote : { ...remote, [LANGUAGE_KEY]: local[LANGUAGE_KEY] };
}

// ---------- Status for the screens ----------

/** "choose": both this device and the account have progress; the learner must pick one (Account page). */
export type SyncStatus = { state: "off" | "syncing" | "synced" | "offline" | "choose"; lastSyncedAt: number | null; message?: string };
let status: SyncStatus = { state: "off", lastSyncedAt: null };

export function getSyncStatus(): SyncStatus {
  return status;
}

function setStatus(next: SyncStatus) {
  status = next;
  window.dispatchEvent(new Event("lla-sync-change"));
}

function readMeta(): Meta | null {
  try {
    const raw = localStorage.getItem(META_KEY);
    return raw ? (JSON.parse(raw) as Meta) : null;
  } catch {
    return null;
  }
}

function writeMeta(meta: Meta | null) {
  try {
    if (meta) localStorage.setItem(META_KEY, JSON.stringify(meta));
    else localStorage.removeItem(META_KEY);
  } catch {
    // ignore
  }
}

// ---------- Talking to the server ----------

type Row = { data: Progress; updated_at: string };

export async function download(session: Session): Promise<Remote> {
  const rows = await cloudRequest<Row[]>(`/rest/v1/progress?select=data,updated_at&user_id=eq.${encodeURIComponent(session.user.id)}`, {
    token: session.accessToken,
  });
  const row = rows[0];
  return row ? { data: unpack(row.data ?? {}), updatedAt: Date.parse(row.updated_at) } : null;
}

async function upload(session: Session, keepalive = false): Promise<void> {
  const body = JSON.stringify([{ user_id: session.user.id, data: pack(createBackup().data), updated_at: new Date().toISOString() }]);
  const rows = await cloudRequest<Row[]>("/rest/v1/progress?on_conflict=user_id", {
    method: "POST",
    token: session.accessToken,
    // Browsers refuse keepalive requests above 64 KB; bigger ones are sent normally.
    keepalive: keepalive && new Blob([body]).size < KEEPALIVE_LIMIT,
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body,
  });
  const updatedAt = rows[0] ? Date.parse(rows[0].updated_at) : Date.now();
  const meta = readMeta();
  writeMeta({ userId: session.user.id, lastSyncedAt: updatedAt, localChangedAt: meta?.userId === session.user.id ? meta.localChangedAt : updatedAt });
  setStatus({ state: "synced", lastSyncedAt: updatedAt });
}

/** While true, our own changes (e.g. applying downloaded data) don't count as new local changes. */
let applying = false;

/** Replaces this device's progress with the account's, then reloads the app to show it (on the start page after a login). */
function applyRemote(session: Session, remote: NonNullable<Remote>, goHome = false) {
  const data = keepAppLanguage(remote.data, createBackup().data);
  applying = true;
  restoreBackup({ app: "language-learning-app", version: 1, exportedAt: new Date(remote.updatedAt).toISOString(), data });
  applying = false;
  writeMeta({ userId: session.user.id, lastSyncedAt: remote.updatedAt, localChangedAt: remote.updatedAt });
  if (goHome) window.location.hash = "#/";
  window.location.reload();
}

async function run(task: () => Promise<void>) {
  setStatus({ ...status, state: "syncing" });
  try {
    await task();
  } catch (error) {
    setStatus({ state: "offline", lastSyncedAt: status.lastSyncedAt, message: error instanceof Error ? error.message : String(error) });
  }
}

/** Uploads now (e.g. "Save now" or before logging out). Returns true if everything was saved. */
export async function syncNow(): Promise<boolean> {
  const session = await getSession();
  if (!session) return false;
  await run(() => upload(session));
  return status.state === "synced";
}

// ---------- Login / logout ----------

/** Call right after logging in or signing up. Returns "ask" if the learner must choose. */
export async function afterLogin(session: Session): Promise<"done" | "ask"> {
  const remote = await download(session);
  const decision = decideOnLogin(createBackup().data, remote);
  if (decision === "ask") {
    setStatus({ state: "choose", lastSyncedAt: null });
    return "ask";
  }
  if (decision === "download" && remote) applyRemote(session, remote, true);
  else await run(() => upload(session));
  return "done";
}

/** The learner's choice when both this device and the account have progress. */
export async function resolveLogin(choice: "account" | "device"): Promise<void> {
  const session = await getSession();
  if (!session) return;
  if (choice === "device") return run(() => upload(session));
  const remote = await download(session);
  if (remote) applyRemote(session, remote, true);
}

/**
 * Saves once more, logs out and clears this device for the next person.
 * - If saving fails, nothing happens and it returns "not-saved" (unless `force`), so no progress is lost.
 * - If this device was never synced (e.g. the learner hasn't chosen which progress to keep),
 *   it only logs out: the account and this device both keep their progress.
 */
export async function logOutAndClear(force = false): Promise<"done" | "not-saved"> {
  if (!readMeta()) {
    await logOut();
    setStatus({ state: "off", lastSyncedAt: null });
    return "done";
  }
  if (!(await syncNow()) && !force) return "not-saved";
  await logOut();
  applying = true;
  deleteAllData();
  applying = false;
  writeMeta(null);
  setStatus({ state: "off", lastSyncedAt: null });
  window.location.reload();
  return "done";
}

/** After deleting the account: clear this device too. */
export function clearAfterDelete(): void {
  applying = true;
  deleteAllData();
  applying = false;
  writeMeta(null);
  window.location.reload();
}

// ---------- Automatic sync ----------

let started = false;
let timer: ReturnType<typeof setTimeout> | undefined;

/** Starts automatic syncing. Call once when the app starts. Does nothing if accounts aren't set up. */
export function startSync(): void {
  if (started || !isCloudConfigured()) return;
  started = true;

  onStorageChange(() => {
    if (applying) return;
    const meta = readMeta();
    if (!meta) return; // not logged in (or not synced yet)
    writeMeta({ ...meta, localChangedAt: Date.now() });
    clearTimeout(timer);
    timer = setTimeout(() => void syncNow(), UPLOAD_DELAY_MS);
  });

  // Leaving the page: save right away (keepalive lets the request finish after the tab closes).
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "hidden" || timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    void getSession().then((session) => session && upload(session, true).catch(() => undefined));
  });

  // On start: bring this device up to date.
  void (async () => {
    const session = await getSession();
    if (!session) return;
    await run(async () => {
      const remote = await download(session);
      const meta = readMeta();
      if (!meta || meta.userId !== session.user.id) {
        // Logged in, but never synced on this device (e.g. the app closed before choosing).
        const first = decideOnLogin(createBackup().data, remote);
        if (first === "ask") return setStatus({ state: "choose", lastSyncedAt: null });
        if (first === "download" && remote) return applyRemote(session, remote);
        return upload(session);
      }
      const decision = decideOnStart(meta, session.user.id, remote);
      if (decision === "download" && remote) applyRemote(session, remote);
      else if (decision === "upload") await upload(session);
      else setStatus({ state: "synced", lastSyncedAt: readMeta()?.lastSyncedAt ?? null });
    });
  })();
}
