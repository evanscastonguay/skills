// Enforces the rules in AGENTS.md: every SKILL.md has valid frontmatter with a
// name and a description; every promoted skill is listed in the plugin
// manifest, the top-level README and its group README, and has a docs page;
// non-promoted skills appear in none of them; each skill's invocation is
// declared the same way for Claude Code and Codex; promoted skills name no skill
// outside this collection and avoid other collections' trigger words;
// CLAUDE.md links to AGENTS.md.
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { basename, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

// Usage: node scripts/check-sync.mjs [root]. The root defaults to this repo;
// tests pass a throwaway tree.
const root = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL("..", import.meta.url));
// The promoted groups live in package.json ("config.promotedGroups"), so this
// script and its tests read one list.
const PROMOTED = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).config.promotedGroups;
const failures = [];
const read = (path) => readFileSync(join(root, path), "utf8");
// The repo-relative POSIX path of an absolute path under root.
const repoPath = (absolute) => relative(root, absolute).split(sep).join("/");

// Every skill on disk, as "<group>/<name>".
const skills = readdirSync(join(root, "skills"), { withFileTypes: true })
  .filter((g) => g.isDirectory())
  .flatMap((g) =>
    readdirSync(join(root, "skills", g.name), { withFileTypes: true })
      .filter((s) => s.isDirectory() && existsSync(join(root, "skills", g.name, s.name, "SKILL.md")))
      .map((s) => `${g.name}/${s.name}`),
  );
const promoted = new Set(skills.filter((s) => PROMOTED.includes(s.split("/")[0])));

// Records a failure for each promoted skill missing from actual and each entry
// of actual that is not a promoted skill.
function expectPromotedSet(label, actual) {
  for (const s of promoted) if (!actual.has(s)) failures.push(`${label}: missing ${s}`);
  for (const s of actual) if (!promoted.has(s)) failures.push(`${label}: lists ${s}, which is not a promoted skill`);
}

// Plugin manifest: entries of the form ./skills/<group>/<name>.
const manifest = JSON.parse(read(".claude-plugin/plugin.json"));
const manifestLabel = ".claude-plugin/plugin.json skills";
const manifestSkills = new Set();
for (const entry of Array.isArray(manifest.skills) ? manifest.skills : []) {
  const m = typeof entry === "string" && entry.match(/^\.\/skills\/([^/]+\/[^/]+?)\/?$/);
  if (m) manifestSkills.add(m[1]);
  else failures.push(`${manifestLabel}: malformed entry ${JSON.stringify(entry)}, expected ./skills/<group>/<name>`);
}
expectPromotedSet(manifestLabel, manifestSkills);

