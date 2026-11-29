// Enforces the sync rules in AGENTS.md: every promoted skill is listed in the
// plugin manifest, the top-level README, its group README and has a docs page;
// non-promoted skills appear in none of them; each skill's invocation is
// declared the same way for Claude Code and Codex; CLAUDE.md links to AGENTS.md.
import { existsSync, lstatSync, readFileSync, readdirSync, readlinkSync } from "node:fs";
import { join, resolve } from "node:path";
import { parse } from "yaml";

// Usage: node scripts/check-sync.mjs [root]. The root defaults to this repo;
// tests pass a throwaway tree.
const root = process.argv[2] ? resolve(process.argv[2]) : new URL("..", import.meta.url).pathname;
const PROMOTED = ["problem-solving", "engineering"];
const failures = [];
const read = (path) => readFileSync(join(root, path), "utf8");

// Every skill on disk, as "<group>/<name>".
const skills = readdirSync(join(root, "skills"), { withFileTypes: true })
  .filter((g) => g.isDirectory())
  .flatMap((g) =>
    readdirSync(join(root, "skills", g.name), { withFileTypes: true })
      .filter((s) => s.isDirectory() && existsSync(join(root, "skills", g.name, s.name, "SKILL.md")))
      .map((s) => `${g.name}/${s.name}`),
  );
const promoted = new Set(skills.filter((s) => PROMOTED.includes(s.split("/")[0])));

function compare(label, actual) {
  for (const s of promoted) if (!actual.has(s)) failures.push(`${label}: missing ${s}`);
  for (const s of actual) if (!promoted.has(s)) failures.push(`${label}: lists ${s}, which is not a promoted skill`);
}

// Plugin manifest.
const manifest = JSON.parse(read(".claude-plugin/plugin.json"));
compare(
  ".claude-plugin/plugin.json skills",
  new Set((manifest.skills ?? []).map((p) => p.replace(/^\.\/skills\//, "").replace(/\/$/, ""))),
);

// Top-level README: links of the form ./skills/<group>/<name>/SKILL.md. Only the
// ## Reference section must match the promoted set; other prose is free, but a
// non-promoted skill may not be linked anywhere.
const readmeLinks = (text) =>
  new Set([...text.matchAll(/\]\(\.\/skills\/([^/)]+\/[^/)]+)\/SKILL\.md\)/g)].map((m) => m[1]));
const readme = read("README.md");
const reference = readme.match(/^## Reference[ \t]*\r?\n([\s\S]*?)(?=^## |(?![\s\S]))/m)?.[1] ?? "";
compare("README.md ## Reference", readmeLinks(reference));
for (const s of readmeLinks(readme)) {
  if (!promoted.has(s)) failures.push(`README.md: links ${s}, which is not a promoted skill`);
}

// Group READMEs: links of the form ./<name>/SKILL.md, in each promoted group.
for (const group of PROMOTED) {
  const path = `skills/${group}/README.md`;
  const inGroup = new Set([...promoted].filter((s) => s.startsWith(`${group}/`)));
  if (!existsSync(join(root, path))) {
    if (inGroup.size > 0) failures.push(`${path}: missing`);
    continue;
  }
  const listed = new Set([...read(path).matchAll(/\]\(\.\/([^/)]+)\/SKILL\.md\)/g)].map((m) => `${group}/${m[1]}`));
  for (const s of inGroup) if (!listed.has(s)) failures.push(`${path}: missing ${s}`);
  for (const s of listed) if (!inGroup.has(s)) failures.push(`${path}: lists ${s}, which is not in this group`);
}

// Docs pages: docs/<group>/<name>.md for promoted skills only. A page with no
// matching skill is allowed when it opens, after the H1, with "> **Archived.**".
const archived = (path) => /^# [^\n]*\n+> \*\*Archived\.\*\*/.test(read(path).replace(/\r\n/g, "\n"));
compare(
  "docs pages",
  new Set(
    PROMOTED.flatMap((group) =>
      existsSync(join(root, "docs", group))
        ? readdirSync(join(root, "docs", group))
            .filter((f) => f.endsWith(".md"))
            .map((f) => `${group}/${f.slice(0, -3)}`)
            .filter((s) => promoted.has(s) || !archived(`docs/${s}.md`))
        : [],
    ),
  ),
);

// Invocation: the Claude Code flag and the Codex policy come as a pair.
for (const skill of skills) {
  const dir = `skills/${skill}`;
  const front = parse(read(`${dir}/SKILL.md`).match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "") ?? {};
  const userInvoked = front["disable-model-invocation"] === true;
  if (!existsSync(join(root, dir, "agents/openai.yaml"))) {
    failures.push(`${dir}: missing agents/openai.yaml`);
    continue;
  }
  const codex = parse(read(`${dir}/agents/openai.yaml`)) ?? {};
  const implicitOff = codex.policy?.allow_implicit_invocation === false;
  if (userInvoked !== implicitOff) {
    failures.push(
      userInvoked
        ? `${dir}: disable-model-invocation is true but agents/openai.yaml lacks policy.allow_implicit_invocation: false`
        : `${dir}: agents/openai.yaml disables implicit invocation but SKILL.md lacks disable-model-invocation: true`,
    );
  }
}

// CLAUDE.md is a symlink to AGENTS.md (ADR 0001).
const claude = join(root, "CLAUDE.md");
if (!existsSync(claude) || !lstatSync(claude).isSymbolicLink() || readlinkSync(claude) !== "AGENTS.md") {
  failures.push("CLAUDE.md: must be a symlink to AGENTS.md");
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  console.error(`\n${failures.length} sync error(s). See the rules in AGENTS.md.`);
  process.exit(1);
}
console.log(`All ${promoted.size} promoted skills are in sync.`);
