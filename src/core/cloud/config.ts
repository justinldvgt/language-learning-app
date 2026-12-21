/**
 * Connection to the free Supabase project that stores accounts and progress.
 * Both values are PUBLIC on purpose (they are in every visitor's browser anyway):
 * the database only lets each logged-in user read and write their own row
 * (row-level security, see docs/ACCOUNTS.md). Never put a "secret" or "service_role" key here.
 *
 * Empty = accounts are switched off and the app works exactly as before (progress on this device).
 */
export const CLOUD = {
  /** Project URL, e.g. "https://abcdefgh.supabase.co" (Supabase → Project Settings → API). */
  url: "https://dznbgejbfuhsszcmlhzp.supabase.co",
  /** The publishable key ("sb_publishable_…") or the older "anon" public key. */
  key: "sb_publishable_SdMtnllBLmcyfpJBsRpsgw_V-GcvIe_",
};

export function isCloudConfigured(): boolean {
  // https for real projects; http only for a local test server on this computer.
  const urlOk = CLOUD.url.startsWith("https://") || /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(CLOUD.url);
  return urlOk && CLOUD.key.length > 20 && isPublicKey(CLOUD.key);
}

/** Safety net: refuses secret keys, which must never be in a website. */
export function isPublicKey(key: string): boolean {
  if (key.startsWith("sb_secret_")) return false;
  if (key.startsWith("sb_publishable_")) return true;
  // Older keys are JWTs: the middle part says the role ("anon" is public, "service_role" is secret).
  try {
    const payload = JSON.parse(atob(key.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))) as { role?: string };
    return payload.role === "anon";
  } catch {
    return false;
  }
}
