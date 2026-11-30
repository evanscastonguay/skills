import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { MANIFEST, makeRepo, repoRoot } from "./repo.mjs";

// Copies the version script into a fixture tree whose package.json says
// version and whose plugin manifest says pluginVersion, and runs it.
function runSync(t, { version, pluginVersion, check }) {
  const { root, write } = makeRepo(t);
  write("package.json", JSON.stringify({ name: "fixture", version, config: { promotedGroups: ["problem-solving"] } }));
  write(MANIFEST, JSON.stringify({ name: "problem-solving", version: pluginVersion, skills: ["./skills/sample"] }, null, 2));
  write("scripts/.keep", "");
  copyFileSync(join(repoRoot, "scripts/sync-plugin-version.mjs"), join(root, "scripts/sync-plugin-version.mjs"));
  const args = [join(root, "scripts/sync-plugin-version.mjs"), ...(check ? ["--check"] : [])];
  const result = spawnSync(process.execPath, args, { encoding: "utf8" });
  return { ...result, manifest: JSON.parse(readFileSync(join(root, MANIFEST), "utf8")) };
}

test("--check fails when the relocated plugin manifest lags package.json", (t) => {
  const result = runSync(t, { version: "0.5.0", pluginVersion: "0.4.0", check: true });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /plugins\/problem-solving\/\.claude-plugin\/plugin\.json says 0\.4\.0 but package\.json says 0\.5\.0/);
});

test("--check passes when the versions match", (t) => {
  const result = runSync(t, { version: "0.5.0", pluginVersion: "0.5.0", check: true });
  assert.equal(result.status, 0, result.stderr);
});

test("without --check, writes the package version into the relocated plugin manifest", (t) => {
  const result = runSync(t, { version: "0.5.0", pluginVersion: "0.4.0", check: false });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.manifest.version, "0.5.0");
});
