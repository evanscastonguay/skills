import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { MANIFEST, PLUGIN, makeRepo, repoRoot } from "./repo.mjs";

const PORTABLE = `${PLUGIN}/plugin.json`;
const SCHEMA = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";

// Copies the sync script into a fixture tree whose package.json says version
// and whose Claude manifest says pluginVersion, optionally writes a portable
// manifest, and runs the script.
function runSync(t, { version, pluginVersion, portable, check }) {
  const { root, write } = makeRepo(t);
  write("package.json", JSON.stringify({ name: "fixture", version, config: { promotedGroups: ["problem-solving"] } }));
  write(
    MANIFEST,
    JSON.stringify({ name: "problem-solving", version: pluginVersion, description: "Six steps.", skills: ["./skills/sample"] }, null, 2),
  );
  if (portable !== undefined) write(PORTABLE, portable);
  write("scripts/.keep", "");
  copyFileSync(join(repoRoot, "scripts/sync-manifests.mjs"), join(root, "scripts/sync-manifests.mjs"));
  const args = [join(root, "scripts/sync-manifests.mjs"), ...(check ? ["--check"] : [])];
  const result = spawnSync(process.execPath, args, { encoding: "utf8" });
  const read = (path) => (existsSync(join(root, path)) ? JSON.parse(readFileSync(join(root, path), "utf8")) : undefined);
  return { ...result, manifest: read(MANIFEST), portable: read(PORTABLE) };
}

test("--check fails when the Claude manifest lags package.json", (t) => {
  const result = runSync(t, { version: "0.5.0", pluginVersion: "0.4.0", check: true });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /plugins\/problem-solving\/\.claude-plugin\/plugin\.json says 0\.4\.0 but package\.json says 0\.5\.0/);
});

test("--check fails when the portable manifest is missing", (t) => {
  const result = runSync(t, { version: "0.5.0", pluginVersion: "0.5.0", check: true });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /plugins\/problem-solving\/plugin\.json differs from/);
});

test("--check fails when the portable manifest's identity drifts from the Claude manifest", (t) => {
  const portable = JSON.stringify({ $schema: SCHEMA, name: "problem-solving", version: "0.5.0", description: "Old words." }, null, 2);
  const result = runSync(t, { version: "0.5.0", pluginVersion: "0.5.0", portable: `${portable}\n`, check: true });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /plugin\.json differs from plugins\/problem-solving\/\.claude-plugin\/plugin\.json/);
});

test("without --check, writes the version and the portable identity, keeping its extensions", (t) => {
  const extensions = { "com.openai": { interface: { displayName: "Problem Solving" } } };
  const portable = JSON.stringify({ $schema: SCHEMA, name: "old", extensions });
  const result = runSync(t, { version: "0.6.0", pluginVersion: "0.5.0", portable, check: false });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.manifest.version, "0.6.0");
  assert.deepEqual(result.portable, {
    $schema: SCHEMA,
    name: "problem-solving",
    version: "0.6.0",
    description: "Six steps.",
    extensions,
  });
});

test("the real repository's manifests are in sync", () => {
  const result = spawnSync(process.execPath, [join(repoRoot, "scripts/sync-manifests.mjs"), "--check"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
});
