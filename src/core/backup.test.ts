// Tests for reading backup files. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { backupFileName, parseBackup } from "./backup.ts";

const valid = { app: "language-learning-app", version: 1, exportedAt: "2026-12-19T10:00:00.000Z", data: { srs: {} } };

test("accepts a backup made by this app", () => {
  const result = parseBackup(JSON.stringify(valid));
  assert.ok("backup" in result);
  assert.deepEqual(result.backup.data, { srs: {} });
});

test("rejects broken or foreign files with a clear message", () => {
  assert.match((parseBackup("not json") as { error: string }).error, /isn't valid JSON/);
  assert.match((parseBackup('{"hello": 1}') as { error: string }).error, /isn't a backup/);
  assert.match((parseBackup("null") as { error: string }).error, /isn't a backup/);
  assert.match((parseBackup(JSON.stringify({ ...valid, version: 99 })) as { error: string }).error, /newer version/);
});

test("file name contains the date", () => {
  assert.equal(backupFileName(new Date("2026-12-19T10:00:00Z")), "learn-german-backup-2026-12-19.json");
});
