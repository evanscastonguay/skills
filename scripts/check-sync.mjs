// Enforces the rules in AGENTS.md: every SKILL.md has valid frontmatter with a
// name and a description; each promoted group ships as a plugin folder that the
// Claude and Cursor marketplaces point at and that holds only what users need,
// with a portable Agent Plugins manifest carrying a valid OpenAI listing; every
// promoted skill is listed in its plugin manifest, the top-level README and its
// plugin README, and has a docs page; non-promoted skills appear in none of
// them and mark themselves internal; each skill's invocation is declared the
// same way for Claude Code and Codex, and a user-invoked skill's description
// says it loads only when named; promoted skills name sibling skills bare,
// name no skill outside this collection and avoid other collections' trigger
// words; CLAUDE.md links to AGENTS.md.
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

// Usage: node scripts/check-sync.mjs [root]. The root defaults to this repo;
// tests pass a throwaway tree.
const root = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL("..", import.meta.url));
// The promoted groups live in package.json ("config.promotedGroups"), so this
// script and its tests read one list.
const PROMOTED = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).config.promotedGroups;
const failures = [];
const exists = (path) => existsSync(join(root, path));
const read = (path) => readFileSync(join(root, path), "utf8");
const subdirs = (path) =>
  exists(path) ? readdirSync(join(root, path), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [];
// Every file path under dir (repo-relative, POSIX), without following symlinks.
const filesUnder = (dir) =>
  readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? filesUnder(`${dir}/${e.name}`) : e.isFile() ? [`${dir}/${e.name}`] : [],
  );

// Layout (ADR 0003): a promoted group ships as the plugin in plugins/<group>/,
// its skills at plugins/<group>/skills/<name>. Any other group stays in
// skills/<group>/<name> at the root and ships in no plugin.
// Maps every skill on disk, as "<group>/<name>", to its folder.
const skillDir = new Map();
for (const group of PROMOTED) {
  for (const name of subdirs(`plugins/${group}/skills`)) {
    const dir = `plugins/${group}/skills/${name}`;
    if (exists(`${dir}/SKILL.md`)) skillDir.set(`${group}/${name}`, dir);
  }
}
for (const group of subdirs("skills")) {
  for (const name of subdirs(`skills/${group}`)) {
    const dir = `skills/${group}/${name}`;
    if (!exists(`${dir}/SKILL.md`)) continue;
    if (PROMOTED.includes(group)) failures.push(`${dir}: a promoted skill belongs in plugins/${group}/skills/${name}`);
    else skillDir.set(`${group}/${name}`, dir);
  }
}
const skills = [...skillDir.keys()];
const promoted = new Set(skills.filter((s) => PROMOTED.includes(s.split("/")[0])));
const inGroup = (group) => new Set([...promoted].filter((s) => s.startsWith(`${group}/`)));

// Records a failure for each skill of expected missing from actual and each
// entry of actual not in expected.
function expectSet(label, actual, expected = promoted, other = "which is not a promoted skill") {
  for (const s of expected) if (!actual.has(s)) failures.push(`${label}: missing ${s}`);
  for (const s of actual) if (!expected.has(s)) failures.push(`${label}: lists ${s}, ${other}`);
}

// Plugin manifests: plugins/<group>/.claude-plugin/plugin.json, with skills
// entries of the form ./skills/<name>.
const manifests = new Map();
for (const group of PROMOTED) {
  const path = `plugins/${group}/.claude-plugin/plugin.json`;
  if (!exists(path)) {
    if (inGroup(group).size > 0) failures.push(`${path}: missing`);
    continue;
  }
  const manifest = JSON.parse(read(path));
  manifests.set(group, manifest);
  const listed = new Set();
  for (const entry of Array.isArray(manifest.skills) ? manifest.skills : []) {
    const m = typeof entry === "string" && entry.match(/^\.\/skills\/([^/]+?)\/?$/);
    if (m) listed.add(`${group}/${m[1]}`);
    else failures.push(`${path} skills: malformed entry ${JSON.stringify(entry)}, expected ./skills/<name>`);
  }
  expectSet(`${path} skills`, listed, inGroup(group), "which is not a skill in this plugin");
}

