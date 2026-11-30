// Test harness for scripts/check-sync.mjs. Convention: one test file per sync
// rule, named scripts/check-sync/<rule>.test.mjs, each building a valid tree with
// makeRepo(t) and breaking it in one way before calling runCheck().
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../check-sync.mjs", import.meta.url));
import { readFileSync } from "node:fs";
const PROMOTED = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")).config.promotedGroups;

// Path of the real repository root.
export const repoRoot = fileURLToPath(new URL("../..", import.meta.url));

// The SKILL.md and agents/openai.yaml of a skill that passes the invocation rule.
export const skillMd = (name, { userInvoked = false } = {}) =>
  `---\nname: ${name}\ndescription: ${name}.\n${userInvoked ? "disable-model-invocation: true\n" : ""}---\n\nBody.\n`;
export const openaiYaml = (name, { userInvoked = false } = {}) =>
  `interface:\n  display_name: "${name}"\n${userInvoked ? "policy:\n  allow_implicit_invocation: false\n" : ""}`;

// Builds, in a temp dir removed after test t, a minimal repo tree that passes
// the sync check: one promoted skill (problem-solving/sample) and CLAUDE.md linking to
// AGENTS.md. Returns the root path, a write(path, content) helper and
// addSkill(group, name, { userInvoked }). addSkill writes a valid skill and, for
// a promoted group, rewrites plugin.json, the README Reference section, the
// group README and the docs page so the tree stays valid; call it before
// breaking any of those files.
// Pass { prefix } to name the temp dir differently (e.g. with a space).
export function makeRepo(t, { prefix = "check-sync-" } = {}) {
  const root = mkdtempSync(join(tmpdir(), prefix));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (path, content) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  };
  const promoted = [];
  const addSkill = (group, name, options = {}) => {
    write(`skills/${group}/${name}/SKILL.md`, skillMd(name, options));
    write(`skills/${group}/${name}/agents/openai.yaml`, openaiYaml(name, options));
    if (!PROMOTED.includes(group)) return;
    promoted.push([group, name]);
    write(
      ".claude-plugin/plugin.json",
      JSON.stringify({ name: "fixture", skills: promoted.map(([g, n]) => `./skills/${g}/${n}`) }, null, 2),
    );
    write(
      "README.md",
      `## Reference\n\n${promoted.map(([g, n]) => `- [${n}](./skills/${g}/${n}/SKILL.md): ${n}.\n`).join("")}`,
    );
    write(
      `skills/${group}/README.md`,
      promoted
        .filter(([g]) => g === group)
        .map(([, n]) => `- [${n}](./${n}/SKILL.md): ${n}.\n`)
        .join(""),
    );
    write(`docs/${group}/${name}.md`, `# ${name}\n`);
  };
  write("AGENTS.md", "Rules.\n");
  write("package.json", JSON.stringify({ name: "fixture", config: { promotedGroups: PROMOTED } }, null, 2));
  symlinkSync("AGENTS.md", join(root, "CLAUDE.md"));
  addSkill("problem-solving", "sample");
  return { root, write, addSkill };
}

// Runs the sync check against root. Returns { status, stdout, stderr }.
export function runCheck(root) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [script, root], { encoding: "utf8" });
  return { status, stdout, stderr };
}
