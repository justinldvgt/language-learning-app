import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { CloudError, deleteAccount, logIn, signUp, updateName } from "../core/cloud/auth.ts";
import { afterLogin, clearAfterDelete, logOutAndClear, resolveLogin, syncNow } from "../core/cloud/sync.ts";
import { useAccount } from "../core/cloud/useAccount.ts";
import { getName, greeting, setName } from "../core/profile.ts";
import { Button } from "../core/ui/Button.tsx";
import { Card } from "../core/ui/Card.tsx";
import { Rich } from "../core/ui/Rich.tsx";
import { PageHeader } from "../core/ui/PageHeader.tsx";
import { locale, t } from "../core/i18n/index.ts";

const input =
  "mt-1 block min-h-12 w-full rounded-xl border border-stone-300 glass-field px-4 text-lg focus:border-amber-500 focus:outline-none dark:border-white/20";

function timeAgo(ms: number): string {
  const minutes = Math.round((Date.now() - ms) / 60000);
  if (minutes < 1) return t("just now");
  if (minutes < 60) return t("{minutes} min ago", { minutes });
  return new Date(ms).toLocaleString(locale(), { dateStyle: "medium", timeStyle: "short" });
}

/** What is stored, and how to delete it (shown before and after logging in). */
function PrivacyNote() {
  return (
    <p className="on-backdrop text-sm text-stone-500">{t("🔒 With an account, your email, your name and your learning progress (including your answers from the last 30 sessions) are stored with Supabase (a database service, free plan) so you can use them on all your devices. Other users can't see them; only the app owner can access the database. Your password is stored encrypted by Supabase, never by this app. You can delete your account and all its data at any time on this page. Without an account, everything stays in this browser only.")}</p>
  );
}

