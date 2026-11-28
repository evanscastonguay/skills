import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { buildManifests, manifestDrift } from "../scripts/lib/manifests.mjs";

const repo = new URL("..", import.meta.url).pathname;
const pkg = {
  name: "demo-skills", version: "1.2.3", description: "Demo collection.",
  author: { name: "Ada", url: "https://github.com/ada" },
  homepage: "https://github.com/ada/skills",
  repository: { type: "git", url: "https://github.com/ada/skills" }, license: "MIT",
};

test("builds the Agent Plugins, Claude plugin and marketplace manifests from package metadata", () => {
  const m = buildManifests(pkg);
  assert.deepEqual(Object.keys(m).sort(), [".claude-plugin/marketplace.json", ".claude-plugin/plugin.json", "plugin.json"]);
  assert.deepEqual(m["plugin.json"], {
    $schema: "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
    name: "demo-skills", version: "1.2.3", description: "Demo collection.",
    author: { name: "Ada", url: "https://github.com/ada" },
    homepage: "https://github.com/ada/skills", repository: "https://github.com/ada/skills", license: "MIT",
  });
  const { $schema, ...claude } = m["plugin.json"];
  assert.deepEqual(m[".claude-plugin/plugin.json"], claude);
  assert.deepEqual(m[".claude-plugin/marketplace.json"], {
    name: "evanscastonguay",
    owner: { name: "Ada", url: "https://github.com/ada" },
    description: "Demo collection.",
    plugins: [{ name: "demo-skills", source: "./", description: "Demo collection." }],
  });
});

test("never declares skills, hooks, MCP servers or agents", () => {
  for (const manifest of Object.values(buildManifests(pkg))) {
    const text = JSON.stringify(manifest);
    for (const key of ["skills", "hooks", "mcpServers", "agents", "disable-model-invocation"]) assert.ok(!text.includes(`"${key}"`), key);
  }
});

test("rejects package names that are not lowercase plugin identifiers", () => {
  assert.throws(() => buildManifests({ ...pkg, name: "Demo_Skills" }), /lowercase/);
});

test("the committed manifests match package.json", () => {
  assert.deepEqual(manifestDrift(repo), []);
});

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "manifests-"));
  for (const p of ["package.json", "plugin.json", ".claude-plugin"]) cpSync(join(repo, p), join(root, p), { recursive: true });
  return root;
}

test("reports drift when package.json changes but manifests are not regenerated", () => {
  const root = fixture();
  const p = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  writeFileSync(join(root, "package.json"), JSON.stringify({ ...p, version: "9.9.9" }));
  assert.deepEqual(manifestDrift(root), [".claude-plugin/plugin.json", "plugin.json"]);
});

test("gen-manifests --check fails on drift and regenerating fixes it", () => {
  const root = fixture();
  writeFileSync(join(root, "plugin.json"), "{}\n");
  const script = join(repo, "scripts/gen-manifests.mjs");
  const check = spawnSync(process.execPath, [script, "--check"], { cwd: root, encoding: "utf8" });
  assert.equal(check.status, 1);
  assert.match(check.stderr, /plugin\.json is out of date/);
  execFileSync(process.execPath, [script], { cwd: root });
  assert.equal(spawnSync(process.execPath, [script, "--check"], { cwd: root }).status, 0);
});
