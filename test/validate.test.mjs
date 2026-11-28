import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { validateRepo } from "../scripts/lib/validate.mjs";

const repo = new URL("..", import.meta.url).pathname;

/** A copy of the real collection and its manifests in a scratch dir, for one rule to break. */
function fixture() {
  const root = mkdtempSync(join(tmpdir(), "validate-"));
  for (const p of ["package.json", "plugin.json", ".claude-plugin", "skills"]) cpSync(join(repo, p), join(root, p), { recursive: true });
  return root;
}
const edit = (root, path, fn) => writeFileSync(join(root, path), fn(readFileSync(join(root, path), "utf8")));
const errorsMatching = (root, re) => validateRepo(root).filter((e) => re.test(e));

test("the shipped repository is valid", () => {
  assert.deepEqual(validateRepo(repo), []);
});

test("a copied fixture is valid before it is broken", () => {
  assert.deepEqual(validateRepo(fixture()), []);
});

test("reports a missing skill and an extra skill", () => {
  const root = fixture();
  rmSync(join(root, "skills/handoff"), { recursive: true });
  mkdirSync(join(root, "skills/extra"));
  writeFileSync(join(root, "skills/extra/SKILL.md"), "---\nname: extra\ndescription: Extra.\n---\n");
  assert.deepEqual(validateRepo(root), ["skills/: missing skill handoff", "skills/: unexpected skill extra"]);
});

test("reports a name that differs from its directory or is not lowercase-hyphen", () => {
  const root = fixture();
  edit(root, "skills/tdd/SKILL.md", (t) => t.replace("name: tdd", "name: TDD"));
  assert.deepEqual(validateRepo(root), [
    'skills/tdd/SKILL.md: name "TDD" must be lowercase letters, digits and single hyphens',
    'skills/tdd/SKILL.md: name "TDD" does not match directory "tdd"',
  ]);
});

test("reports a missing, multi-line or over-long description", () => {
  const root = fixture();
  edit(root, "skills/fog/SKILL.md", (t) => t.replace(/^description: .*\n/m, ""));
  edit(root, "skills/s3-define/SKILL.md", (t) => t.replace(/^(description: .*)$/m, "$1\n  continued"));
  edit(root, "skills/s5-plan/SKILL.md", (t) => t.replace(/^description: .*$/m, `description: ${"x".repeat(1025)}`));
  const errors = validateRepo(root);
  assert.equal(errors.length, 3, errors.join("\n"));
  assert.equal(errors[0], "skills/fog/SKILL.md: description is missing");
  assert.match(errors[1], /^skills\/s3-define\/SKILL\.md: .*not a single-line/);
  assert.equal(errors[2], "skills/s5-plan/SKILL.md: description is 1025 characters; the limit is 1024");
});

test("reports a link to a bundled resource that does not exist", () => {
  const root = fixture();
  renameSync(join(root, "skills/tdd/mocking.md"), join(root, "skills/tdd/mocks.md"));
  assert.deepEqual(validateRepo(root), ["skills/tdd/SKILL.md: link mocking.md does not resolve inside skills/tdd/"]);
});

test("reports links that escape the skill directory or use absolute paths, even when the target exists", () => {
  const root = fixture();
  edit(root, "skills/s3-define/SKILL.md", (t) => `${t}\nSee [tests](../tdd/tests.md), [abs](/etc/hosts) and [home](file:///etc/hosts).\n`);
  assert.deepEqual(validateRepo(root), [
    "skills/s3-define/SKILL.md: link ../tdd/tests.md escapes skills/s3-define/",
    "skills/s3-define/SKILL.md: link /etc/hosts is an absolute path",
    "skills/s3-define/SKILL.md: link file:///etc/hosts is an absolute path",
  ]);
});

test("accepts web links, in-page anchors and links with fragments to bundled files", () => {
  const root = fixture();
  edit(root, "skills/tdd/SKILL.md", (t) => `${t}\n[web](https://example.com/x.md) [anchor](#rules) [frag](./tests.md#good) [mail](mailto:a@b.c)\n`);
  assert.deepEqual(validateRepo(root), []);
});

