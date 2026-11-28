import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { build } from "../scripts/build.mjs";
import { listZip, readZip } from "../scripts/lib/zip.mjs";
import { EXPECTED_SKILLS, loadCollection } from "../scripts/lib/skills.mjs";
import { isExternalOrAnchor, markdownLinks } from "../scripts/lib/markdown.mjs";

const REPO = new URL("..", import.meta.url).pathname;
const VERSION = JSON.parse(readFileSync(join(REPO, "package.json"), "utf8")).version;
const COMMIT = "0123456789abcdef0123456789abcdef01234567";

/** A copy of the repo's inputs plus junk that must never ship and fixture manifests. */
function fixtureRoot() {
  const root = mkdtempSync(join(tmpdir(), "build-root-"));
  for (const f of ["skills", "LICENSE", "THIRD_PARTY_NOTICES.md", "README.md", "package.json"]) {
    cpSync(join(REPO, f), join(root, f), { recursive: true });
  }
  writeFileSync(join(root, "skills/fog/.DS_Store"), "junk");
  mkdirSync(join(root, "skills/tdd/node_modules/x"), { recursive: true });
  writeFileSync(join(root, "skills/tdd/node_modules/x/index.js"), "junk");
  mkdirSync(join(root, "skills/s3-define/.git"), { recursive: true });
  writeFileSync(join(root, "skills/s3-define/.git/HEAD"), "junk");
  mkdirSync(join(root, ".claude-plugin"));
  writeFileSync(join(root, ".claude-plugin/plugin.json"), JSON.stringify({ name: "evanscastonguay-skills", version: VERSION }));
  writeFileSync(join(root, ".claude-plugin/marketplace.json"), JSON.stringify({ name: "evanscastonguay" }));
  writeFileSync(join(root, "plugin.json"), JSON.stringify({ name: "evanscastonguay-skills", version: VERSION }));
  mkdirSync(join(root, "docs"));
  writeFileSync(join(root, "docs/notes.md"), "not shipped");
  return root;
}

let cached;
function built() {
  if (!cached) {
    const root = fixtureRoot();
    const outDir = mkdtempSync(join(tmpdir(), "build-out-"));
    build({ root, outDir, sourceCommit: COMMIT });
    cached = { root, outDir };
  }
  return cached;
}

test("each skill has an upload zip: <name>/ with SKILL.md, every resource, notices and an edition stamp", () => {
  const { root, outDir } = built();
  const skills = loadCollection(REPO);
  assert.deepEqual(readdirSync(join(outDir, "skills")).sort(), EXPECTED_SKILLS.map((n) => `${n}-${VERSION}.zip`).sort());
  for (const s of skills) {
    const zip = join(outDir, "skills", `${s.name}-${VERSION}.zip`);
    const names = listZip(zip).map((e) => e.name);
    const expected = [...s.files, "LICENSE", "THIRD_PARTY_NOTICES.md", "EDITION.txt"].map((f) => `${s.name}/${f}`).sort();
    assert.deepEqual(names, expected, s.name);
    const content = readZip(zip);
    assert.ok(content.get(`${s.name}/SKILL.md`).equals(readFileSync(join(root, "skills", s.name, "SKILL.md"))), "SKILL.md unchanged");
    const stamp = content.get(`${s.name}/EDITION.txt`).toString();
    assert.match(stamp, new RegExp(`${s.name}`));
    assert.match(stamp, new RegExp(`version ${VERSION.replaceAll(".", "\\.")}`));
    assert.match(stamp, new RegExp(COMMIT));
  }
});

test("plugin zip holds the complete plugin tree at its root and nothing else", () => {
  const { outDir } = built();
  const zip = join(outDir, `evanscastonguay-skills-${VERSION}-plugin.zip`);
  const names = listZip(zip).map((e) => e.name);
  const skillFiles = loadCollection(REPO).flatMap((s) => s.files.map((f) => `skills/${s.name}/${f}`));
  const expected = [
    ".claude-plugin/marketplace.json", ".claude-plugin/plugin.json", "plugin.json",
    "README.md", "LICENSE", "THIRD_PARTY_NOTICES.md", "EDITION.txt", ...skillFiles,
  ].sort();
  assert.deepEqual(names, expected);
});

test("plugin zip includes manifests only when they exist at build time", () => {
  const root = fixtureRoot();
  rmSync(join(root, ".claude-plugin"), { recursive: true });
  rmSync(join(root, "plugin.json"));
  const outDir = mkdtempSync(join(tmpdir(), "build-out-"));
  build({ root, outDir, sourceCommit: COMMIT });
  const names = listZip(join(outDir, `evanscastonguay-skills-${VERSION}-plugin.zip`)).map((e) => e.name);
  assert.ok(!names.some((n) => n.includes("plugin.json")));
  assert.ok(names.includes("skills/tdd/SKILL.md"));
});

