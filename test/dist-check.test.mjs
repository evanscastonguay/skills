import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { build } from "../scripts/build.mjs";
import { inspectDist } from "../scripts/lib/dist-check.mjs";
import { createZip, readZip } from "../scripts/lib/zip.mjs";

const REPO = new URL("..", import.meta.url).pathname;
const PKG = JSON.parse(readFileSync(join(REPO, "package.json"), "utf8"));
const V = PKG.version;
const PLUGIN_ZIP = `evanscastonguay-skills-${V}-plugin.zip`;

let pristine;
/** A fresh copy of a real build of this repo, safe to tamper with. */
function dist() {
  if (!pristine) {
    pristine = mkdtempSync(join(tmpdir(), "dist-pristine-"));
    build({ root: REPO, outDir: pristine, sourceCommit: "0123456789abcdef0123456789abcdef01234567" });
  }
  const copy = mkdtempSync(join(tmpdir(), "dist-"));
  cpSync(pristine, copy, { recursive: true });
  return copy;
}

/** Replace a same-length byte string everywhere in a file (to plant names the zip writer refuses). */
function patch(path, from, to) {
  assert.equal(from.length, to.length);
  const buf = readFileSync(path);
  writeFileSync(path, Buffer.from(buf.toString("latin1").replaceAll(from, to), "latin1"));
}

/** Rewrite a zip in place through a Map of entry name -> Buffer. */
function rewriteZip(path, edit) {
  const content = readZip(path);
  edit(content);
  writeFileSync(path, createZip([...content].map(([name, data]) => ({ name, data }))));
}

/** Rewrite SHA256SUMS so a tampered file still matches it, isolating the check under test. */
function resum(outDir) {
  const lines = readFileSync(join(outDir, "SHA256SUMS"), "utf8").trim().split("\n").map((l) => {
    const file = l.split("  ")[1];
    return `${createHash("sha256").update(readFileSync(join(outDir, file))).digest("hex")}  ${file}`;
  });
  writeFileSync(join(outDir, "SHA256SUMS"), lines.join("\n") + "\n");
}

test("a fresh build passes inspection", () => {
  assert.deepEqual(inspectDist(dist(), PKG), []);
});

test("an artifact that no longer matches SHA256SUMS is reported", () => {
  const out = dist();
  const chat = join(out, "chat", `tdd-${V}.md`);
  writeFileSync(chat, readFileSync(chat, "utf8") + "tampered\n");
  assert.deepEqual(inspectDist(out, PKG), [`SHA256SUMS: chat/tdd-${V}.md does not match`]);
});

test("missing, unlisted and unexpected artifacts are reported", () => {
  const out = dist();
  rmSync(join(out, "skills", `fog-${V}.zip`));
  writeFileSync(join(out, "chat", "extra.md"), "x");
  const problems = inspectDist(out, PKG);
  assert.ok(problems.includes(`missing artifact: skills/fog-${V}.zip`), problems.join("\n"));
  assert.ok(problems.includes("unexpected file: chat/extra.md"), problems.join("\n"));
  assert.ok(problems.includes(`SHA256SUMS: skills/fog-${V}.zip is listed but missing`), problems.join("\n"));
});

test("artifact names must carry the package.json version", () => {
  const out = dist();
  const problems = inspectDist(out, { ...PKG, version: "9.9.9" });
  assert.ok(problems.includes(`missing artifact: ${"evanscastonguay-skills-9.9.9-plugin.zip"}`), problems.join("\n"));
  assert.ok(problems.includes(`unexpected file: ${PLUGIN_ZIP}`), problems.join("\n"));
});

/** Replace a skill ZIP with one holding SKILL.md plus `planted` (written under a same-length placeholder, then patched in). */
function plantInSkillZip(out, skill, planted) {
  const zip = join(out, "skills", `${skill}-${V}.zip`);
  const placeholder = `${skill}/${"X".repeat(planted.length - skill.length - 1)}`;
  writeFileSync(zip, createZip([
    { name: `${skill}/SKILL.md`, data: Buffer.from("x") },
    { name: `${skill}/EDITION.txt`, data: Buffer.from(`${skill} — evanscastonguay-skills version ${V}\n`) },
    { name: planted.startsWith(`${skill}/`) ? planted : placeholder, data: Buffer.from("x") },
  ]));
  if (!planted.startsWith(`${skill}/`)) patch(zip, placeholder, planted);
  resum(out);
  return inspectDist(out, PKG).filter((p) => p.startsWith(`skills/${skill}-${V}.zip`));
}

test("a zip entry with an absolute path is rejected", () => {
  const problems = plantInSkillZip(dist(), "handoff", "/tmp/handoff.md");
  assert.ok(problems.includes(`skills/handoff-${V}.zip: unsafe entry "/tmp/handoff.md"`), problems.join("\n"));
});

test("a zip entry with a parent (..) segment is rejected", () => {
  const out = dist();
  const zip = join(out, "skills", `handoff-${V}.zip`);
  writeFileSync(zip, createZip([
    { name: "handoff/SKILL.md", data: Buffer.from("x") },
    { name: `handoff/EDITION.txt`, data: Buffer.from(`handoff — evanscastonguay-skills version ${V}\n`) },
    { name: "handoff/XX/evil.md", data: Buffer.from("x") },
  ]));
  patch(zip, "handoff/XX/evil.md", "handoff/../evil.md");
  resum(out);
  const problems = inspectDist(out, PKG);
  assert.ok(problems.includes(`skills/handoff-${V}.zip: unsafe entry "handoff/../evil.md"`), problems.join("\n"));
});

