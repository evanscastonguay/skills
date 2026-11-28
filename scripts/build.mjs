#!/usr/bin/env node
// Build the delivery editions in dist/ from skills/ (the only maintained skill text).
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { loadCollection } from "./lib/skills.mjs";
import { writeZip } from "./lib/zip.mjs";

const NOTICES = ["LICENSE", "THIRD_PARTY_NOTICES.md"];
const PLUGIN_ROOT_FILES = ["README.md", "LICENSE", "THIRD_PARTY_NOTICES.md", "plugin.json"];
const PLUGIN_ID = "evanscastonguay-skills";
const JUNK_SEGMENT = (seg) => seg.startsWith(".") || seg === "node_modules" || seg === "__pycache__";
const JUNK_FILE = (f) => /\.(pyc|tmp)$/.test(f);

/** Shippable files of a skill, relative to its directory, without VCS/OS/dependency junk. */
function shippable(skill) {
  return skill.files.filter((f) => !f.split("/").some(JUNK_SEGMENT) && !JUNK_FILE(f));
}

function fileEntry(absPath, name) {
  const executable = (statSync(absPath).mode & 0o111) !== 0;
  return { name, data: readFileSync(absPath), mode: executable ? 0o755 : 0o644 };
}

function editionStamp(skillName, version, sourceCommit) {
  return [
    `${skillName} — evanscastonguay-skills version ${version}`,
    `Source commit: ${sourceCommit} (https://github.com/evanscastonguay/skills)`,
    "This is a snapshot. It does not update itself: replace or remove it manually.",
    "",
  ].join("\n");
}

const REPO_URL = "https://github.com/evanscastonguay/skills";
// Skill-specific wording for what to do when the helpers are not available in the chat.
const HELPER_FALLBACK = {
  fog: 'follow the skill\'s "Without Python or file access" fallback: give the complete orientation in chat, labelled **Unsaved**, and say that no page or link was created',
};
const LINK = /\]\(([^)\s]+)\)/g;
const anchorFor = (file) => `reference-${file.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
const headingSlug = (h) => h.trim().toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").replace(/ /g, "-");

/** Rewrite links to inlined references as in-page anchors; anything else relative is an error. */
function resolveLinks(skillName, text, references) {
  return text.replace(LINK, (all, target) => {
    if (/^(https?:|mailto:|#)/.test(target)) return all;
    if (references.includes(target)) return `](#${anchorFor(target)})`;
    throw new Error(`${skillName}: unresolved relative link "${target}" in chat edition`);
  });
}

function assertAnchorsExist(skillName, md) {
  const prose = md.replace(/```[\s\S]*?```/g, "");
  const anchors = new Set([
    ...[...prose.matchAll(/^#{1,6} (.+)$/gm)].map((m) => headingSlug(m[1])),
    ...[...md.matchAll(/<a id="([^"]+)"><\/a>/g)].map((m) => m[1]),
  ]);
  for (const [, target] of prose.matchAll(LINK)) {
    if (target.startsWith("#") && !anchors.has(target.slice(1))) {
      throw new Error(`${skillName}: in-page link "${target}" has no matching heading in chat edition`);
    }
  }
}

/** A pasteable, self-contained edition of one skill: stamp, capability frame, body, inlined references. */
export function chatEdition(skill, { version, sourceCommit }) {
  const files = shippable(skill).filter((f) => f !== "SKILL.md");
  const references = files.filter((f) => f.endsWith(".md"));
  const helpers = files.filter((f) => !f.endsWith(".md"));
  const frame = [
    `- **Native first.** If this client can load the \`${skill.name}\` skill natively (an installed plugin or an uploaded skill), that version is primary; use this pasted text only when it is not available.`,
    "- **Act only through tools you actually have.** In this chat, act only through tools you actually have. If you have none, say so once and work in the conversation. Never describe a file read, command, test run, commit, upload, page or link as happening unless a tool actually did it and returned a result.",
    "- **Proposals are not results.** Never present a proposed command, test or file as run, passing or saved. Label content that was not saved to a file **Unsaved**, and label every test or command you could not run as not executed.",
    "- **Scope.** Apply only the skill below. This edition adds no other skills, global rules, account access, subagents or tools.",
  ];
  if (references.length) {
    frame.push(`- **References.** The skill's reference files (${references.map((f) => `\`${f}\``).join(", ")}) are included as appendices at the end; its links point there.`);
  }
  if (helpers.length) {
    const fallback = HELPER_FALLBACK[skill.name] ?? "follow the skill's own fallback for missing tools";
    frame.push(`- **Helper files are not in this text.** ${helpers.map((f) => `\`${f}\``).join(" and ")} ship in the upload bundle \`${skill.name}-${version}.zip\` and the plugin, not here. Steps below that run or read them apply only if you actually have those files and can execute them. Otherwise ${fallback}.`);
  }
  const parts = [
    `# Skill: ${skill.name} (chat edition)`,
    "",
    `- Collection: evanscastonguay-skills, version ${version}`,
    `- Source commit: ${sourceCommit} (${REPO_URL})`,
    "- Snapshot, replace manually. This text never updates itself. To update, replace it with a newer edition; to stop using it, remove it from the conversation, project or custom instructions where you pasted it.",
    "",
    "## How to use this edition",
    "",
    ...frame,
    "",
    "## When to use",
    "",
    skill.frontmatter.description,
    "",
    "---",
    "",
    resolveLinks(skill.name, skill.body.trim(), references),
  ];
  for (const ref of references) {
    const text = readFileSync(join(skill.dir, ref), "utf8").trim();
    parts.push("", "---", "", `<a id="${anchorFor(ref)}"></a>`, "", `## Reference: ${ref}`, "", resolveLinks(`${skill.name}/${ref}`, text, references));
  }
  const md = parts.join("\n") + "\n";
  assertAnchorsExist(skill.name, md);
  return md;
}

