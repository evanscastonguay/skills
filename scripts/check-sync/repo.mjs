// Test harness for scripts/check-sync.mjs. Convention: one test file per sync
// rule, named scripts/check-sync/<rule>.test.mjs, each building a valid tree with
// makeRepo(t) and breaking it in one way before calling runCheck().
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../check-sync.mjs", import.meta.url));
const PROMOTED = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")).config.promotedGroups;

// Path of the real repository root.
export const repoRoot = fileURLToPath(new URL("../..", import.meta.url));

// The SKILL.md and agents/openai.yaml of a skill that passes the invocation rule.
// A user-invoked skill's description carries the "Load only when" clause; an
// internal one (any skill outside a plugin) hides itself from the skills CLI.
export const skillMd = (name, { userInvoked = false, internal = false } = {}) =>
  `---\nname: ${name}\ndescription: "${name}.${userInvoked ? ` Load only when the user names ${name}; never pick it from the task alone.` : ""}"\n${
    userInvoked ? "disable-model-invocation: true\n" : ""
  }${internal ? "metadata:\n  internal: true\n" : ""}---\n\nBody.\n`;
export const openaiYaml = (name, { userInvoked = false } = {}) =>
  `interface:\n  display_name: "${name}"\n${userInvoked ? "policy:\n  allow_implicit_invocation: false\n" : ""}`;

// The folder a skill lives in (ADR 0003): plugins/<group>/skills/<name> for a
// promoted group, skills/<group>/<name> for any other.
export const skillPath = (group, name) =>
  PROMOTED.includes(group) ? `plugins/${group}/skills/${name}` : `skills/${group}/${name}`;

// The first 24 bytes of a PNG of the given size: all the check reads.
export const pngHeader = (width, height) => {
  const buffer = Buffer.alloc(24);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(buffer, 0);
  buffer.writeUInt32BE(13, 8);
  buffer.write("IHDR", 12, "latin1");
  buffer.writeUInt32BE(width, 16);
  buffer.writeUInt32BE(height, 20);
  return buffer;
};

// The fixture's one plugin.
export const PLUGIN = "plugins/problem-solving";
export const MANIFEST = `${PLUGIN}/.claude-plugin/plugin.json`;
export const ICON = `${PLUGIN}/.claude-plugin/icon.png`;
export const PORTABLE = `${PLUGIN}/plugin.json`;
export const MARKETPLACES = [".claude-plugin/marketplace.json", ".cursor-plugin/marketplace.json"];

// A portable Agent Plugins manifest with a minimal valid OpenAI listing.
export const portableManifest = (name) => ({
  $schema: "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  name,
  extensions: {
    "com.openai": {
      interface: {
        displayName: "Fixture",
        shortDescription: "A fixture plugin",
        longDescription: "A fixture plugin for the sync check.",
        developerName: "Fixture",
        logo: "./.claude-plugin/icon.png",
      },
    },
  },
});

// Builds, in a temp dir removed after test t, a minimal repo tree that passes
// the sync check: one promoted skill (problem-solving/sample) in the plugin
// folder plugins/problem-solving, with its two manifests, icon and README, the
// Claude and Cursor marketplaces pointing at it, and CLAUDE.md linking to AGENTS.md. Returns the
// root path, a write(path, content) helper and addSkill(group, name,
// { userInvoked }). addSkill writes a valid skill and, for a promoted group,
// rewrites plugin.json, the marketplace, the README Reference section, the
// plugin README and the docs page so the tree stays valid; call it before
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
    const dir = skillPath(group, name);
    write(`${dir}/SKILL.md`, skillMd(name, { internal: !PROMOTED.includes(group), ...options }));
    write(`${dir}/agents/openai.yaml`, openaiYaml(name, options));
    if (!PROMOTED.includes(group)) return;
    promoted.push([group, name]);
    const groups = [...new Set(promoted.map(([g]) => g))];
    for (const g of groups) {
      const names = promoted.filter(([pg]) => pg === g).map(([, n]) => n);
      write(
        `plugins/${g}/.claude-plugin/plugin.json`,
        JSON.stringify({ name: g, skills: names.map((n) => `./skills/${n}`) }, null, 2),
      );
      write(`plugins/${g}/.claude-plugin/icon.png`, pngHeader(1024, 1024));
      write(`plugins/${g}/plugin.json`, JSON.stringify(portableManifest(g), null, 2));
      write(`plugins/${g}/README.md`, names.map((n) => `- [${n}](./skills/${n}/SKILL.md): ${n}.\n`).join(""));
    }
    for (const marketplace of MARKETPLACES) {
      write(marketplace, JSON.stringify({ name: "fixture", plugins: groups.map((g) => ({ name: g, source: `./plugins/${g}` })) }, null, 2));
    }
    write(
      "README.md",
      `## Reference\n\n${promoted.map(([g, n]) => `- [${n}](./${skillPath(g, n)}/SKILL.md): ${n}.\n`).join("")}`,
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
