// Read-only inventory of what the old release.sh of evanscastonguay/agentic-problem-solving
// installed under a HOME directory. It never writes or deletes; it only suggests commands.
import { existsSync, lstatSync, readdirSync, readFileSync, readlinkSync, realpathSync, statSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { EXPECTED_SKILLS } from "./skills.mjs";

const MARKER = ".aps-managed";
export const RULES_START = "<!-- agentic-problem-solving:rules start -->";
export const RULES_END = "<!-- agentic-problem-solving:rules end -->";
const PLUGIN = "evanscastonguay-skills";

// Where release.sh deployed: copied skill folders, and Markdown files it generated from each SKILL.md.
const SKILL_DIRS = [
  { client: "Claude Code", dir: ".claude/skills" },
  { client: "Codex", dir: ".codex/skills" },
];
const GENERATED_DIRS = [
  { client: "Codex", dir: ".codex/prompts", kind: "prompt" },
  { client: "Cursor", dir: ".cursor/commands", kind: "command" },
  { client: "Windsurf", dir: ".codeium/windsurf/global_workflows", kind: "workflow" },
];
// Where a global skills CLI install (`npx skills add -g`) keeps its copies; client folders link here.
const SKILLS_CLI_DIR = ".agents/skills";
const RULE_FILES = [".claude/CLAUDE.md", ".codex/AGENTS.md"];
const PLUGIN_CACHES = [
  { client: "Claude Code", dir: ".claude/plugins/cache" },
  { client: "Codex", dir: ".codex/plugins/cache" },
];

const quote = (p) => `'${p.replaceAll("'", "'\\''")}'`;
const isDir = (p) => { try { return statSync(p).isDirectory(); } catch { return false; } };
const isDirOrLink = (p) => { try { const s = lstatSync(p); return s.isDirectory() || s.isSymbolicLink(); } catch { return false; } };
const list = (dir) => (isDir(dir) ? readdirSync(dir).sort() : []);
const real = (p) => { try { return realpathSync(p); } catch { return resolve(p); } };
/** True when the symlink at path resolves to somewhere inside dir. */
const linksInto = (path, link, dir) => {
  const target = real(resolve(dirname(path), link));
  const root = real(dir);
  return target === root || target.startsWith(root + sep);
};

function markerNames(dir) {
  const path = join(dir, MARKER);
  return existsSync(path) ? readFileSync(path, "utf8").split("\n").map((l) => l.trim()).filter(Boolean) : null;
}

/** Classify every entry of one deploy target. nameOf maps an entry to the skill name it would carry. */
function scanTarget(home, { client, dir, kind }, nameOf) {
  const abs = join(home, dir);
  const managed = markerNames(abs);
  const entries = [];
  for (const entry of list(abs)) {
    if (entry === MARKER) continue;
    if (entry.startsWith(".")) continue; // client-owned hidden folders such as Codex's .system
    const path = join(abs, entry);
    const link = lstatSync(path).isSymbolicLink() ? readlinkSync(path) : null;
    const name = nameOf(entry);
    const listed = managed?.includes(entry) ?? false;
    let status, reason;
    if (name && EXPECTED_SKILLS.includes(name)) {
      if (link && kind === "skill" && linksInto(path, link, join(home, SKILLS_CLI_DIR))) {
        status = "keep";
        reason = `skills CLI global install in ~/${SKILLS_CLI_DIR} (a current route, not release.sh)`;
      } else if (listed || kind !== "skill") {
        // release.sh lists what it wrote in .aps-managed. Generated prompts, commands and workflows
        // are plain <skill>.md files that nothing else names that way, so they are matched by name.
        status = "remove";
        reason = listed ? `listed in ${MARKER}` : `named like a file release.sh generated (${MARKER} missing or incomplete)`;
      } else {
        status = "check";
        reason = `same name as a skill of this collection, but not listed in ${MARKER}; it may be your own skill or another tool's copy, so inspect it before removing`;
      }
    } else if (listed) {
      status = "keep";
      reason = "private skill deployed with release.sh --extra-skills; not part of this collection";
    } else {
      status = "keep";
      reason = "not from this collection";
    }
    if (link) reason += `; symlink to ${link}`;
    entries.push({ client, dir, kind, entry, path, status, reason, symlink: !!link });
  }
  if (managed) entries.push({ client, dir, kind, entry: MARKER, path: join(abs, MARKER), status: "remove", reason: "release.sh bookkeeping file", symlink: false });
  return entries;
}

function rulesBlock(home, rel) {
  const path = join(home, rel);
  if (!existsSync(path)) return null;
  const lines = readFileSync(path, "utf8").split("\n");
  const start = lines.findIndex((l) => l === RULES_START);
  if (start === -1) return null;
  const end = lines.findIndex((l, i) => i > start && l === RULES_END);
  return { file: rel, path, startLine: start + 1, endLine: end === -1 ? null : end + 1 };
}

/** Active (not orphaned) installs of this plugin in a client's plugin cache. */
function pluginInstalls(home, { client, dir }) {
  const cache = join(home, dir);
  return list(cache).map((mkt) => join(cache, mkt, PLUGIN)).filter(isDir)
    .filter((p) => { const versions = list(p).filter((v) => isDir(join(p, v))); return versions.length === 0 || versions.some((v) => !existsSync(join(p, v, ".orphaned_at"))); })
    .map((path) => ({ client, path }));
}

export function inventory(home) {
  const items = [
    ...SKILL_DIRS.flatMap((t) => scanTarget(home, { ...t, kind: "skill" }, (e) => (isDirOrLink(join(home, t.dir, e)) ? e : null))),
    ...GENERATED_DIRS.flatMap((t) => scanTarget(home, t, (e) => (e.endsWith(".md") ? e.slice(0, -3) : null))),
  ];
  const rules = RULE_FILES.map((f) => rulesBlock(home, f)).filter(Boolean);
  const plugins = PLUGIN_CACHES.flatMap((c) => pluginInstalls(home, c));

  const warnings = [];
  for (const { client, path } of plugins) {
    const legacy = items.filter((i) => i.client === client && i.kind === "skill" && i.status === "remove" && i.entry !== MARKER);
    if (legacy.length) {
      warnings.push(`${client}: this collection is installed twice, as legacy copies (${legacy.map((i) => i.entry).join(", ")}) and as the plugin in ${path}. Remove the legacy copies.`);
    }
  }
  for (const r of rules) if (!r.endLine) warnings.push(`${r.path}: rules start marker on line ${r.startLine} has no end marker; edit by hand with care.`);

  const commands = items.filter((i) => i.status === "remove")
    .map((i) => (i.kind === "skill" && !i.symlink && i.entry !== MARKER ? `rm -rf ${quote(i.path)}` : `rm ${quote(i.path)}`));
  return { home, items, rules, plugins, warnings, commands };
}

export function formatReport({ home, items, rules, warnings, commands }) {
  const out = [`Legacy install inventory for HOME=${home} (read-only; nothing was changed)`, ""];
  if (!items.some((i) => i.status === "remove") && !rules.length) {
    out.push("No legacy install found.");
  }
  const dirs = [...new Set(items.map((i) => i.dir))];
  for (const dir of dirs) {
    const mine = items.filter((i) => i.dir === dir);
    out.push(`~/${dir} (${mine[0].client} ${mine[0].kind}s; release.sh deployed here)`);
    for (const i of mine) out.push(`  ${i.status.padEnd(6)} ${i.entry}  (${i.reason})`);
    out.push("");
  }
  if (rules.length) {
    out.push("Global rules blocks (edit by hand; delete the lines, markers included):");
    for (const r of rules) out.push(`  ~/${r.file}: lines ${r.startLine}-${r.endLine ?? "?"}`);
    out.push("");
  }
  if (warnings.length) {
    out.push("Warnings:");
    for (const w of warnings) out.push(`  ! ${w}`);
    out.push("");
  }
  if (commands.length) {
    out.push("Suggested removal commands (review each one first; this script deletes nothing):");
    for (const c of commands) out.push(`  ${c}`);
    out.push("");
  }
  return out.join("\n").trimEnd() + "\n";
}
