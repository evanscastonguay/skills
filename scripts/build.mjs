#!/usr/bin/env node
// Build the delivery editions in dist/ from skills/ (the only maintained skill text).
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { loadCollection } from "./lib/skills.mjs";
import { writeZip } from "./lib/zip.mjs";
import { isExternalOrAnchor, isJunk, isJunkPath, markdownLinks, proseOnly, rewriteLinks } from "./lib/markdown.mjs";
import { collectionIdentity, readPackage } from "./lib/manifests.mjs";

const NOTICES = ["LICENSE", "THIRD_PARTY_NOTICES.md"];
const PLUGIN_ROOT_FILES = ["README.md", "LICENSE", "THIRD_PARTY_NOTICES.md", "plugin.json"];

/** Shippable files of a skill, relative to its directory, without VCS/OS/dependency junk. */
function shippable(skill) {
  return skill.files.filter((f) => !isJunkPath(f));
}

function fileEntry(absPath, name) {
  const executable = (statSync(absPath).mode & 0o111) !== 0;
  return { name, data: readFileSync(absPath), mode: executable ? 0o755 : 0o644 };
}

function editionStamp(title, { id, version, repoUrl }, sourceCommit) {
  return [
    `${title} — ${id} version ${version}`,
    `Source commit: ${sourceCommit} (${repoUrl})`,
    "This is a snapshot. It does not update itself: replace or remove it manually.",
    "",
  ].join("\n");
}

// Skill-specific wording for what to do when the helpers are not available in the chat.
const HELPER_FALLBACK = {
  fog: 'follow the skill\'s "Without Python or file access" fallback: give the complete orientation in chat, labelled **Unsaved**, and say that no page or link was created',
};
const anchorFor = (file) => `reference-${file.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
const headingSlug = (h) => h.trim().toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").replace(/ /g, "-");

/** Rewrite links to inlined references as in-page anchors; anything else relative is an error. */
function resolveLinks(skillName, text, references) {
  return rewriteLinks(text, (target) => {
    if (isExternalOrAnchor(target)) return target;
    if (references.includes(target)) return `#${anchorFor(target)}`;
    throw new Error(`${skillName}: unresolved relative link "${target}" in chat edition`);
  });
}