// Marketplaces: the Claude one (also read by Codex, Copilot, Droid and the
// skills CLI) and the Cursor one (ADR 0004) each hold one entry per plugin
// folder, under the plugin's own name, and no entry pointing anywhere else.
const MARKETPLACES = [".claude-plugin/marketplace.json", ".cursor-plugin/marketplace.json"];
const normalizeSource = (source) => (typeof source === "string" ? source.replace(/^\.\//, "").replace(/\/$/, "") : source);
for (const marketplacePath of manifests.size > 0 ? MARKETPLACES : []) {
  const entries = exists(marketplacePath) ? (JSON.parse(read(marketplacePath)).plugins ?? []) : [];
  if (!exists(marketplacePath)) failures.push(`${marketplacePath}: missing`);
  for (const [group, manifest] of manifests) {
    const entry = entries.find((e) => normalizeSource(e.source) === `plugins/${group}`);
    if (!entry) failures.push(`${marketplacePath}: no plugin entry with source ./plugins/${group}`);
    else if (entry.name !== manifest.name) {
      failures.push(`${marketplacePath}: the entry for ./plugins/${group} is named ${entry.name}, but its plugin.json says ${manifest.name}`);
    }
  }
  for (const e of entries) {
    const source = normalizeSource(e.source);
    if (![...manifests.keys()].some((g) => source === `plugins/${g}`)) {
      failures.push(`${marketplacePath}: lists source ${JSON.stringify(e.source)}, which is not a promoted plugin folder`);
    }
  }
}

// The portable manifest (ADR 0004): plugins/<group>/plugin.json in the Agent
// Plugins format, whose schema is closed, carrying the OpenAI directory
// listing under extensions["com.openai"].interface within that directory's
// limits. scripts/sync-manifests.mjs --check covers its identity fields.
const AGENT_PLUGINS_SCHEMA = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
const AGENT_PLUGINS_FIELDS = new Set(["$schema", "name", "version", "description", "author", "homepage", "repository", "license", "keywords", "extensions"]);
const OPENAI_TEXT_LIMITS = { displayName: 30, shortDescription: 30, longDescription: 4000, developerName: 80 };
for (const [group, manifest] of manifests) {
  const path = `plugins/${group}/plugin.json`;
  if (!exists(path)) {
    failures.push(`${path}: missing; run node scripts/sync-manifests.mjs`);
    continue;
  }
  const portable = JSON.parse(read(path));
  if (portable.$schema !== AGENT_PLUGINS_SCHEMA) failures.push(`${path}: $schema must be ${AGENT_PLUGINS_SCHEMA}`);
  if (portable.name !== manifest.name) failures.push(`${path}: name ${portable.name} differs from .claude-plugin/plugin.json (${manifest.name})`);
  for (const key of Object.keys(portable)) {
    if (!AGENT_PLUGINS_FIELDS.has(key)) failures.push(`${path}: ${key} is not an Agent Plugins field; the schema is closed`);
  }
  const listing = portable.extensions?.["com.openai"]?.interface;
  if (listing === undefined) {
    failures.push(`${path}: missing extensions["com.openai"].interface, the OpenAI directory listing`);
    continue;
  }
  for (const [field, max] of Object.entries(OPENAI_TEXT_LIMITS)) {
    if (typeof listing[field] !== "string" || listing[field].trim() === "") failures.push(`${path}: the OpenAI listing needs ${field}`);
    else if (listing[field].length > max) failures.push(`${path}: the OpenAI listing ${field} is ${listing[field].length} characters, over ${max}`);
  }
  const prompts = listing.defaultPrompt ?? [];
  if (prompts.length > 3 || prompts.some((p) => p.length > 128)) failures.push(`${path}: the OpenAI listing allows up to 3 defaultPrompt entries of 128 characters`);
  const capabilities = listing.capabilities ?? [];
  if (capabilities.length > 20 || capabilities.some((c) => c.length > 120)) failures.push(`${path}: the OpenAI listing allows up to 20 capabilities of 120 characters`);
  if (typeof listing.logo !== "string" || !exists(`plugins/${group}/${listing.logo.replace(/^\.\//, "")}`)) {
    failures.push(`${path}: the OpenAI listing logo must point at a file in the plugin`);
  }
}

// The plugin ships only what users need (ADR 0003): the plugin directory
// rejects symlinks and OS metadata files, and holds any plugin that carries
// package tooling, which Claude Code would install for every user. Its icon is
// a square PNG of 512 to 2048 px under 2 MB, fixed at the first submission.
const OS_METADATA = new Set([".DS_Store", "Thumbs.db", "desktop.ini", "__MACOSX"]);
const PACKAGE_TOOLING = new Set([
  "package.json",
  "package-lock.json",
  "npm-shrinkwrap.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  "bun.lock",
  "bun.lockb",
  "node_modules",
]);
function checkShipped(dir) {
  for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
    const path = `${dir}/${e.name}`;
    if (e.isSymbolicLink()) failures.push(`${path}: a symlink in the plugin; the plugin directory rejects symlinks`);
    else if (OS_METADATA.has(e.name)) failures.push(`${path}: an OS metadata file in the plugin; delete it`);
    else if (PACKAGE_TOOLING.has(e.name)) {
      failures.push(`${path}: package tooling in the plugin; keep it at the repository root (ADR 0003)`);
    } else if (e.isDirectory()) checkShipped(path);
  }
}
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
for (const [group, manifest] of manifests) {
  checkShipped(`plugins/${group}`);
  const icon = `plugins/${group}/${typeof manifest.icon === "string" ? manifest.icon.replace(/^\.\//, "") : ".claude-plugin/icon.png"}`;
  if (!exists(icon)) {
    failures.push(`${icon}: missing; the plugin directory needs a square PNG icon of 512 to 2048 px`);
    continue;
  }
  const png = readFileSync(join(root, icon));
  if (png.length > 2 * 1024 * 1024) failures.push(`${icon}: over 2 MB`);
  if (png.length < 24 || !png.subarray(0, 8).equals(PNG_SIGNATURE) || png.toString("latin1", 12, 16) !== "IHDR") {
    failures.push(`${icon}: not a PNG`);
    continue;
  }
  const [width, height] = [png.readUInt32BE(16), png.readUInt32BE(20)];
  if (width !== height) failures.push(`${icon}: ${width}x${height} is not square`);
  else if (width < 512 || width > 2048) failures.push(`${icon}: ${width} px is outside 512 to 2048 px`);
}

// Link targets in markdown text: inline links [x](target) and reference-style
// definitions [x]: target. Angle brackets, titles and #anchors are dropped.
const linkTargets = (text) =>
  [...text.matchAll(/\]\(\s*<?([^)\s>]+)|^[ \t]{0,3}\[[^\]]+\]:[ \t]*<?([^\s>]+)/gm)].map((m) =>
    (m[1] ?? m[2]).replace(/#.*$/, ""),
  );

// README links to skills, whatever their form: with or without ./, to the
// skill folder or its SKILL.md, or as a full GitHub URL. Returns
// [{ target, id, dir }], id being "<group>/<name>" and dir the linked folder.
const README_URL = /^https:\/\/github\.com\/evanscastonguay\/skills\/(?:blob|tree)\/main\//;
const SKILL_LINK = /^(plugins\/([^/]+)\/skills\/([^/]+)|skills\/([^/]+)\/([^/]+))(?:\/(?:SKILL\.md)?)?$/;
const readmeLinks = (text) =>
  linkTargets(text).flatMap((target) => {
    const m = target.replace(README_URL, "").replace(/^\.\//, "").match(SKILL_LINK);
    return m ? [{ target, id: m[2] ? `${m[2]}/${m[3]}` : `${m[4]}/${m[5]}`, dir: m[1] }] : [];
  });

// Top-level README: only the ## Reference section must match the promoted set;
// other prose is free, but a non-promoted skill may not be linked anywhere, and
// every skill link must point at the folder the skill lives in.
const readme = read("README.md");
const reference = readme.match(/^## Reference[ \t]*\r?\n([\s\S]*?)(?=^## |(?![\s\S]))/m)?.[1] ?? "";
expectSet("README.md ## Reference", new Set(readmeLinks(reference).map((l) => l.id)));
for (const { target, id, dir } of readmeLinks(readme)) {
  if (!promoted.has(id)) failures.push(`README.md: links ${id}, which is not a promoted skill`);
  else if (skillDir.get(id) !== dir) failures.push(`README.md: links ${target}, but ${id} lives in ${skillDir.get(id)}`);
}

// The README's install wording is copied word for word from the install block
// (.agents/install-block.md); each <copy-to-readme> block not marked optional
// must appear in README.md as written.
const INSTALL_BLOCK = ".agents/install-block.md";
if (exists(INSTALL_BLOCK)) {
  for (const [, attributes, body] of read(INSTALL_BLOCK).matchAll(/<copy-to-readme([^>]*)>\r?\n([\s\S]*?)<\/copy-to-readme>/g)) {
    if (/\boptional\b/.test(attributes)) continue;
    if (!readme.includes(body.trim())) {
      const id = attributes.match(/id="([^"]+)"/)?.[1] ?? "unnamed";
      failures.push(`README.md: the "${id}" install block differs from ${INSTALL_BLOCK}; copy it again word for word`);
    }
  }
}

// Plugin READMEs: links of the form ./skills/<name>/SKILL.md, in each promoted
// group. The README is also what the plugin directory shows.
for (const group of PROMOTED) {
  const path = `plugins/${group}/README.md`;
  if (!exists(path)) {
    if (inGroup(group).size > 0) failures.push(`${path}: missing`);
    continue;
  }
  const listed = new Set([...read(path).matchAll(/\]\(\.\/skills\/([^/)]+)\/SKILL\.md\)/g)].map((m) => `${group}/${m[1]}`));
  expectSet(path, listed, inGroup(group), "which is not in this group");
}

