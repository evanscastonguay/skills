import { test } from "node:test";
import assert from "node:assert/strict";
import { lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { inventory } from "../scripts/lib/legacy.mjs";

const SCRIPT = new URL("../scripts/legacy-inventory.mjs", import.meta.url).pathname;
// Independent list: the eleven skill folders release.sh copied (origin/main of the old repo).
const OURS = ["s1-explore", "s2-clarify", "s2-grill-me", "s3-define", "s4-solutions", "s5-plan", "s6-implement", "tdd", "fog", "handoff", "ubiquitous-language"];
const START = "<!-- agentic-problem-solving:rules start -->";
const END = "<!-- agentic-problem-solving:rules end -->";

function fakeHome(files = {}) {
  const home = mkdtempSync(join(tmpdir(), "home-"));
  for (const [rel, content] of Object.entries(files)) {
    mkdirSync(dirname(join(home, rel)), { recursive: true });
    if (content && typeof content === "object" && content.symlink) symlinkSync(content.symlink, join(home, rel));
    else writeFileSync(join(home, rel), content);
  }
  return home;
}
const skill = (name) => ({ [`${name}/SKILL.md`]: `---\nname: ${name}\n---\n` });
const skillsIn = (dir, names) => Object.assign({}, ...names.map((n) => Object.fromEntries(Object.entries(skill(n)).map(([k, v]) => [`${dir}/${k}`, v]))));

/** Every path under dir with its type, size and mtime: proof that nothing was written or removed. */
function snapshot(dir) {
  const out = [];
  const walk = (rel) => {
    for (const f of readdirSync(join(dir, rel))) {
      const r = join(rel, f);
      const s = lstatSync(join(dir, r));
      out.push(`${r} ${s.isSymbolicLink() ? "l" : s.isDirectory() ? "d" : "f"} ${s.size} ${s.mtimeMs}`);
      if (s.isDirectory() && !s.isSymbolicLink()) walk(r);
    }
  };
  walk("");
  return out.sort();
}

const cli = (args, env = {}) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8", env: { ...process.env, ...env } });

test("a HOME without any legacy install reports nothing to remove", () => {
  const home = fakeHome({ ".claude/skills/mine/SKILL.md": "x" });
  const report = inventory(home);
  assert.deepEqual(report.commands, []);
  assert.deepEqual(report.warnings, []);
  const r = cli(["--home", home]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /No legacy install found/);
});

/** A HOME as release.sh --all --extra-skills <private> left it, next to the user's own files. */
function legacyHome(extra = {}) {
  return fakeHome({
    ...skillsIn(".claude/skills", [...OURS, "my-private", "unrelated"]),
    ".claude/skills/.aps-managed": [...OURS, "my-private"].join("\n") + "\n",
    ...skillsIn(".codex/skills", ["tdd", "fog"]),
    ".codex/skills/.system/skill-creator/SKILL.md": "x",
    ".codex/skills/.aps-managed": "fog\ntdd\n",
    ".codex/prompts/tdd.md": "# Tdd",
    ".codex/prompts/s1-explore.md": "# 1 Explore",
    ".codex/prompts/my-own-prompt.md": "mine",
    ".codex/prompts/.aps-managed": "s1-explore.md\ntdd.md\n",
    ".cursor/commands/handoff.md": "# Handoff",
    ".cursor/commands/review.md": "mine",
    ".codeium/windsurf/global_workflows/fog.md": "---\ndescription: x\n---",
    ".claude/CLAUDE.md": `# Mine\n\nKeep this.\n\n${START}\nrule one\nrule two\n${END}\n`,
    ".codex/AGENTS.md": "# Only mine\n",
    ...extra,
  });
}

const statusOf = (report, dir, entry) => report.items.find((i) => i.dir === dir && i.entry === entry)?.status;

test("legacy skills, generated files and their markers are marked for removal; private and unrelated entries are kept", () => {
  const home = legacyHome();
  const report = inventory(home);
  for (const n of OURS) assert.equal(statusOf(report, ".claude/skills", n), "remove", n);
  assert.equal(statusOf(report, ".claude/skills", "my-private"), "keep");
  assert.match(report.items.find((i) => i.entry === "my-private").reason, /--extra-skills/);
  assert.equal(statusOf(report, ".claude/skills", "unrelated"), "keep");
  assert.equal(statusOf(report, ".claude/skills", ".aps-managed"), "remove");
  assert.equal(statusOf(report, ".codex/skills", "tdd"), "remove");
  assert.equal(statusOf(report, ".codex/skills", ".system"), undefined, "client-owned hidden folders are not listed");
  assert.equal(statusOf(report, ".codex/prompts", "tdd.md"), "remove");
  assert.equal(statusOf(report, ".codex/prompts", "my-own-prompt.md"), "keep");
  assert.equal(statusOf(report, ".cursor/commands", "handoff.md"), "remove");
  assert.equal(statusOf(report, ".cursor/commands", "review.md"), "keep");
  assert.equal(statusOf(report, ".codeium/windsurf/global_workflows", "fog.md"), "remove");
  assert.deepEqual(report.rules.map((r) => [r.file, r.startLine, r.endLine]), [[".claude/CLAUDE.md", 5, 8]]);

  assert.ok(report.commands.includes(`rm -rf '${join(home, ".claude/skills/tdd")}'`));
  assert.ok(report.commands.includes(`rm '${join(home, ".cursor/commands/handoff.md")}'`));
  assert.ok(report.commands.includes(`rm '${join(home, ".claude/skills/.aps-managed")}'`));
  assert.ok(!report.commands.some((c) => /my-private|unrelated|my-own-prompt|review\.md|\.system|CLAUDE\.md|AGENTS\.md/.test(c)), report.commands.join("\n"));
  assert.equal(report.commands.length, 11 + 1 + 2 + 1 + 2 + 1 + 1 + 1);
});

test("a symlinked skill listed in .aps-managed is removed as a link, never followed", () => {
  const target = fakeHome(skill("tdd"));
  const home = fakeHome({ ".claude/skills/tdd": { symlink: join(target, "tdd") }, ".claude/skills/.aps-managed": "tdd\n" });
  const report = inventory(home);
  assert.ok(report.commands.includes(`rm '${join(home, ".claude/skills/tdd")}'`), report.commands.join("\n"));
  assert.match(report.items[0].reason, /symlink to /);
});

test("a skill folder with one of our names that no .aps-managed lists is only flagged for checking", () => {
  const home = fakeHome({
    ...skillsIn(".claude/skills", ["tdd", "handoff"]),
    ".claude/skills/.aps-managed": "handoff\n",
    ...skillsIn(".codex/skills", ["fog"]),
  });
  const report = inventory(home);
  assert.equal(statusOf(report, ".claude/skills", "handoff"), "remove");
  assert.equal(statusOf(report, ".claude/skills", "tdd"), "check");
  assert.equal(statusOf(report, ".codex/skills", "fog"), "check");
  assert.match(report.items.find((i) => i.entry === "tdd").reason, /not listed in \.aps-managed/);
  assert.ok(!report.commands.some((c) => /tdd|fog/.test(c)), report.commands.join("\n"));
  const text = cli(["--home", home]);
  assert.match(text.stdout, /check +tdd/);
});

test("a symlink into ~/.agents/skills is a skills CLI install (the new route) and is kept", () => {
  const home = fakeHome({
    ...skillsIn(".agents/skills", ["tdd", "fog"]),
    ".claude/skills/tdd": { symlink: "../../.agents/skills/tdd" },
    ".claude/skills/.aps-managed": "tdd\n",
  });
  symlinkSync(join(home, ".agents/skills/fog"), join(home, ".claude/skills/fog"));
  const report = inventory(home);
  assert.equal(statusOf(report, ".claude/skills", "tdd"), "keep");
  assert.equal(statusOf(report, ".claude/skills", "fog"), "keep");
  assert.match(report.items.find((i) => i.entry === "tdd").reason, /skills CLI/);
  assert.ok(!report.commands.some((c) => /tdd|fog/.test(c)), report.commands.join("\n"));
});

test("a symlink with one of our names that points elsewhere and is not listed is flagged for checking", () => {
  const target = fakeHome(skill("tdd"));
  const home = fakeHome({ ".claude/skills/tdd": { symlink: join(target, "tdd") } });
  assert.equal(statusOf(inventory(home), ".claude/skills", "tdd"), "check");
  assert.deepEqual(inventory(home).commands, []);
});

test("legacy copies next to an installed plugin raise a duplicate warning per client", () => {
  const plugin = (root) => ({ [`${root}/evanscastonguay/evanscastonguay-skills/0.1.0/skills/tdd/SKILL.md`]: "x" });
  const home = legacyHome({ ...plugin(".claude/plugins/cache"), ...plugin(".codex/plugins/cache") });
  const warnings = inventory(home).warnings;
  assert.equal(warnings.length, 2, warnings.join("\n"));
  assert.match(warnings[0], /^Claude Code: .*installed twice.*\.claude\/plugins\/cache\/evanscastonguay\/evanscastonguay-skills/);
  assert.match(warnings[1], /^Codex: .*fog, tdd/);
});

test("an uninstalled plugin (only orphaned cache versions) is not a duplicate", () => {
  const home = legacyHome({ ".claude/plugins/cache/evanscastonguay/evanscastonguay-skills/0.1.0/.orphaned_at": "1" });
  assert.deepEqual(inventory(home).warnings, []);
});

test("an unterminated rules block is reported as a warning", () => {
  const home = fakeHome({ ".codex/AGENTS.md": `a\n${START}\nrule\n` });
  const report = inventory(home);
  assert.deepEqual(report.rules.map((r) => [r.startLine, r.endLine]), [[2, null]]);
  assert.match(report.warnings[0], /no end marker/);
});

test("the CLI is read-only: HOME is byte-for-byte unchanged, in text and JSON mode", () => {
  const home = legacyHome({ ".claude/plugins/cache/evanscastonguay/evanscastonguay-skills/0.1.0/skills/tdd/SKILL.md": "x" });
  const before = snapshot(home);
  const text = cli(["--home", home]);
  assert.equal(text.status, 0, text.stderr);
  assert.match(text.stdout, /remove +tdd/);
  assert.match(text.stdout, /keep +my-private/);
  assert.match(text.stdout, /installed twice/);
  assert.match(text.stdout, /\.claude\/CLAUDE\.md: lines 5-8/);
  assert.match(text.stdout, /deletes nothing/);
  const json = cli(["--json"], { HOME: home });
  assert.equal(json.status, 0, json.stderr);
  const report = JSON.parse(json.stdout);
  assert.equal(report.home, home);
  assert.equal(report.commands.length, inventory(home).commands.length);
  assert.deepEqual(snapshot(home), before);
});

test("the CLI rejects unknown arguments", () => {
  assert.equal(cli(["--delete"]).status, 2);
});

test("a deploy folder that is itself a symlink (e.g. into a dotfiles repo) is still inventoried", () => {
  const dotfiles = fakeHome({ ...skill("tdd"), ".aps-managed": "tdd\n" });
  const home = fakeHome({ ".claude/skills": { symlink: dotfiles } });
  assert.equal(statusOf(inventory(home), ".claude/skills", "tdd"), "remove");
});