test("ignores link syntax inside fenced code blocks", () => {
  const root = fixture();
  edit(root, "skills/tdd/SKILL.md", (t) => `${t}\n\`\`\`md\n[example](not-shipped.md)\n\`\`\`\n`);
  assert.deepEqual(validateRepo(root), []);
});

test("reports symlinks anywhere in a skill", () => {
  const root = fixture();
  symlinkSync(join(root, "skills/tdd/tests.md"), join(root, "skills/fog/tests.md"));
  assert.deepEqual(validateRepo(root), ["skills/fog/tests.md: symlinks are not allowed"]);
});

test("reports stray files such as .DS_Store inside or beside skills", () => {
  const root = fixture();
  writeFileSync(join(root, "skills/.DS_Store"), "");
  writeFileSync(join(root, "skills/fog/.DS_Store"), "");
  writeFileSync(join(root, "skills/notes.txt"), "");
  assert.deepEqual(validateRepo(root), [
    "skills/.DS_Store: stray file",
    "skills/notes.txt: stray file",
    "skills/fog/.DS_Store: stray file",
  ]);
});

test("reports manifests that are stale relative to package.json", () => {
  const root = fixture();
  edit(root, "package.json", (t) => t.replace(/"version": "[^"]+"/, '"version": "99.0.0"'));
  assert.deepEqual(validateRepo(root), [
    ".claude-plugin/plugin.json: out of date with package.json; run npm run gen:manifests",
    "plugin.json: out of date with package.json; run npm run gen:manifests",
  ]);
});

test("reports skills that change the agreed invocation policy", () => {
  const root = fixture();
  edit(root, "skills/fog/SKILL.md", (t) => t.replace("name: fog\n", "name: fog\ndisable-model-invocation: true\n"));
  mkdirSync(join(root, "skills/tdd/agents"));
  writeFileSync(join(root, "skills/tdd/agents/openai.yaml"), "policy:\n  allow_implicit_invocation: false\n");
  assert.deepEqual(validateRepo(root), [
    "skills/fog/SKILL.md: disable-model-invocation changes the agreed invocation policy",
    "skills/tdd/agents/openai.yaml: allow_implicit_invocation changes the agreed invocation policy",
  ]);
});

test("reports hooks or MCP servers added at the plugin root", () => {
  const root = fixture();
  mkdirSync(join(root, "hooks"));
  writeFileSync(join(root, "hooks/hooks.json"), "{}");
  writeFileSync(join(root, ".mcp.json"), "{}");
  assert.deepEqual(validateRepo(root), [".mcp.json: not allowed in this plugin", "hooks: not allowed in this plugin"]);
});

test("npm run validate exits 1 and lists problems for an invalid tree, 0 for a valid one", () => {
  const script = join(repo, "scripts/validate.mjs");
  const ok = spawnSync(process.execPath, [script], { cwd: fixture(), encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /11 skills valid/);
  const root = fixture();
  rmSync(join(root, "skills/fog/fog.py"));
  writeFileSync(join(root, "skills/fog/notes.md"), "");
  edit(root, "skills/fog/SKILL.md", (t) => `${t}\n[script](fog.py)\n`);
  const bad = spawnSync(process.execPath, [script], { cwd: root, encoding: "utf8" });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /skills\/fog\/SKILL\.md: link fog\.py does not resolve inside skills\/fog\//);
});

test("npm run validate notes descriptions over 200 characters without failing", () => {
  const script = join(repo, "scripts/validate.mjs");
  const ok = spawnSync(process.execPath, [script], { cwd: fixture(), encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stderr);
  const note = ok.stdout.split("\n").filter((l) => /^ {2}- /.test(l));
  assert.match(ok.stdout, /Note: 10 descriptions are over 200 characters/);
  assert.equal(note.length, 10);
  assert.ok(note.some((l) => /fog \(391\)/.test(l)));
  assert.ok(!note.some((l) => /handoff/.test(l)), "handoff (86) is under 200");
});
