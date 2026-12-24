import { test } from "node:test";
import assert from "node:assert/strict";
import { errorMessage, toSession } from "./auth.ts";
import { isPublicKey } from "./config.ts";
import { decideOnLogin, decideOnStart, hasProgress, keepAppLanguage } from "./sync.ts";

const withProgress = { activity: { "2026-12-21": { answers: 5 } }, "profile:name": "Anna" };
const settingsOnly = { "settings:theme": "dark" };

test("progress means real practice, not just settings", () => {
  assert.equal(hasProgress(withProgress), true);
  assert.equal(hasProgress(settingsOnly), false);
  assert.equal(hasProgress({ activity: {} }), false);
});

test("after logging in: upload, download or ask", () => {
  assert.equal(decideOnLogin(withProgress, null), "upload"); // new account
  assert.equal(decideOnLogin(withProgress, { data: settingsOnly, updatedAt: 1 }), "upload");
  assert.equal(decideOnLogin(settingsOnly, { data: withProgress, updatedAt: 1 }), "download"); // new device
  assert.equal(decideOnLogin(withProgress, { data: withProgress, updatedAt: 1 }), "ask"); // both
});

test("on app start: the newer side wins", () => {
  const meta = { userId: "u1", lastSyncedAt: 100, localChangedAt: 100 };
  assert.equal(decideOnStart(meta, "u1", null), "upload");
  assert.equal(decideOnStart(meta, "u1", { data: {}, updatedAt: 100 }), "nothing");
  assert.equal(decideOnStart(meta, "u1", { data: {}, updatedAt: 200 }), "download"); // changed on another device
  assert.equal(decideOnStart({ ...meta, localChangedAt: 150 }, "u1", { data: {}, updatedAt: 100 }), "upload"); // offline changes here
  assert.equal(decideOnStart({ ...meta, localChangedAt: 150 }, "u1", { data: {}, updatedAt: 200 }), "download"); // both: newest wins
  assert.equal(decideOnStart({ ...meta, localChangedAt: 300 }, "u1", { data: {}, updatedAt: 200 }), "upload");
  assert.equal(decideOnStart(meta, "someone-else", { data: {}, updatedAt: 50 }), "download");
});

test("Supabase answers become a session", () => {
  const session = toSession({ access_token: "a", refresh_token: "r", expires_in: 3600, user: { id: "u1", email: "a@example.com", user_metadata: { name: "Anna" } } }, 1000);
  assert.deepEqual(session, { accessToken: "a", refreshToken: "r", expiresAt: 3601000, user: { id: "u1", email: "a@example.com", name: "Anna" } });
});

test("errors become plain English", () => {
  assert.equal(errorMessage(400, { error_code: "invalid_credentials" }), "Wrong email or password.");
  assert.match(errorMessage(422, { error_code: "user_already_exists" }), /already an account/);
  assert.match(errorMessage(422, { error_code: "weak_password" }), /longer password/);
  assert.match(errorMessage(0, {}), /asleep/);
  assert.match(errorMessage(429, {}), /Too many tries/);
});

test("only public keys are accepted in the website", () => {
  const jwt = (role: string) => `x.${btoa(JSON.stringify({ role })).replace(/=+$/, "")}.y`;
  assert.equal(isPublicKey("sb_publishable_abc123"), true);
  assert.equal(isPublicKey("sb_secret_abc123"), false);
  assert.equal(isPublicKey(jwt("anon")), true);
  assert.equal(isPublicKey(jwt("service_role")), false);
  assert.equal(isPublicKey("nonsense"), false);
});

test("an account from before the app language keeps the choice made on this device", () => {
  const local = { "settings:app-language": "de" };
  assert.deepEqual(keepAppLanguage({ words: {} }, local), { words: {}, "settings:app-language": "de" });
  assert.deepEqual(keepAppLanguage({ "settings:app-language": "en" }, local), { "settings:app-language": "en" });
  assert.deepEqual(keepAppLanguage({ words: {} }, {}), { words: {} });
});
