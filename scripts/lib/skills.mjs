// The skill collection as data: the expected inventory, a strict parser for the
// single-line frontmatter these skills use, and a loader that reads skills/<name>/.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

export const EXPECTED_SKILLS = Object.freeze([
  "s1-explore", "s2-clarify", "s2-grill-me", "s3-define", "s4-solutions", "s5-plan",
  "s6-implement", "tdd", "fog", "handoff", "ubiquitous-language",
]);

const KEY_LINE = /^([a-z][a-z0-9-]*):(?:\s+(.*))?$/;

/** Parse `---`-delimited frontmatter of `key: value` lines. Values may be "double-quoted" (JSON) or 'single-quoted'. */
export function parseFrontmatter(text) {
  const lines = text.split("\n");
  if (lines[0] !== "---") throw new Error("missing frontmatter: file must start with ---");
  const end = lines.indexOf("---", 1);
  if (end === -1) throw new Error("unterminated frontmatter: no closing ---");
  const data = {};
  for (let i = 1; i < end; i++) {
    const m = KEY_LINE.exec(lines[i]);
    if (!m) throw new Error(`frontmatter line ${i + 1} is not a single-line "key: value": ${JSON.stringify(lines[i])}`);
    const [, key, raw = ""] = m;
    if (Object.hasOwn(data, key)) throw new Error(`frontmatter has duplicate key "${key}"`);
    const value = unquote(raw.trim(), key);
    if (value === "") throw new Error(`frontmatter has empty value for "${key}"`);
    data[key] = value;
  }
  return { data, body: lines.slice(end + 1).join("\n") };
}

function unquote(raw, key) {
  if (raw.startsWith('"')) {
    try { return JSON.parse(raw); } catch { throw new Error(`frontmatter value for "${key}" is not a valid quoted string`); }
  }
  if (raw.startsWith("'")) {
    if (!raw.endsWith("'") || raw.length < 2) throw new Error(`frontmatter value for "${key}" is not a valid quoted string`);
    return raw.slice(1, -1).replaceAll("''", "'");
  }
  return raw;
}

function listFiles(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}

/** Load every skills/<dir>/SKILL.md under `root`, sorted by name, with package-relative file lists. */
export function loadCollection(root) {
  const skillsDir = join(root, "skills");
  return readdirSync(skillsDir)
    .filter((d) => statSync(join(skillsDir, d)).isDirectory())
    .sort()
    .map((dir) => {
      const path = join(skillsDir, dir, "SKILL.md");
      const where = `skills/${dir}/SKILL.md`;
      let text;
      try { text = readFileSync(path, "utf8"); } catch { throw new Error(`${where}: missing`); }
      let parsed;
      try { parsed = parseFrontmatter(text); } catch (e) { throw new Error(`${where}: ${e.message}`); }
      if (parsed.data.name !== dir) throw new Error(`${where}: name "${parsed.data.name}" does not match directory "${dir}"`);
      const files = listFiles(join(skillsDir, dir)).map((f) => relative(join(skillsDir, dir), f)).sort();
      return { name: dir, dir: join(skillsDir, dir), frontmatter: parsed.data, body: parsed.body, files };
    });
}