// Docs pages: docs/<group>/<name>.md for promoted skills, and nothing else.
expectSet(
  "docs pages",
  new Set(
    PROMOTED.flatMap((group) =>
      exists(`docs/${group}`)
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

// Frontmatter of every SKILL.md under skills/ and plugins/, at any depth: valid
// YAML (the parser the skills CLI uses, so a skill it would skip fails here
// first) with a non-empty name and description. Maps each path to its parsed
// frontmatter.
const frontmatter = new Map();
const failuresBeforeFrontmatter = failures.length;
for (const path of ["skills", "plugins"].filter(exists).flatMap(filesUnder)) {
  if (!path.endsWith("/SKILL.md")) continue;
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
for (const dir of skillDir.values()) {
  if (!frontmatter.has(`${dir}/SKILL.md`)) continue; // no frontmatter: reported above
  const front = frontmatter.get(`${dir}/SKILL.md`);
  if (!exists(`${dir}/agents/openai.yaml`)) {
    failures.push(`${dir}: missing agents/openai.yaml`);
    continue;
  }
  const codex = parseYaml(read(`${dir}/agents/openai.yaml`), `${dir}/agents/openai.yaml: not valid YAML`);
  if (front === undefined || codex === undefined) continue;
  const userInvoked = front["disable-model-invocation"] === true;
  const implicitOff = codex.policy?.allow_implicit_invocation === false;
  // Many agents read neither flag, so a user-invoked skill also says so in its
  // description, which every agent reads (ADR 0004).
  const name = dir.split("/").at(-1);
  if (userInvoked && !String(front.description).includes(`Load only when the user names ${name}`)) {
    failures.push(`${dir}/SKILL.md: a user-invoked skill's description must end with "Load only when the user names ${name}; never pick it from the task alone."`);
  }
  // The skills CLI also walks the root skills/ folder, so a skill that ships in
  // no plugin hides itself from it.
  if (dir.startsWith("skills/") && front.metadata?.internal !== true) {
    failures.push(`${dir}/SKILL.md: a skill outside a plugin needs metadata: { internal: true }, or the skills CLI offers it to users`);
  }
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
const pluginNames = new Set([...manifests.values()].map((m) => String(m.name).toLowerCase()));
// Names compare lowercased: /TDD names the same skill as /tdd.
const ownSkill = (ref) => {
  const lower = ref.toLowerCase();
  const [plugin, name] = lower.includes(":") ? lower.split(":") : [undefined, lower];
  return (plugin === undefined || pluginNames.has(plugin)) && collectionSkillNames.has(name);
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
  for (const path of filesUnder(skillDir.get(skill))) {
    const text = read(path);
    for (const [, ref] of text.matchAll(SLASH_REF)) {
      if (!ownSkill(ref)) failures.push(`${path}: names /${ref}, which is not a skill in this collection`);
      // Each agent starts a skill its own way (/name, $name, @name), so a
      // shipped skill names its siblings bare (ADR 0004).
      else failures.push(`${path}: write ${ref.split(":").at(-1)} without the slash; agents start skills with /, $ or @`);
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