/** Log in / create account, or (when logged in) sync status, name, log out and delete. */
export default function AccountPage() {
  const { configured, session, status } = useAccount();
  const navigate = useNavigate();
  // "#/account?new" (from the reminder on the start page) opens "Create account" directly.
  const [params] = useSearchParams();
  const [mode, setMode] = useState<"login" | "signup">(params.has("new") ? "signup" : "login");
  const [name, setNameField] = useState(getName());
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const newSession = mode === "signup" ? await signUp(email, password, name) : await logIn(email, password);
      // The name for "Hi …": from the form (new account) or the account (log in).
      if (mode === "signup" && name.trim()) setName(name);
      else if (!getName() && newSession.user.name) setName(newSession.user.name);
      setPassword("");
      const result = await afterLogin(newSession);
      // Logging in leads to the start page; only a new account stays here (or an open choice).
      if (mode === "login" && result === "done") navigate("/");
    } catch (caught) {
      setError(caught instanceof CloudError ? caught.message : t("Something went wrong. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  const header = <PageHeader icon="👤" title={t("Your account")} description={t("Log in to save your progress in your own account and use it on all your devices.")} />;

  if (!configured) {
    return (
      <div>
        {header}
        <Card>
          <p>{t("Accounts aren't switched on yet. Your progress is saved in this browser.")}</p>
          <p className="mt-2 text-sm text-stone-500">{t("App owner: see docs/ACCOUNTS.md to set up the free Supabase project.")}</p>
        </Card>
      </div>
    );
  }

  if (session) {
    const user = session.user;
    return (
      <div className="space-y-4">
        {header}
        {status.state === "choose" && (
          <Card className="!border-amber-400 space-y-3">
            <h2 className="text-lg font-bold">{t("Which progress do you want to keep?")}</h2>
            <p className="text-stone-600 dark:text-stone-400">{t("This device and your account both have learning progress. Choose one; the other is replaced.")}</p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => resolveLogin("account")}>{t("Use my account's progress")}</Button>
              <Button variant="secondary" onClick={() => resolveLogin("device").then(() => navigate("/"))}>{t("Use this device's progress")}</Button>
            </div>
          </Card>
        )}

        <Card className="space-y-3">
          <h2 className="text-lg font-bold">{t("Hi {name}! 👋", { name: user.name || getName() || t("there") })}</h2>
          <p className="text-sm text-stone-600 dark:text-stone-400">{t("Logged in as {email}", { email: user.email })}</p>
          <p className="text-sm" role="status">
            {status.state === "syncing" && t("⏳ Saving to your account…")}
            {status.state === "synced" && (status.lastSyncedAt ? t("✓ Saved to your account {when}.", { when: timeAgo(status.lastSyncedAt) }) : t("✓ Saved to your account."))}
            {status.state === "offline" && t("⚠️ Not saved to your account right now: {reason} Your progress is safe on this device and will be saved later.", { reason: status.message ?? "" })}
            {status.state === "off" && t("Your progress is saved to your account automatically.")}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => syncNow()} disabled={status.state === "syncing" || status.state === "choose"}>{t("Save now")}</Button>
            <Button
              variant="secondary"
              onClick={async () => {
                const question =
                  status.state === "choose"
                    ? t("Log out? Your account and this device both keep their own progress.")
                    : t("Log out? Your progress is saved in your account. This device is then cleared, so the next person starts fresh.");
                if (!window.confirm(question)) return;
                if ((await logOutAndClear()) === "done") return;
                if (window.confirm(t("Your latest progress couldn't be saved to your account right now. Log out anyway and lose what isn't saved? Choose Cancel to stay logged in and try again later."))) {
                  void logOutAndClear(true);
                }
              }}
            >{t("Log out")}</Button>
          </div>
        </Card>

        <Card className="space-y-2">
          <label className="block">
            <span className="font-semibold">{t("Your name")}</span>
            <span className="mt-1 block text-sm text-stone-600 dark:text-stone-400">{t("Used for your greeting:")} “<Rich text={greeting(name || "…")} />”</span>
            <input
              value={name}
              onChange={(e) => {
                setNameField(e.target.value);
                setName(e.target.value);
              }}
              onBlur={() => updateName(name).catch(() => undefined)}
              maxLength={40}
              autoComplete="given-name"
              className={input}
            />
          </label>
        </Card>

        <Card className="space-y-2">
          <h2 className="font-semibold">{t("Delete account")}</h2>
          <p className="text-sm text-stone-600 dark:text-stone-400">{t("Deletes your account and all progress saved in it, and clears this device. This can't be undone.")}</p>
          <Button
            variant="secondary"
            className="!border-red-300 !text-red-700 dark:!text-red-400"
            onClick={async () => {
              if (!window.confirm(t("Delete your account and all its progress for good? This can't be undone."))) return;
              try {
                await deleteAccount();
                clearAfterDelete();
              } catch (caught) {
                window.alert(caught instanceof Error ? caught.message : t("Something went wrong."));
              }
            }}
          >{t("Delete my account")}</Button>
        </Card>
        <PrivacyNote />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {header}
      <Card>
        <div className="mb-4 flex gap-2" role="tablist">
          {(["login", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => {
                setMode(m);
                setError("");
              }}
              className={`flex-1 rounded-xl px-4 py-2 font-semibold ${mode === m ? "gel text-stone-950" : "glass-inset"}`}
            >
              {m === "login" ? t("Log in") : t("Create account")}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-3">
          {mode === "signup" && (
            <label className="block">
              <span className="font-medium">{t("Your name")}</span>
              <input value={name} onChange={(e) => setNameField(e.target.value)} maxLength={40} autoComplete="given-name" required className={input} />
            </label>
          )}
          <label className="block">
            <span className="font-medium">{t("Email")}</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required className={input} />
          </label>
          <label className="block">
            <span className="font-medium">{t("Password")}</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              minLength={8}
              required
              className={input}
            />
            {mode === "signup" && <span className="mt-1 block text-sm text-stone-500">{t("At least 8 characters. Write it down: there is no email reset.")}</span>}
          </label>
          {error && (
            <p className="text-sm text-red-700 dark:text-red-400" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? t("Please wait…") : mode === "login" ? t("Log in") : t("Create account")}
          </Button>
          {mode === "login" && <p className="text-sm text-stone-500">{t("Forgot your password? Ask the app owner to reset it.")}</p>}
        </form>
      </Card>
      <p className="on-backdrop text-sm text-stone-600 dark:text-stone-400"><Rich text={t("No account needed: you can keep learning without one, and your progress stays in this browser. [Back to learning](/)")} /></p>
      <PrivacyNote />
    </div>
  );
}