/** Build every edition into outDir. Returns { version, sourceCommit }. */
export function build({ root, outDir, sourceCommit }) {
  const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const skills = loadCollection(root);

  // Remove only what this build owns (including stale versions), then rebuild it.
  rmSync(join(outDir, "skills"), { recursive: true, force: true });
  rmSync(join(outDir, "chat"), { recursive: true, force: true });
  rmSync(join(outDir, "SHA256SUMS"), { force: true });
  if (existsSync(outDir)) {
    for (const f of readdirSync(outDir)) if (f.startsWith(`${PLUGIN_ID}-`) && f.endsWith("-plugin.zip")) rmSync(join(outDir, f));
  }
  const artifacts = [];
  const emit = (rel, write) => { write(join(outDir, rel)); artifacts.push(rel); };

  mkdirSync(join(outDir, "skills"), { recursive: true });
  for (const skill of skills) {
    const entries = shippable(skill).map((f) => fileEntry(join(skill.dir, f), `${skill.name}/${f}`));
    for (const n of NOTICES) entries.push(fileEntry(join(root, n), `${skill.name}/${n}`));
    entries.push({ name: `${skill.name}/EDITION.txt`, data: Buffer.from(editionStamp(skill.name, version, sourceCommit)) });
    emit(`skills/${skill.name}-${version}.zip`, (p) => writeZip(p, entries));
  }

  mkdirSync(join(outDir, "chat"), { recursive: true });
  for (const skill of skills) {
    emit(`chat/${skill.name}-${version}.md`, (p) => writeFileSync(p, chatEdition(skill, { version, sourceCommit })));
  }

  const pluginEntries = skills.flatMap((skill) =>
    shippable(skill).map((f) => fileEntry(join(skill.dir, f), `skills/${skill.name}/${f}`)));
  for (const f of PLUGIN_ROOT_FILES) if (existsSync(join(root, f))) pluginEntries.push(fileEntry(join(root, f), f));
  const manifestDir = join(root, ".claude-plugin");
  if (existsSync(manifestDir)) {
    for (const f of readdirSync(manifestDir).filter((f) => !JUNK_SEGMENT(f)).sort()) {
      if (statSync(join(manifestDir, f)).isFile()) pluginEntries.push(fileEntry(join(manifestDir, f), `.claude-plugin/${f}`));
    }
  }
  pluginEntries.push({ name: "EDITION.txt", data: Buffer.from(editionStamp(PLUGIN_ID, version, sourceCommit)) });
  emit(`${PLUGIN_ID}-${version}-plugin.zip`, (p) => writeZip(p, pluginEntries));

  const sums = artifacts.sort().map((rel) =>
    `${createHash("sha256").update(readFileSync(join(outDir, rel))).digest("hex")}  ${rel}\n`).join("");
  writeFileSync(join(outDir, "SHA256SUMS"), sums);
  return { version, sourceCommit, artifacts };
}

const INPUTS = ["skills", "LICENSE", "THIRD_PARTY_NOTICES.md", "README.md", "package.json", "plugin.json", ".claude-plugin"];

/** SOURCE_COMMIT, else git HEAD (suffixed -dirty when shipped inputs have uncommitted changes). */
export function sourceIdentity(root) {
  if (process.env.SOURCE_COMMIT) return process.env.SOURCE_COMMIT;
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const head = git("rev-parse", "HEAD");
  const dirty = git("status", "--porcelain", "--", ...INPUTS.filter((f) => existsSync(join(root, f))));
  return dirty ? `${head}-dirty` : head;
}

if (process.argv[1] && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1])) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const outDir = join(root, "dist");
  const { version, sourceCommit, artifacts } = build({ root, outDir, sourceCommit: sourceIdentity(root) });
  console.log(`Built ${artifacts.length} artifacts for evanscastonguay-skills ${version} (${sourceCommit}) in ${relative(process.cwd(), outDir) || "."}/`);
}
