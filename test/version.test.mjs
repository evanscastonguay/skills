import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { manifestDrift } from "../scripts/lib/manifests.mjs";

const REPO = new URL("..", import.meta.url).pathname;
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

test("npm run version:packages turns a patch changeset into one new version everywhere", { timeout: 120_000 }, () => {
  const root = mkdtempSync(join(tmpdir(), "version-"));
  for (const f of ["package.json", "package-lock.json", ".changeset/config.json", "scripts", "CHANGELOG.md", "plugin.json", ".claude-plugin"]) {
    cpSync(join(REPO, f), join(root, f), { recursive: true });
  }
  symlinkSync(join(REPO, "node_modules"), join(root, "node_modules"), "dir");
  writeFileSync(join(root, ".gitignore"), "node_modules\n");
  const git = (...a) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...a], { cwd: root, encoding: "utf8" });
  git("init", "-q");
  git("add", "-A");
  git("commit", "-qm", "base");
  writeFileSync(join(root, ".changeset/brave-fix.md"), '---\n"evanscastonguay-skills": patch\n---\n\nFix the handoff wording.\n');
  git("add", "-A");
  git("commit", "-qm", "changeset");

  const [major, minor, patch] = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version.split(".").map(Number);
  const prev = `${major}.${minor}.${patch}`;
  const next = `${major}.${minor}.${patch + 1}`;

  execFileSync(npm, ["run", "version:packages"], { cwd: root, stdio: "pipe" });

  const read = (f) => JSON.parse(readFileSync(join(root, f), "utf8"));
  assert.equal(read("package.json").version, next);
  assert.equal(read("plugin.json").version, next);
  assert.equal(read(".claude-plugin/plugin.json").version, next);
  assert.equal(read("package-lock.json").version, next);
  assert.equal(read("package-lock.json").packages[""].version, next);
  assert.deepEqual(manifestDrift(root), []);
  const changelog = readFileSync(join(root, "CHANGELOG.md"), "utf8");
  assert.ok(changelog.indexOf(`## ${next}`) < changelog.indexOf(`## ${prev}`), changelog);
  assert.match(changelog, new RegExp(`## ${next.replaceAll(".", "\\.")}\\n\\n### Patch Changes\\n\\n- [0-9a-f]{7}: Fix the handoff wording\\.`));
  assert.ok(!existsSync(join(root, ".changeset/brave-fix.md")), "changeset consumed");
});