// Link targets in markdown text: inline links [x](target) and reference-style
// definitions [x]: target. Angle brackets, titles and #anchors are dropped.
const linkTargets = (text) =>
  [...text.matchAll(/\]\(\s*<?([^)\s>]+)|^[ \t]{0,3}\[[^\]]+\]:[ \t]*<?([^\s>]+)/gm)].map((m) =>
    (m[1] ?? m[2]).replace(/#.*$/, ""),
  );

// The "<group>/<name>" a README link points to, whatever its form: with or
// without ./, to the skill folder or its SKILL.md, or as a full GitHub URL.
const README_URL = /^https:\/\/github\.com\/evanscastonguay\/skills\/(?:blob|tree)\/main\//;
const readmeLinks = (text) =>
  new Set(
    linkTargets(text)
      .map((t) => t.replace(README_URL, "").replace(/^\.\//, "").match(/^skills\/([^/]+\/[^/]+)(?:\/(?:SKILL\.md)?)?$/))
      .filter(Boolean)
      .map((m) => m[1]),
  );

// Top-level README: only the ## Reference section must match the promoted set;
// other prose is free, but a non-promoted skill may not be linked anywhere.
const readme = read("README.md");
const reference = readme.match(/^## Reference[ \t]*\r?\n([\s\S]*?)(?=^## |(?![\s\S]))/m)?.[1] ?? "";
expectPromotedSet("README.md ## Reference", readmeLinks(reference));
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

// Docs pages: docs/<group>/<name>.md for promoted skills, and nothing else.
expectPromotedSet(
  "docs pages",
  new Set(
    PROMOTED.flatMap((group) =>
      existsSync(join(root, "docs", group))
        ? readdirSync(join(root, "docs", group))
            .filter((f) => f.endsWith(".md"))
            .map((f) => `${group}/${f.slice(0, -3)}`)
        : [],
    ),
  ),
);

// Parses YAML into a mapping (empty text gives {}). On a parse error or a
// non-mapping, records message and returns undefined.
function parseYaml(text, message) {
  try {
    const value = parse(text) ?? {};
    if (typeof value === "object" && !Array.isArray(value)) return value;
    failures.push(`${message} (not a mapping)`);
  } catch (error) {
    failures.push(`${message} (${error.message.split("\n")[0]})`);
  }
  return undefined;
}

// Frontmatter of every SKILL.md under skills/, at any depth: valid YAML (the
// parser the skills CLI uses, so a skill it would skip fails here first) with a
// non-empty name and description. Maps each path to its parsed frontmatter.
const frontmatter = new Map();
const failuresBeforeFrontmatter = failures.length;
for (const file of readdirSync(join(root, "skills"), { recursive: true })) {
  const path = repoPath(join(root, "skills", file));
  if (basename(path) !== "SKILL.md") continue;
  const frontText = read(path).match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
  if (frontText === undefined) {
    failures.push(`${path}: missing frontmatter`);
    continue;
  }
  const front = parseYaml(frontText, `${path}: frontmatter is not valid YAML`);
  frontmatter.set(path, front);
  for (const key of ["name", "description"]) {
    if (front !== undefined && (typeof front[key] !== "string" || front[key].trim() === "")) {
      failures.push(`${path}: missing \`${key}\` in frontmatter`);
    }
  }
}
if (failures.length > failuresBeforeFrontmatter) {
  failures.push('Hint: quote any frontmatter value that contains ": " or starts with a YAML indicator character.');
}

// Invocation: the Claude Code flag and the Codex policy come as a pair.
for (const skill of skills) {
  const dir = `skills/${skill}`;
  if (!frontmatter.has(`${dir}/SKILL.md`)) continue; // no frontmatter: reported above
  const front = frontmatter.get(`${dir}/SKILL.md`);
  if (!existsSync(join(root, dir, "agents/openai.yaml"))) {
    failures.push(`${dir}: missing agents/openai.yaml`);
    continue;
  }
  const codex = parseYaml(read(`${dir}/agents/openai.yaml`), `${dir}/agents/openai.yaml: not valid YAML`);
  if (front === undefined || codex === undefined) continue;
  const userInvoked = front["disable-model-invocation"] === true;
  const implicitOff = codex.policy?.allow_implicit_invocation === false;
  if (userInvoked !== implicitOff) {
    failures.push(
      userInvoked
        ? `${dir}: disable-model-invocation is true but agents/openai.yaml lacks policy.allow_implicit_invocation: false`
        : `${dir}: agents/openai.yaml disables implicit invocation but SKILL.md lacks disable-model-invocation: true`,
    );
  }
}

// Self-contained (ADR 0002): every file a promoted skill ships names only
// skills in this collection, by /slash reference or a Skill tool call, and
// avoids the trigger words of other collections' model-invoked skills.
const FOREIGN_TRIGGERS = ["grill"];
const collectionSkillNames = new Set([...promoted].map((s) => s.split("/")[1]));
// Names compare lowercased: /TDD names the same skill as /tdd.
const ownSkill = (ref) => {
  const lower = ref.toLowerCase();
  const [plugin, name] = lower.includes(":") ? lower.split(":") : [manifest.name, lower];
  return plugin === manifest.name && collectionSkillNames.has(name);
};
// A slash reference starts a word (after space, a quote, a bracket or markdown
// emphasis; not inside a path, a URL or and/or) and ends it. A bare one-word
// root path like /tmp cannot be told apart from a command, so it is reported;
// /tmp/x is a path and passes.
const SLASH_REF = /(?<=^|[\s`("'*_[])\/([a-z][a-z0-9-]*(?::[a-z0-9][a-z0-9-]*)?)(?![a-z0-9/:-]|_\w|\.\w)/gim;
// Skill tool calls: every quoted name after "skill tool" on a line, and the
// function form Skill("name").
const SKILL_TOOL_LINE = /skill tool([^\n]*)/gi;
const QUOTED_NAME = /["`]([^"`\s]+)["`]/g;
const SKILL_FUNCTION_CALL = /\bSkill\(\s*["'`]([^"'`\s]+)["'`]/gi;
for (const skill of promoted) {
  for (const file of readdirSync(join(root, "skills", skill), { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue;
    const path = repoPath(join(file.parentPath, file.name));
    const text = read(path);
    for (const [, ref] of text.matchAll(SLASH_REF)) {
      if (!ownSkill(ref)) failures.push(`${path}: names /${ref}, which is not a skill in this collection`);
    }
    const called = new Set([
      ...[...text.matchAll(SKILL_TOOL_LINE)].flatMap(([, rest]) => [...rest.matchAll(QUOTED_NAME)].map((m) => m[1])),
      ...[...text.matchAll(SKILL_FUNCTION_CALL)].map((m) => m[1]),
    ]);
    for (const ref of called) {
      if (!ownSkill(ref)) failures.push(`${path}: calls the Skill tool with ${ref}, which is not a skill in this collection`);
    }
    for (const word of FOREIGN_TRIGGERS) {
      if (text.toLowerCase().includes(word)) {
        failures.push(`${path}: uses "${word}", a trigger word of another collection's model-invoked skill`);
      }
    }
  }
}

// CLAUDE.md is a symlink that resolves to this repo's AGENTS.md (ADR 0001).
const claude = join(root, "CLAUDE.md");
const agents = join(root, "AGENTS.md");
if (
  !existsSync(claude) ||
  !existsSync(agents) ||
  !lstatSync(claude).isSymbolicLink() ||
  realpathSync(claude) !== realpathSync(agents)
) {
  failures.push("CLAUDE.md: must be a symlink to AGENTS.md");
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  console.error(`\n${failures.length} sync error(s). See the rules in AGENTS.md.`);
  process.exit(1);
}
console.log(`All ${promoted.size} promoted skills are in sync.`);
