/**
 * Accounts with Supabase Auth (free plan), using plain fetch (no extra package).
 * Login is email + password; email confirmation is switched off in Supabase, so no emails
 * are ever sent (Supabase's free email sending is very limited).
 *
 * The session (login tokens) is stored under "lla-auth:", NOT "lla:", so it is never part
 * of backups or synced progress.
 */
import { CLOUD, isCloudConfigured } from "./config.ts";
import { t } from "../i18n/index.ts";

export type User = { id: string; email: string; name: string };
export type Session = { accessToken: string; refreshToken: string; expiresAt: number; user: User };

const SESSION_KEY = "lla-auth:session";
/** Refresh the access token this long before it expires. */
const REFRESH_MARGIN_MS = 60_000;

/** A plain-English error the screens can show. */
export class CloudError extends Error {
  /** True if the server is asleep or offline, so trying again later can work. */
  readonly temporary: boolean;
  constructor(message: string, temporary = false) {
    super(message);
    this.temporary = temporary;
  }
}

type GoTrueSession = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  expires_at?: number;
  user: { id: string; email?: string; user_metadata?: { name?: string } };
};

/** Turns Supabase's answer into our Session (pure, tested). */
export function toSession(data: GoTrueSession, now = Date.now()): Session {
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: data.expires_at ? data.expires_at * 1000 : now + data.expires_in * 1000,
    user: { id: data.user.id, email: data.user.email ?? "", name: data.user.user_metadata?.name ?? "" },
  };
}

/** Plain-English message for a failed request (pure, tested). */
export function errorMessage(status: number, body: { error_code?: string; code?: string; msg?: string; message?: string; error_description?: string }): string {
  const code = body.error_code ?? body.code ?? "";
  const text = (body.msg ?? body.message ?? body.error_description ?? "").toLowerCase();
  if (code === "invalid_credentials" || text.includes("invalid login")) return t("Wrong email or password.");
  if (code === "user_already_exists" || code === "email_exists" || text.includes("already registered")) return t("There is already an account with this email. Log in instead.");
  if (code === "weak_password" || text.includes("password should be")) return t("Please choose a longer password (at least 8 characters).");
  if (code === "email_address_invalid" || text.includes("invalid format") || (text.includes("email address") && text.includes("invalid"))) return t("Please check the email address.");
  if (code === "over_request_rate_limit" || status === 429) return t("Too many tries. Please wait a few minutes and try again.");
  if (code === "email_not_confirmed") return t("This account still needs an email confirmation. (Owner: switch off “Confirm email” in Supabase.)");
  if (code === "signup_disabled") return t("New accounts are switched off right now.");
  if (status >= 500 || status === 0) return t("The account server isn't answering. If nobody used the app for a week, it is asleep. Your progress stays saved on this device.");
  return t("Something went wrong. Please try again.");
}

async function request<T>(path: string, init: RequestInit & { token?: string } = {}): Promise<T> {
  if (!isCloudConfigured()) throw new CloudError(t("Accounts aren't set up yet."));
  const { token, ...rest } = init;
  let response: Response;
  try {
    response = await fetch(CLOUD.url + path, {
      ...rest,
      headers: {
        apikey: CLOUD.key,
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(rest.headers as Record<string, string> | undefined),
      },
    });
  } catch {
    throw new CloudError(errorMessage(0, {}), true);
  }
  const text = await response.text();
  const body = text ? (JSON.parse(text) as unknown) : null;
  if (!response.ok) throw new CloudError(errorMessage(response.status, (body ?? {}) as Record<string, string>), response.status >= 500);
  return body as T;
}

export function getStoredSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function storeSession(session: Session | null) {
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // Storage unavailable: the login just won't be remembered.
  }
  window.dispatchEvent(new Event("lla-auth-change"));
}

export async function signUp(email: string, password: string, name: string): Promise<Session> {
  const data = await request<GoTrueSession | { id: string }>("/auth/v1/signup", {
    method: "POST",
    body: JSON.stringify({ email: email.trim(), password, data: { name: name.trim() } }),
  });
  if (!("access_token" in data)) {
    throw new CloudError(t("The account was created but needs an email confirmation. (Owner: switch off “Confirm email” in Supabase.)"));
  }
  const session = toSession(data);
  storeSession(session);
  return session;
}

export async function logIn(email: string, password: string): Promise<Session> {
  const session = toSession(
    await request<GoTrueSession>("/auth/v1/token?grant_type=password", { method: "POST", body: JSON.stringify({ email: email.trim(), password }) }),
  );
  storeSession(session);
  return session;
}

/** The current session, refreshed if it is about to expire. Null when logged out (or the refresh failed for good). */
export async function getSession(): Promise<Session | null> {
  const session = getStoredSession();
  if (!session) return null;
  if (session.expiresAt - REFRESH_MARGIN_MS > Date.now()) return session;
  try {
    const fresh = toSession(
      await request<GoTrueSession>("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: JSON.stringify({ refresh_token: session.refreshToken }) }),
    );
    storeSession(fresh);
    return fresh;
  } catch (error) {
    // Server asleep or offline: keep the session and try again later. A rejected token: log out.
    if (error instanceof CloudError && error.temporary) return session;
    storeSession(null);
    return null;
  }
}

/** Changes the name saved in the account. */
export async function updateName(name: string): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await request("/auth/v1/user", { method: "PUT", token: session.accessToken, body: JSON.stringify({ data: { name: name.trim() } }) });
  storeSession({ ...session, user: { ...session.user, name: name.trim() } });
}

/** Logs out on this device (the server is told too, if it answers). */
export async function logOut(): Promise<void> {
  const session = getStoredSession();
  storeSession(null);
  if (session) await request("/auth/v1/logout", { method: "POST", token: session.accessToken }).catch(() => undefined);
}

/** Deletes the account and all its saved progress on the server (see the SQL in docs/ACCOUNTS.md). */
export async function deleteAccount(): Promise<void> {
  const session = await getSession();
  if (!session) throw new CloudError(t("Please log in again first."));
  await request("/rest/v1/rpc/delete_own_account", { method: "POST", token: session.accessToken, body: "{}" });
  storeSession(null);
}

export { request as cloudRequest };
