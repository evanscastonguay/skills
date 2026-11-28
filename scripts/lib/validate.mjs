// Repository checks that every delivery route relies on. validateRepo returns a list of
// human-readable problems (empty = valid) instead of stopping at the first one.
import { existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { EXPECTED_SKILLS, parseFrontmatter } from "./skills.mjs";
import { manifestDrift } from "./manifests.mjs";

const SKILL_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_NAME = 64;
const MAX_DESCRIPTION = 1024;
// Editor/OS/build leftovers that must never ship inside a skill.
// Plugin components this collection deliberately does not ship (skills only).
const FORBIDDEN_ROOT_ENTRIES = [".mcp.json", ".lsp.json", "agents", "commands", "hooks", "monitors"];
const isStray = (entry) => entry.startsWith(".") || entry.endsWith("~") || entry.endsWith(".tmp") ||
  ["Thumbs.db", "desktop.ini", "__pycache__", "node_modules"].includes(entry);

export function validateRepo(root) {
  const errors = [];
  const skillsDir = join(root, "skills");
  const dirs = readdirSync(skillsDir).filter((d) => lstatSync(join(skillsDir, d)).isDirectory()).sort();
  for (const name of [...EXPECTED_SKILLS].sort()) if (!dirs.includes(name)) errors.push(`skills/: missing skill ${name}`);
  for (const dir of dirs) if (!EXPECTED_SKILLS.includes(dir)) errors.push(`skills/: unexpected skill ${dir}`);
  for (const entry of readdirSync(skillsDir).sort()) {
    if (!dirs.includes(entry) || isStray(entry)) errors.push(`skills/${entry}: stray file`);
  }
  for (const dir of dirs.filter((d) => !isStray(d))) {
    errors.push(...checkTree(join(skillsDir, dir), `skills/${dir}`), ...checkSkill(join(skillsDir, dir), dir));
  }
  for (const path of manifestDrift(root)) errors.push(`${path}: out of date with package.json; run npm run gen:manifests`);
  // Exact-name match: existsSync("agents") would also match AGENTS.md on case-insensitive file systems.
  for (const entry of readdirSync(root).sort()) {
    if (FORBIDDEN_ROOT_ENTRIES.includes(entry)) errors.push(`${entry}: not allowed in this plugin`);
  }
  return errors;
}

function checkSkill(skillDir, dir) {
  const where = `skills/${dir}/SKILL.md`;
  const path = join(skillDir, "SKILL.md");
  if (!existsSync(path)) return [`${where}: missing`];
  let parsed;
  try { parsed = parseFrontmatter(readFileSync(path, "utf8")); } catch (e) { return [`${where}: ${e.message}`]; }
  const { name, description } = parsed.data;
  const errors = [];
  if (!name) errors.push(`${where}: name is missing`);
  else {
    if (!SKILL_NAME.test(name) || name.length > MAX_NAME) errors.push(`${where}: name "${name}" must be lowercase letters, digits and single hyphens`);
    if (name !== dir) errors.push(`${where}: name "${name}" does not match directory "${dir}"`);
  }
  if ("disable-model-invocation" in parsed.data) errors.push(`${where}: disable-model-invocation changes the agreed invocation policy`);
  if (!description) errors.push(`${where}: description is missing`);
  else if (description.length > MAX_DESCRIPTION) errors.push(`${where}: description is ${description.length} characters; the limit is ${MAX_DESCRIPTION}`);
  for (const link of markdownLinks(parsed.body)) {
    const problem = checkLink(skillDir, link);
    if (problem) errors.push(`${where}: link ${link} ${problem.replace("SKILL_DIR", `skills/${dir}/`)}`);
  }
  return errors;
}

/** Walk a skill directory without following symlinks; report symlinks and stray files. */
function checkTree(dir, label) {
  return readdirSync(dir).sort().flatMap((entry) => {
    const path = join(dir, entry);
    const where = `${label}/${entry}`;
    const stat = lstatSync(path);
    if (stat.isSymbolicLink()) return [`${where}: symlinks are not allowed`];
    if (isStray(entry)) return [`${where}: stray file`];
    if (entry === "openai.yaml" && /allow_implicit_invocation\s*:\s*false/.test(readFileSync(path, "utf8"))) {
      return [`${where}: allow_implicit_invocation changes the agreed invocation policy`];
    }
    return stat.isDirectory() ? checkTree(path, where) : [];
  });
}

/** Markdown link and image targets outside fenced code blocks and inline code spans. */
export function markdownLinks(markdown) {
  const prose = markdown.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, "").replace(/`[^`\n]*`/g, "");
  return [...prose.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+["'(][^)]*)?\)/g)].map((m) => m[1]);
}

/** Return why a link target is not a bundled resource of skillDir, or null if it is fine. */
function checkLink(skillDir, link) {
  if (link.startsWith("#")) return null;
  if (/^file:/i.test(link) || link.startsWith("/") || link.startsWith("~") || /^[a-z]:[\\/]/i.test(link) || isAbsolute(link)) return "is an absolute path";
  if (/^[a-z][a-z0-9+.-]*:/i.test(link)) return null; // https:, mailto: and other external links
  const target = resolve(skillDir, decodeURI(link.replace(/[?#].*$/, "")));
  const rel = relative(skillDir, target);
  if (rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel)) return "escapes SKILL_DIR";
  return existsSync(target) && lstatSync(target).isFile() ? null : "does not resolve inside SKILL_DIR";
}