const chat = (name) => readFileSync(join(built().outDir, "chat", `${name}-${VERSION}.md`), "utf8");
const slug = (h) => h.trim().toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").replace(/ /g, "-");

/** Every markdown link target that is not an absolute URL must be an in-page anchor that exists. */
function unresolvedLinks(md) {
  const prose = md.replace(/```[\s\S]*?```/g, "");
  const anchors = new Set([
    ...[...prose.matchAll(/^#{1,6} (.+)$/gm)].map((m) => slug(m[1])),
    ...[...md.matchAll(/<a id="([^"]+)"><\/a>/g)].map((m) => m[1]),
  ]);
  return [...prose.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]).filter((t) =>
    !/^(https?:|mailto:)/.test(t) && !(t.startsWith("#") && anchors.has(t.slice(1))));
}

test("every chat edition is a stamped, framed, self-contained snapshot of exactly one skill", () => {
  const { outDir } = built();
  const skills = loadCollection(REPO);
  assert.deepEqual(readdirSync(join(outDir, "chat")).sort(), EXPECTED_SKILLS.map((n) => `${n}-${VERSION}.md`).sort());
  for (const s of skills) {
    const md = chat(s.name);
    assert.ok(md.includes(s.name) && md.includes(VERSION) && md.includes(COMMIT), `${s.name}: identity`);
    assert.match(md, /snapshot/i);
    assert.match(md, /replace/i);
    assert.match(md, /only through tools you actually have/);
    assert.match(md, /\*\*Unsaved\*\*/);
    assert.match(md, /native/i);
    assert.ok(md.includes(s.frontmatter.description), `${s.name}: description`);
    assert.deepEqual(unresolvedLinks(md), [], `${s.name}: links`);
    for (const other of skills) if (other.name !== s.name) {
      assert.ok(!md.includes(other.frontmatter.description), `${s.name} leaks ${other.name}`);
    }
    assert.ok(!md.startsWith("---"), "no YAML frontmatter at the top of a pasted edition");
  }
});

test("conversation-only skills carry their body verbatim", () => {
  const s3 = loadCollection(REPO).find((s) => s.name === "s3-define");
  assert.ok(chat("s3-define").includes(s3.body.trim()));
});

test("tdd chat edition inlines all five references with links rewritten to in-page anchors", () => {
  const md = chat("tdd");
  const tdd = loadCollection(REPO).find((s) => s.name === "tdd");
  const refs = tdd.files.filter((f) => f !== "SKILL.md");
  assert.equal(refs.length, 5);
  for (const ref of refs) {
    const text = readFileSync(join(REPO, "skills/tdd", ref), "utf8").trim();
    assert.ok(md.includes(text), `${ref} inlined`);
    assert.ok(!md.includes(`](${ref})`), `${ref} link rewritten`);
  }
  assert.match(md, /\[tests\.md\]\(#[a-z0-9-]+\)/);
});

test("fog chat edition explains its helpers instead of inlining them", () => {
  const md = chat("fog");
  const py = readFileSync(join(REPO, "skills/fog/fog.py"), "utf8");
  const html = readFileSync(join(REPO, "skills/fog/template.html"), "utf8");
  assert.ok(!md.includes(py.trim().split("\n").slice(-3).join("\n")), "no fog.py source");
  assert.ok(!md.includes(html.slice(0, 200)), "no template");
  assert.ok(md.length < 20_000);
  assert.match(md, /fog\.py/);
  assert.match(md, /template\.html/);
  assert.match(md, new RegExp(`fog-${VERSION.replaceAll(".", "\\.")}\\.zip`));
  assert.match(md, /Without Python or file access/);
  assert.match(md, /no page or link/i);
});

test("build refuses a relative link it cannot resolve", () => {
  const root = fixtureRoot();
  writeFileSync(join(root, "skills/handoff/SKILL.md"),
    readFileSync(join(root, "skills/handoff/SKILL.md"), "utf8") + "\nSee [missing](missing.md).\n");
  assert.throws(() => build({ root, outDir: mkdtempSync(join(tmpdir(), "o-")), sourceCommit: COMMIT }), /handoff.*missing\.md/);
});

test("SHA256SUMS covers every artifact and two builds of the same tree are identical", () => {
  const { root, outDir } = built();
  const again = mkdtempSync(join(tmpdir(), "build-out-"));
  build({ root, outDir: again, sourceCommit: COMMIT });
  const sums = readFileSync(join(outDir, "SHA256SUMS"), "utf8");
  assert.equal(readFileSync(join(again, "SHA256SUMS"), "utf8"), sums);
  const lines = sums.trim().split("\n");
  const listed = lines.map((l) => l.split("  ")[1]);
  assert.deepEqual(listed, [...listed].sort());
  assert.equal(listed.length, 11 + 11 + 1);
  for (const line of lines) {
    const [hash, file] = line.split("  ");
    const actual = createHash("sha256").update(readFileSync(join(outDir, file))).digest("hex");
    assert.equal(hash, actual, file);
  }
});

test("a rebuild removes stale artifacts from earlier versions", () => {
  const root = fixtureRoot();
  const outDir = mkdtempSync(join(tmpdir(), "build-out-"));
  mkdirSync(join(outDir, "chat"));
  writeFileSync(join(outDir, "chat/tdd-0.0.1.md"), "old");
  writeFileSync(join(outDir, "evanscastonguay-skills-0.0.1-plugin.zip"), "old");
  writeFileSync(join(outDir, "unrelated.txt"), "keep");
  build({ root, outDir, sourceCommit: COMMIT });
  assert.ok(!existsSync(join(outDir, "chat/tdd-0.0.1.md")));
  assert.ok(!existsSync(join(outDir, "evanscastonguay-skills-0.0.1-plugin.zip")));
  assert.ok(existsSync(join(outDir, "unrelated.txt")));
  assert.ok(!readFileSync(join(outDir, "SHA256SUMS"), "utf8").includes("unrelated"));
});

test("npm run build writes dist/ stamped with SOURCE_COMMIT when given", () => {
  const root = fixtureRoot();
  cpSync(join(REPO, "scripts"), join(root, "scripts"), { recursive: true });
  execFileSync(process.execPath, [join(root, "scripts/build.mjs")], { cwd: root, env: { ...process.env, SOURCE_COMMIT: "feedface" } });
  assert.match(readFileSync(join(root, "dist/chat", `s3-define-${VERSION}.md`), "utf8"), /Source commit: feedface/);
  assert.ok(existsSync(join(root, "dist/SHA256SUMS")));
});

test("without SOURCE_COMMIT the build stamps git HEAD", () => {
  const root = fixtureRoot();
  cpSync(join(REPO, "scripts"), join(root, "scripts"), { recursive: true });
  writeFileSync(join(root, ".gitignore"), "dist/\n");
  const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8" }).trim();
  git("init", "-q");
  git("add", "-A");
  git("-c", "user.name=t", "-c", "user.email=t@example.invalid", "commit", "-qm", "x");
  const env = { ...process.env };
  delete env.SOURCE_COMMIT;
  execFileSync(process.execPath, [join(root, "scripts/build.mjs")], { cwd: root, env });
  assert.match(readFileSync(join(root, "dist/chat", `tdd-${VERSION}.md`), "utf8"), new RegExp(`Source commit: ${git("rev-parse", "HEAD")} `));
});

test("plugin id, repository URL and edition identity come from package.json", () => {
  const root = fixtureRoot();
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  pkg.name = "acme-kit";
  pkg.homepage = "https://example.org/acme-kit";
  pkg.repository = { type: "git", url: "git+https://github.com/acme/kit.git" };
  writeFileSync(join(root, "package.json"), JSON.stringify(pkg));
  const outDir = mkdtempSync(join(tmpdir(), "build-out-"));
  writeFileSync(join(outDir, "acme-kit-0.0.1-plugin.zip"), "old");
  build({ root, outDir, sourceCommit: COMMIT });
  assert.ok(!existsSync(join(outDir, "acme-kit-0.0.1-plugin.zip")), "stale plugin zip of this id removed");
  const zip = join(outDir, `acme-kit-${VERSION}-plugin.zip`);
  const stamp = readZip(zip).get("EDITION.txt").toString();
  assert.match(stamp, /^acme-kit — acme-kit version /);
  assert.match(stamp, /\(https:\/\/github\.com\/acme\/kit\)/);
  const skillStamp = readZip(join(outDir, "skills", `tdd-${VERSION}.zip`)).get("tdd/EDITION.txt").toString();
  assert.match(skillStamp, /acme-kit version/);
  const md = readFileSync(join(outDir, "chat", `s3-define-${VERSION}.md`), "utf8");
  assert.match(md, /Collection: acme-kit, version/);
  assert.match(md, /Source commit: \S+ \(https:\/\/github\.com\/acme\/kit\)/);
  assert.match(md, /Home: https:\/\/example\.org\/acme-kit/);
  assert.doesNotMatch(md + stamp + skillStamp, /evanscastonguay-skills|github\.com\/evanscastonguay/);
});

test("relative links inside fenced code or inline code are left alone, not rejected", () => {
  const root = fixtureRoot();
  const example = "```md\nSee [notes](notes/local.md) and ![x](img.png).\n```";
  const tilde = "~~~\n[other](../outside.md)\n~~~";
  writeFileSync(join(root, "skills/handoff/SKILL.md"),
    readFileSync(join(root, "skills/handoff/SKILL.md"), "utf8") + `\n${example}\n\n${tilde}\n\nInline: \`[a](b.md)\`.\n`);
  const outDir = mkdtempSync(join(tmpdir(), "o-"));
  build({ root, outDir, sourceCommit: COMMIT });
  const md = readFileSync(join(outDir, "chat", `handoff-${VERSION}.md`), "utf8");
  assert.ok(md.includes(example) && md.includes(tilde) && md.includes("`[a](b.md)`"), "code kept verbatim");
});

test("validate and build agree on junk: a stray file validate rejects is never shipped", () => {
  const root = fixtureRoot();
  writeFileSync(join(root, "skills/fog/cache.pyc"), "junk");
  writeFileSync(join(root, "skills/fog/notes.md~"), "junk");
  writeFileSync(join(root, "skills/fog/Thumbs.db"), "junk");
  const outDir = mkdtempSync(join(tmpdir(), "o-"));
  build({ root, outDir, sourceCommit: COMMIT });
  const names = listZip(join(outDir, "skills", `fog-${VERSION}.zip`)).map((e) => e.name);
  for (const junk of ["cache.pyc", "notes.md~", "Thumbs.db", ".DS_Store"]) assert.ok(!names.includes(`fog/${junk}`), junk);
});

const UPSTREAM = { // independent source: THIRD_PARTY_NOTICES.md table, read by eye
  tdd: [["tdd/SKILL.md", "b2039ab"], ["tdd/*.md", "985d8fc"]],
  "ubiquitous-language": [["ubiquitous-language/SKILL.md", "eebfb3c"]],
  "s2-grill-me": [["skills/grill-me/SKILL.md", "383b6a0"]],
  handoff: [["skills/productivity/handoff/SKILL.md", "d54c497"]],
};
const MIT_PERMISSION = "Permission is hereby granted, free of charge, to any person obtaining a copy";
const MIT_WARRANTY = 'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND';

test("chat edition frame states the tools rule once", () => {
  for (const name of EXPECTED_SKILLS) {
    const md = chat(name);
    const frame = md.slice(md.indexOf("## How to use this edition"), md.indexOf("## When to use"));
    assert.equal(frame.match(/act only through tools you actually have/gi).length, 1, name);
  }
});

test("every chat edition ends with a license footer; adapted skills carry the upstream attribution and MIT notice", () => {
  for (const name of EXPECTED_SKILLS) {
    const md = chat(name);
    const footer = md.slice(md.lastIndexOf("\n## License"));
    assert.ok(md.lastIndexOf("\n## License") > 0, `${name}: has footer`);
    assert.match(footer, /MIT/, name);
    assert.match(footer, /Copyright \(c\) 2026 Evans Castonguay/, name);
    if (UPSTREAM[name]) {
      for (const [path, rev] of UPSTREAM[name]) {
        assert.ok(footer.includes(`\`${path}\``) && footer.includes(rev), `${name}: ${path} @ ${rev}`);
      }
      assert.match(footer, /Copyright \(c\) 2026 Matt Pocock/, name);
      assert.ok(footer.includes(MIT_PERMISSION) && footer.includes(MIT_WARRANTY), `${name}: full MIT notice`);
    } else {
      assert.doesNotMatch(footer, /Matt Pocock|mattpocock/, `${name}: no upstream notice`);
    }
  }
});

test("plugin zip has no relative link that points outside the archive; repo docs become versioned GitHub URLs", () => {
  const { outDir } = built();
  const content = readZip(join(outDir, `evanscastonguay-skills-${VERSION}-plugin.zip`));
  const names = [...content.keys()];
  const resolves = (target) => names.includes(target) || names.some((n) => n.startsWith(target.endsWith("/") ? target : `${target}/`));
  for (const [name, data] of content) {
    if (!name.endsWith(".md")) continue;
    const dir = name.includes("/") ? name.slice(0, name.lastIndexOf("/") + 1) : "";
    for (const link of markdownLinks(data.toString())) {
      if (isExternalOrAnchor(link)) continue;
      const target = join(dir, decodeURI(link.replace(/[?#].*$/, "")));
      assert.ok(resolves(target), `${name}: ${link}`);
    }
  }
  const readme = content.get("README.md").toString();
  assert.ok(readme.includes(`(https://github.com/evanscastonguay/skills/blob/v${VERSION}/docs/install.md)`));
  assert.ok(readme.includes("](LICENSE)"), "links to shipped files stay relative");
});