function assertAnchorsExist(skillName, md) {
  const prose = proseOnly(md);
  const anchors = new Set([
    ...[...prose.matchAll(/^#{1,6} (.+)$/gm)].map((m) => headingSlug(m[1])),
    ...[...md.matchAll(/<a id="([^"]+)"><\/a>/g)].map((m) => m[1]),
  ]);
  for (const target of markdownLinks(md)) {
    if (target.startsWith("#") && !anchors.has(target.slice(1))) {
      throw new Error(`${skillName}: in-page link "${target}" has no matching heading in chat edition`);
    }
  }
}

/** A pasteable, self-contained edition of one skill: stamp, capability frame, body, inlined references. */
export function chatEdition(skill, identity, sourceCommit, notices) {
  const { id, version, repoUrl, homepage } = identity;
  const files = shippable(skill).filter((f) => f !== "SKILL.md");
  const references = files.filter((f) => f.endsWith(".md"));
  const helpers = files.filter((f) => !f.endsWith(".md"));
  const frame = [
    `- **Native first.** If this client can load the \`${skill.name}\` skill natively (an installed plugin or an uploaded skill), that version is primary; use this pasted text only when it is not available.`,
    "- **Act only through tools you actually have.** If you have none, say so once and work in the conversation. Never describe a file read, command, test run, commit, upload, page or link as happening unless a tool actually did it and returned a result.",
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
    `- Collection: ${id}, version ${version}`,
    `- Source commit: ${sourceCommit} (${repoUrl})`,
    `- Home: ${homepage}`,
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
  parts.push("", "---", "", licenseFooter(skill.name, identity, notices));
  const md = parts.join("\n") + "\n";
  assertAnchorsExist(skill.name, md);
  return md;
}

/** LICENSE copyright lines plus, from THIRD_PARTY_NOTICES.md, per-skill upstream rows and the upstream license text. */
export function readNotices(root) {
  const copyright = readFileSync(join(root, "LICENSE"), "utf8").split("\n").filter((l) => /^Copyright /.test(l));
  const thirdParty = readFileSync(join(root, "THIRD_PARTY_NOTICES.md"), "utf8");
  const rows = thirdParty.split("\n").filter((l) => /^\| `skills\//.test(l)).map((l) => {
    const [file, upstream, revision, relationship] = l.split(" | ").map((c) => c.replace(/^\| | \|$/g, "").trim());
    return { skill: /`skills\/([^/`]+)\//.exec(file)[1], file, upstream, revision, relationship };
  });
  const license = /^## (\S+) license$[\s\S]*?^```\n([\s\S]*?)^```$/m.exec(thirdParty);
  if (rows.length && !license) throw new Error("THIRD_PARTY_NOTICES.md: upstream rows but no '## <owner/repo> license' code block");
  return { copyright, rows, upstream: license && { repo: license[1], text: license[2].trimEnd() } };
}

function licenseFooter(skillName, { id, version, repoUrl }, { copyright, rows, upstream }) {
  const lines = [
    "## License",
    "",
    `This skill is part of ${id}, released under the MIT License. ${copyright.join(" ")}. Full text: ${repoUrl}/blob/v${version}/LICENSE`,
  ];
  const mine = rows.filter((r) => r.skill === skillName);
  if (mine.length) {
    lines.push(
      "",
      `Parts of this skill come from [${upstream.repo}](https://github.com/${upstream.repo}), used under its MIT License:`,
      "",
      ...mine.map((r) => `- ${r.file}: upstream ${r.upstream}, matching revision ${r.revision}. ${r.relationship}.`),
      "",
      `${upstream.repo} license notice:`,
      "",
      "```",
      upstream.text,
      "```",
    );
  }
  return lines.join("\n");
}

/** Point relative links of a root Markdown file that the archive does not contain at the tagged GitHub copy. */
function linkOutsideArchive(markdown, shipped, { version, repoUrl }) {
  return rewriteLinks(markdown, (target) => {
    if (isExternalOrAnchor(target)) return target;
    const path = target.replace(/[?#].*$/, "").replace(/^\.\//, "");
    const dir = path.endsWith("/") ? path : `${path}/`;
    if (shipped.includes(path) || shipped.some((n) => n.startsWith(dir))) return target;
    return `${repoUrl}/blob/v${version}/${target.replace(/^\.\//, "")}`;
  });
}

/** Build every edition into outDir. Returns { version, sourceCommit }. */
export function build({ root, outDir, sourceCommit }) {
  const identity = collectionIdentity(readPackage(root));
  const { id, version } = identity;
  const skills = loadCollection(root);
  const notices = readNotices(root);

  // Remove only what this build owns (including stale versions), then rebuild it.
  rmSync(join(outDir, "skills"), { recursive: true, force: true });
  rmSync(join(outDir, "chat"), { recursive: true, force: true });
  rmSync(join(outDir, "SHA256SUMS"), { force: true });
  if (existsSync(outDir)) {
    for (const f of readdirSync(outDir)) if (f.startsWith(`${id}-`) && f.endsWith("-plugin.zip")) rmSync(join(outDir, f));
  }
  const artifacts = [];
  const emit = (rel, write) => { write(join(outDir, rel)); artifacts.push(rel); };

  mkdirSync(join(outDir, "skills"), { recursive: true });
  for (const skill of skills) {
    const entries = shippable(skill).map((f) => fileEntry(join(skill.dir, f), `${skill.name}/${f}`));
    for (const n of NOTICES) entries.push(fileEntry(join(root, n), `${skill.name}/${n}`));
    entries.push({ name: `${skill.name}/EDITION.txt`, data: Buffer.from(editionStamp(skill.name, identity, sourceCommit)) });
    emit(`skills/${skill.name}-${version}.zip`, (p) => writeZip(p, entries));
  }

  mkdirSync(join(outDir, "chat"), { recursive: true });
  for (const skill of skills) {
    emit(`chat/${skill.name}-${version}.md`, (p) => writeFileSync(p, chatEdition(skill, identity, sourceCommit, notices)));
  }

  const pluginEntries = skills.flatMap((skill) =>
    shippable(skill).map((f) => fileEntry(join(skill.dir, f), `skills/${skill.name}/${f}`)));
  const manifestDir = join(root, ".claude-plugin");
  if (existsSync(manifestDir)) {
    for (const f of readdirSync(manifestDir).filter((f) => !isJunk(f)).sort()) {
      if (statSync(join(manifestDir, f)).isFile()) pluginEntries.push(fileEntry(join(manifestDir, f), `.claude-plugin/${f}`));
    }
  }
  for (const f of PLUGIN_ROOT_FILES) if (existsSync(join(root, f))) pluginEntries.push(fileEntry(join(root, f), f));
  pluginEntries.push({ name: "EDITION.txt", data: Buffer.from(editionStamp(id, identity, sourceCommit)) });
  const shipped = pluginEntries.map((e) => e.name);
  for (const e of pluginEntries) {
    if (!e.name.includes("/") && e.name.endsWith(".md")) e.data = Buffer.from(linkOutsideArchive(e.data.toString(), shipped, identity));
  }
  emit(`${id}-${version}-plugin.zip`, (p) => writeZip(p, pluginEntries));

  const sums = artifacts.sort().map((rel) =>
    `${createHash("sha256").update(readFileSync(join(outDir, rel))).digest("hex")}  ${rel}\n`).join("");
  writeFileSync(join(outDir, "SHA256SUMS"), sums);
  return { id, version, sourceCommit, artifacts };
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
  const { id, version, sourceCommit, artifacts } = build({ root, outDir, sourceCommit: sourceIdentity(root) });
  console.log(`Built ${artifacts.length} artifacts for ${id} ${version} (${sourceCommit}) in ${relative(process.cwd(), outDir) || "."}/`);
}
