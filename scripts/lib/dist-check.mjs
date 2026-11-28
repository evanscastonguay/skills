// Inspect a built dist/ before it is released: expected file set, SHA256SUMS, safe ZIP entries
// and one version everywhere. Returns one string per problem; [] means the dist is releasable.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { EXPECTED_SKILLS } from "./skills.mjs";
import { isJunkPath } from "./markdown.mjs";
import { collectionIdentity } from "./manifests.mjs";
import { listZip, readZip } from "./zip.mjs";

const PLUGIN_MANIFESTS = ["plugin.json", ".claude-plugin/plugin.json"];
const MARKETPLACE = ".claude-plugin/marketplace.json";

/** Every "version" value anywhere in a parsed JSON document. */
const versionsIn = (value) => (value && typeof value === "object"
  ? Object.entries(value).flatMap(([k, v]) => (k === "version" && typeof v === "string" ? [v] : versionsIn(v)))
  : []);

/** Relative paths of every artifact a build of this package version must produce (SHA256SUMS excluded). */
export function expectedArtifacts(pkg) {
  const { id, version } = collectionIdentity(pkg);
  return [
    ...EXPECTED_SKILLS.map((n) => `skills/${n}-${version}.zip`),
    ...EXPECTED_SKILLS.map((n) => `chat/${n}-${version}.md`),
    `${id}-${version}-plugin.zip`,
  ].sort();
}

/** Parse SHA256SUMS text into [{ hash, file }]. */
export const parseSums = (text) => text.split("\n").filter(Boolean).map((line) => {
  const m = /^([0-9a-f]{64}) {2}(.+)$/.exec(line);
  if (!m) throw new Error(`SHA256SUMS: malformed line ${JSON.stringify(line)}`);
  return { hash: m[1], file: m[2] };
});

export const sha256 = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");

function filesUnder(dir, rel = "") {
  return readdirSync(join(dir, rel)).flatMap((f) => {
    const r = rel ? `${rel}/${f}` : f;
    return statSync(join(dir, r)).isDirectory() ? filesUnder(dir, r) : [r];
  });
}

const unsafe = (name) => !name || name.startsWith("/") || name.includes("\\") || /^[A-Za-z]:/.test(name)
  || name.split("/").some((seg) => seg === ".." || seg === "." || seg === "");

function zipProblems(rel, path, { skill, version }) {
  const problems = [];
  let entries;
  try { entries = listZip(path); } catch (e) { return [`${rel}: ${e.message}`]; }
  const names = entries.map((e) => e.name);
  for (const name of names) {
    if (unsafe(name)) problems.push(`${rel}: unsafe entry ${JSON.stringify(name)}`);
    else if (isJunkPath(skill ? name : name.replace(/^\.claude-plugin\//, ""))) problems.push(`${rel}: junk entry ${JSON.stringify(name)}`);
    if (skill && !name.startsWith(`${skill}/`)) problems.push(`${rel}: entry ${JSON.stringify(name)} is outside ${skill}/`);
  }
  if (new Set(names).size !== names.length) problems.push(`${rel}: duplicate entries`);
  if (skill && !names.includes(`${skill}/SKILL.md`)) problems.push(`${rel}: missing ${skill}/SKILL.md`);
  if (problems.length) return problems;
  let content;
  try { content = readZip(path); } catch (e) { return [`${rel}: ${e.message}`]; }
  const edition = skill ? `${skill}/EDITION.txt` : "EDITION.txt";
  if (!content.has(edition)) problems.push(`${rel}: missing ${edition}`);
  else if (!content.get(edition).toString().split("\n")[0].endsWith(` version ${version}`)) {
    problems.push(`${rel}: ${edition} does not state version ${version}`);
  }
  if (skill) return problems;
  for (const m of PLUGIN_MANIFESTS) {
    if (!content.has(m)) { problems.push(`${rel}: missing ${m}`); continue; }
    const found = JSON.parse(content.get(m).toString()).version;
    if (found !== version) problems.push(`${rel}: ${m} version is ${found}, not ${version}`);
  }
  // The marketplace file carries no version today; if one is added, it must agree too.
  if (!content.has(MARKETPLACE)) problems.push(`${rel}: missing ${MARKETPLACE}`);
  else {
    for (const found of versionsIn(JSON.parse(content.get(MARKETPLACE).toString()))) {
      if (found !== version) problems.push(`${rel}: ${MARKETPLACE} version is ${found}, not ${version}`);
    }
  }
  return problems;
}

export function inspectDist(outDir, pkg) {
  const { id, version } = collectionIdentity(pkg);
  const expected = expectedArtifacts(pkg);
  const present = existsSync(outDir) ? filesUnder(outDir).filter((f) => f !== "SHA256SUMS") : [];
  const problems = [];
  for (const f of expected) if (!present.includes(f)) problems.push(`missing artifact: ${f}`);
  for (const f of present) if (!expected.includes(f)) problems.push(`unexpected file: ${f}`);

  if (!existsSync(join(outDir, "SHA256SUMS"))) problems.push("missing SHA256SUMS");
  else {
    const sums = parseSums(readFileSync(join(outDir, "SHA256SUMS"), "utf8"));
    const listed = sums.map((s) => s.file);
    for (const { hash, file } of sums) {
      if (!present.includes(file)) problems.push(`SHA256SUMS: ${file} is listed but missing`);
      else if (sha256(join(outDir, file)) !== hash) problems.push(`SHA256SUMS: ${file} does not match`);
    }
    for (const f of present) if (!listed.includes(f)) problems.push(`SHA256SUMS: ${f} is not listed`);
  }

  for (const rel of present.filter((f) => f.startsWith("chat/") && expected.includes(f))) {
    if (!readFileSync(join(outDir, rel), "utf8").split("\n", 4).includes(`- Collection: ${id}, version ${version}`)) {
      problems.push(`${rel}: header does not state version ${version}`);
    }
  }
  for (const rel of present.filter((f) => f.endsWith(".zip") && expected.includes(f))) {
    const skill = rel.startsWith("skills/") ? rel.slice("skills/".length, -`-${version}.zip`.length) : null;
    problems.push(...zipProblems(rel, join(outDir, rel), { skill, version }));
  }
  return problems;
}
