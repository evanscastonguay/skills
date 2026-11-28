import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "../scripts/build.mjs";
import { inspectDist } from "../scripts/lib/dist-check.mjs";
import { createZip } from "../scripts/lib/zip.mjs";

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

/** Rewrite SHA256SUMS so a tampered file still matches it, isolating the check under test. */
async function resum(outDir) {
  const { createHash } = await import("node:crypto");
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
  writeFileSync(join(out, "chat", `tdd-${V}.md`), "tampered");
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

test("unsafe zip entries are reported: parent segments, absolute paths, junk", async () => {
  const out = dist();
  const zip = join(out, "skills", `handoff-${V}.zip`);
  writeFileSync(zip, createZip([
    { name: "handoff/SKILL.md", data: Buffer.from("x") },
    { name: "handoff/XX/evil.md", data: Buffer.from("x") },
    { name: "XXXX/abs.md", data: Buffer.from("x") },
    { name: "handoff/.DS_Store", data: Buffer.from("x") },
  ]));
  patch(zip, "handoff/XX/evil.md", "handoff/../evil.md");
  patch(zip, "XXXX/abs.md", "/tmp/abs.md");
  await resum(out);
  const problems = inspectDist(out, PKG).filter((p) => p.startsWith(`skills/handoff-${V}.zip`));
  assert.ok(problems.includes(`skills/handoff-${V}.zip: unsafe entry "handoff/../evil.md"`), problems.join("\n"));
  assert.ok(problems.includes(`skills/handoff-${V}.zip: unsafe entry "/tmp/abs.md"`), problems.join("\n"));
  assert.ok(problems.includes(`skills/handoff-${V}.zip: junk entry "handoff/.DS_Store"`), problems.join("\n"));
});

test("an upload bundle must hold only <name>/ with <name>/SKILL.md", async () => {
  const out = dist();
  writeFileSync(join(out, "skills", `tdd-${V}.zip`), createZip([
    { name: "SKILL.md", data: Buffer.from("x") },
    { name: "other/README.md", data: Buffer.from("x") },
  ]));
  await resum(out);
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

test("npm run check:dist exits 0 on a good dist/ and 1 with one line per problem otherwise", async () => {
  const { spawnSync } = await import("node:child_process");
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