test("junk files in an upload bundle or the plugin zip are rejected", () => {
  const out = dist();
  for (const junk of [".DS_Store", "__MACOSX/x", ".git/config", "Thumbs.db"]) {
    const problems = plantInSkillZip(out, "handoff", `handoff/${junk}`);
    assert.ok(problems.includes(`skills/handoff-${V}.zip: junk entry "handoff/${junk}"`), `${junk}: ${problems.join("\n")}`);
  }
  const plugin = dist();
  rewriteZip(join(plugin, PLUGIN_ZIP), (content) => content.set(".DS_Store", Buffer.from("x")));
  resum(plugin);
  assert.deepEqual(inspectDist(plugin, PKG), [`${PLUGIN_ZIP}: junk entry ".DS_Store"`]);
});

test("an upload bundle must hold only <name>/ with <name>/SKILL.md", () => {
  const out = dist();
  writeFileSync(join(out, "skills", `tdd-${V}.zip`), createZip([
    { name: "SKILL.md", data: Buffer.from("x") },
    { name: "other/README.md", data: Buffer.from("x") },
  ]));
  resum(out);
  const problems = inspectDist(out, PKG);
  assert.ok(problems.includes(`skills/tdd-${V}.zip: missing tdd/SKILL.md`), problems.join("\n"));
  assert.ok(problems.includes(`skills/tdd-${V}.zip: entry "SKILL.md" is outside tdd/`), problems.join("\n"));
});

test("every manifest in the plugin zip carries the package.json version", () => {
  const root = mkdtempSync(join(tmpdir(), "root-"));
  for (const f of ["skills", "LICENSE", "THIRD_PARTY_NOTICES.md", "README.md", "package.json", "plugin.json", ".claude-plugin"]) {
    cpSync(join(REPO, f), join(root, f), { recursive: true });
  }
  const manifest = JSON.parse(readFileSync(join(root, ".claude-plugin/plugin.json"), "utf8"));
  writeFileSync(join(root, ".claude-plugin/plugin.json"), JSON.stringify({ ...manifest, version: "0.0.0-stale" }));
  const out = mkdtempSync(join(tmpdir(), "dist-"));
  build({ root, outDir: out, sourceCommit: "feedface" });
  assert.deepEqual(inspectDist(out, PKG), [`${PLUGIN_ZIP}: .claude-plugin/plugin.json version is 0.0.0-stale, not ${V}`]);
});

test("npm run check:dist exits 0 on a good dist/ and 1 with one line per problem otherwise", () => {
  const root = mkdtempSync(join(tmpdir(), "root-"));
  writeFileSync(join(root, "package.json"), JSON.stringify(PKG));
  const out = dist();
  cpSync(out, join(root, "dist"), { recursive: true });
  const run = () => spawnSync(process.execPath, [join(REPO, "scripts/check-dist.mjs")], { cwd: root, encoding: "utf8" });
  const ok = run();
  assert.equal(ok.status, 0, ok.stderr);
  writeFileSync(join(root, "dist", "chat", `tdd-${V}.md`), "tampered");
  const bad = run();
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, new RegExp(`SHA256SUMS: chat/tdd-${V}.md does not match`));
});

test("every EDITION.txt and chat edition header carries the package.json version", () => {
  const out = dist();
  rewriteZip(join(out, "skills", `fog-${V}.zip`), (c) => c.set("fog/EDITION.txt", Buffer.from(c.get("fog/EDITION.txt").toString().replace(`version ${V}`, "version 0.0.0-stale"))));
  rewriteZip(join(out, "skills", `tdd-${V}.zip`), (c) => c.delete("tdd/EDITION.txt"));
  rewriteZip(join(out, PLUGIN_ZIP), (c) => c.set("EDITION.txt", Buffer.from(c.get("EDITION.txt").toString().replace(`version ${V}`, "version 0.0.0-stale"))));
  const chat = join(out, "chat", `handoff-${V}.md`);
  writeFileSync(chat, readFileSync(chat, "utf8").replace(`, version ${V}`, ", version 0.0.0-stale"));
  resum(out);
  assert.deepEqual(inspectDist(out, PKG).sort(), [
    `${PLUGIN_ZIP}: EDITION.txt does not state version ${V}`,
    `chat/handoff-${V}.md: header does not state version ${V}`,
    `skills/fog-${V}.zip: fog/EDITION.txt does not state version ${V}`,
    `skills/tdd-${V}.zip: missing tdd/EDITION.txt`,
  ].sort());
});

test("the plugin zip must hold .claude-plugin/marketplace.json, with the package.json version if it carries one", () => {
  const out = dist();
  rewriteZip(join(out, PLUGIN_ZIP), (c) => c.delete(".claude-plugin/marketplace.json"));
  resum(out);
  assert.deepEqual(inspectDist(out, PKG), [`${PLUGIN_ZIP}: missing .claude-plugin/marketplace.json`]);

  const stale = dist();
  rewriteZip(join(stale, PLUGIN_ZIP), (c) => {
    const m = JSON.parse(c.get(".claude-plugin/marketplace.json").toString());
    m.plugins[0].version = "0.0.0-stale";
    c.set(".claude-plugin/marketplace.json", Buffer.from(JSON.stringify(m)));
  });
  resum(stale);
  assert.deepEqual(inspectDist(stale, PKG), [`${PLUGIN_ZIP}: .claude-plugin/marketplace.json version is 0.0.0-stale, not ${V}`]);
});
