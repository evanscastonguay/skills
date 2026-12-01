import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { PLUGIN, makeRepo, repoRoot } from "./repo.mjs";

const script = join(repoRoot, "scripts/build-assets.mjs");

// Builds the release files for a fixture tree into a temp dir; returns helpers
// that list a zip's entries and read one entry, using the system unzip.
function build(t) {
  const { root, write, addSkill } = makeRepo(t);
  write("package.json", JSON.stringify({ name: "fixture", version: "1.2.3", config: { promotedGroups: ["problem-solving"] } }));
  addSkill("problem-solving", "named", { userInvoked: true });
  write(`${PLUGIN}/.DS_Store`, "junk");
  const out = mkdtempSync(join(tmpdir(), "assets-"));
  t.after(() => rmSync(out, { recursive: true, force: true }));
  const result = spawnSync(process.execPath, [script, root, out], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  const list = (zip) =>
    spawnSync("unzip", ["-Z1", join(out, zip)], { encoding: "utf8" }).stdout.trim().split("\n").sort();
  const entry = (zip, name) => spawnSync("unzip", ["-p", join(out, zip), name], { encoding: "utf8" }).stdout;
  return { out, list, entry };
}

test("builds the plugin zip and two zips per skill", (t) => {
  const { out } = build(t);
  assert.deepEqual(readdirSync(out).sort(), [
    "named-root.zip",
    "named.zip",
    "problem-solving-1.2.3.zip",
    "sample-root.zip",
    "sample.zip",
  ]);
});

test("the plugin zip holds the plugin folder at its root, without OS metadata", (t) => {
  const { list } = build(t);
  assert.deepEqual(list("problem-solving-1.2.3.zip"), [
    ".claude-plugin/icon.png",
    ".claude-plugin/plugin.json",
    "README.md",
    "plugin.json",
    "skills/named/SKILL.md",
    "skills/named/agents/openai.yaml",
    "skills/sample/SKILL.md",
    "skills/sample/agents/openai.yaml",
  ]);
});

test("a skill zip wraps the skill in its folder; the root zip does not", (t) => {
  const { list } = build(t);
  assert.deepEqual(list("named.zip"), ["named/SKILL.md", "named/agents/openai.yaml"]);
  assert.deepEqual(list("named-root.zip"), ["SKILL.md", "agents/openai.yaml"]);
});

test("single-skill zips keep only Agent Skills frontmatter fields", (t) => {
  const { entry } = build(t);
  for (const [zip, name] of [["named.zip", "named/SKILL.md"], ["named-root.zip", "SKILL.md"]]) {
    const text = entry(zip, name);
    assert.ok(!text.includes("disable-model-invocation"), text);
    assert.match(text, /^---\nname: named\ndescription: "named\. Load only when the user names named/);
    assert.match(text, /\nBody\.\n$/);
  }
});

test("the plugin zip keeps SKILL.md as written, for agents that read the invocation flag", (t) => {
  const { entry } = build(t);
  assert.match(entry("problem-solving-1.2.3.zip", "skills/named/SKILL.md"), /disable-model-invocation: true/);
});

test("the plugin zip drops the implicit-invocation policy, which hides plugin steps in ChatGPT", (t) => {
  const { entry } = build(t);
  assert.equal(entry("problem-solving-1.2.3.zip", "skills/named/agents/openai.yaml"), 'interface:\n  display_name: "named"\n');
});

test("single-skill zips keep the implicit-invocation policy", (t) => {
  const { entry } = build(t);
  assert.match(entry("named-root.zip", "agents/openai.yaml"), /allow_implicit_invocation: false/);
});

test("two builds give identical bytes", (t) => {
  const first = build(t);
  const bytes = readFileSync(join(first.out, "named.zip"));
  const second = build(t);
  assert.ok(bytes.equals(readFileSync(join(second.out, "named.zip"))));
});
