import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { createHash } from "node:crypto";
import { build } from "../scripts/build.mjs";
import { publish } from "../scripts/lib/release.mjs";
import { EXPECTED_SKILLS } from "../scripts/lib/skills.mjs";

const REPO = new URL("..", import.meta.url).pathname;
const PKG = JSON.parse(readFileSync(join(REPO, "package.json"), "utf8"));
const V = PKG.version;
const TAG = `v${V}`;
const HEAD = "1111111111111111111111111111111111111111";
const OTHER = "2222222222222222222222222222222222222222";
const CHANGELOG = `# ${PKG.name}\n\n## 9.9.9\n\n- later\n\n## ${V}\n\n### Minor Changes\n\n- First release.\n\n## 0.0.1\n\n- older\n`;

// Independent source of truth for the asset names: the editions table in docs/editions.md.
const ASSET_NAMES = [
  ...EXPECTED_SKILLS.map((n) => `${n}-${V}.zip`),
  ...EXPECTED_SKILLS.map((n) => `${n}-${V}.md`),
  `evanscastonguay-skills-${V}-plugin.zip`,
  "SHA256SUMS",
].sort();

let pristine;
function fixture({ changelog = CHANGELOG } = {}) {
  if (!pristine) {
    pristine = mkdtempSync(join(tmpdir(), "rel-dist-"));
    build({ root: REPO, outDir: pristine, sourceCommit: HEAD });
  }
  const root = mkdtempSync(join(tmpdir(), "rel-root-"));
  writeFileSync(join(root, "package.json"), JSON.stringify(PKG));
  if (changelog !== null) writeFileSync(join(root, "CHANGELOG.md"), changelog);
  const outDir = join(root, "dist");
  return { root, outDir, build: () => cpSync(pristine, outDir, { recursive: true }) };
}

const sha = (buf) => createHash("sha256").update(buf).digest("hex");

/** A fake origin + GitHub: just enough git and gh to model tags, releases and assets. */
class FakeRemote {
  constructor({ tag = null, release = null, fail = null } = {}) {
    this.tag = tag;          // commit the remote tag points at, or null
    this.release = release;  // { isDraft, isImmutable, body, assets: [{ name, digest, size }] } or null
    this.fail = fail;        // { cmd, stderr } makes every matching command fail
    this.calls = [];
  }
  run = (cmd, args) => {
    const line = [cmd, ...args].join(" ");
    this.calls.push(line);
    const ok = (stdout = "") => ({ status: 0, stdout, stderr: "" });
    const err = (stderr) => ({ status: 1, stdout: "", stderr });
    if (this.fail && cmd === this.fail.cmd) return err(this.fail.stderr);
    if (line === "git rev-parse HEAD") return ok(`${HEAD}\n`);
    if (line === `git ls-remote --tags origin refs/tags/${TAG}`) return ok(this.tag ? `${this.tag}\trefs/tags/${TAG}\n` : "");
    if (line === `git push origin ${HEAD}:refs/tags/${TAG}`) { this.tag = HEAD; return ok(); }
    if (cmd === "gh" && args[0] === "release" && args[2] === TAG) {
      const flag = (f) => args[args.indexOf(f) + 1];
      switch (args[1]) {
        case "view":
          if (!this.release) return err("release not found\n");
          return ok(JSON.stringify({ isDraft: this.release.isDraft, isImmutable: !!this.release.isImmutable, assets: this.release.assets }));
        case "create":
          if (!args.includes("--verify-tag") || !this.tag) return err("tag not found\n");
          if (this.release) return err("a release with the same tag name already exists\n");
          this.release = { isDraft: args.includes("--draft"), body: readFileSync(flag("--notes-file"), "utf8"), assets: [] };
          return ok();
        case "upload":
          if (!this.release) return err("release not found\n");
          if (!args.includes("--clobber")) return err("asset under the same name already exists\n");
          for (const path of args.slice(3).filter((a) => !a.startsWith("--"))) {
            const data = readFileSync(path);
            this.release.assets = this.release.assets.filter((a) => a.name !== basename(path));
            this.release.assets.push({ name: basename(path), digest: `sha256:${sha(data)}`, size: data.length });
          }
          return ok();
        case "edit":
          if (args.includes("--draft=false")) this.release.isDraft = false;
          return ok();
      }
    }
    return err(`fake: unexpected command: ${line}\n`);
  };
  mutations = () => this.calls.filter((c) => /^git push|^gh release (create|upload|edit)/.test(c));
}

/** The assets a complete release must carry, computed from a pristine build: name -> sha256 digest. */
function completeAssets(f) {
  f.build();
  const sums = readFileSync(join(f.outDir, "SHA256SUMS"), "utf8").trim().split("\n").map((l) => l.split("  "));
  const assets = sums.map(([hash, file]) => ({ name: basename(file), digest: `sha256:${hash}`, size: readFileSync(join(f.outDir, file)).length }));
  const flat = sums.map(([hash, file]) => `${hash}  ${basename(file)}\n`).join("");
  assets.push({ name: "SHA256SUMS", digest: `sha256:${sha(Buffer.from(flat))}`, size: flat.length });
  return assets;
}

test("first release: pushes the tag at HEAD, creates the release from the CHANGELOG section, uploads every asset, publishes", () => {
  const f = fixture();
  const remote = new FakeRemote();
  publish({ ...f, run: remote.run, log: () => {} });
  assert.equal(remote.tag, HEAD);
  assert.equal(remote.release.isDraft, false);
  assert.deepEqual(remote.release.assets.map((a) => a.name).sort(), ASSET_NAMES);
  assert.equal(remote.release.body.trim(), "### Minor Changes\n\n- First release.");
  assert.ok(remote.calls.some((c) => c.startsWith(`gh release create ${TAG} --verify-tag`)));
});

/** Assets as uploaded from another commit: same names, different bytes (the edition stamp differs). */
const builtElsewhere = (assets) => assets.map((a) => ({ ...a, digest: `sha256:${"0".repeat(64)}` }));

test("a later push to main without a version bump leaves the existing release alone", () => {
  const f = fixture();
  const remote = new FakeRemote({ tag: OTHER, release: { isDraft: false, assets: builtElsewhere(completeAssets(f)) } });
  publish({ ...f, run: remote.run, log: () => {} });
  assert.deepEqual(remote.mutations(), []);
});

test("an incomplete release whose tag is not HEAD fails and says to retry from the tag", () => {
  const f = fixture();
  const remote = new FakeRemote({ tag: OTHER, release: { isDraft: false, assets: builtElsewhere(completeAssets(f)).slice(3) } });
  assert.throws(() => publish({ ...f, run: remote.run, log: () => {} }), new RegExp(`${TAG}.*${OTHER}.*workflow_dispatch`, "s"));
  assert.deepEqual(remote.mutations(), []);
});

test("re-running on a complete release is a no-op", () => {
  const f = fixture();
  const remote = new FakeRemote({ tag: HEAD, release: { isDraft: false, assets: completeAssets(f) } });
  const lines = [];
  publish({ ...f, run: remote.run, log: (l) => lines.push(l) });
  assert.deepEqual(remote.mutations(), []);
  assert.match(lines.join("\n"), /nothing to do/);
});

test("tag present, release missing: creates and fills the release without touching the tag", () => {
  const f = fixture();
  const remote = new FakeRemote({ tag: HEAD });
  publish({ ...f, run: remote.run, log: () => {} });
  assert.ok(!remote.calls.some((c) => c.startsWith("git push")));
  assert.equal(remote.release.isDraft, false);
  assert.deepEqual(remote.release.assets.map((a) => a.name).sort(), ASSET_NAMES);
});

test("partial assets: uploads exactly the missing and the different ones, with --clobber", () => {
  const f = fixture();
  const assets = completeAssets(f);
  const plugin = `evanscastonguay-skills-${V}-plugin.zip`;
  const kept = assets.filter((a) => a.name !== `tdd-${V}.zip` && a.name !== "SHA256SUMS")
    .map((a) => (a.name === plugin ? { ...a, digest: `sha256:${"f".repeat(64)}` } : a));
  const remote = new FakeRemote({ tag: HEAD, release: { isDraft: false, assets: kept } });
  publish({ ...f, run: remote.run, log: () => {} });
  const uploads = remote.mutations();
  assert.equal(uploads.length, 1);
  assert.match(uploads[0], /^gh release upload v\S+ --clobber /);
  assert.deepEqual(uploads[0].split(" ").slice(5).map((p) => basename(p)).sort(), ["SHA256SUMS", plugin, `tdd-${V}.zip`].sort());
  assert.deepEqual(remote.release.assets.map((a) => a.name).sort(), ASSET_NAMES);
});

test("a draft left by an interrupted run is filled and then published", () => {
  const f = fixture();
  const remote = new FakeRemote({ tag: HEAD, release: { isDraft: true, assets: completeAssets(f).slice(0, 5) } });
  publish({ ...f, run: remote.run, log: () => {} });
  assert.equal(remote.release.isDraft, false);
  assert.deepEqual(remote.release.assets.map((a) => a.name).sort(), ASSET_NAMES);
  const order = remote.mutations().map((c) => c.split(" ").slice(0, 3).join(" "));
  assert.deepEqual(order, ["gh release upload", "gh release edit"]);
});

test("gh authentication failure fails the release instead of being treated as a missing release", () => {
  const f = fixture();
  const remote = new FakeRemote({ tag: HEAD, fail: { cmd: "gh", stderr: "HTTP 401: Bad credentials (https://api.github.com/graphql)\n" } });
  assert.throws(() => publish({ ...f, run: remote.run, log: () => {} }), /Bad credentials/);
  assert.deepEqual(remote.mutations(), []);
});

test("a rejected tag push fails before any release is created", () => {
  const f = fixture();
  const remote = new FakeRemote();
  const run = (cmd, args) => (cmd === "git" && args[0] === "push"
    ? { status: 128, stdout: "", stderr: "remote: Permission to evanscastonguay/skills.git denied to github-actions[bot].\n" }
    : remote.run(cmd, args));
  assert.throws(() => publish({ ...f, run, log: () => {} }), /Permission .* denied/);
  assert.equal(remote.release, null);
});

test("an immutable published release that lacks assets fails with a clear message", () => {
  const f = fixture();
  const remote = new FakeRemote({ tag: HEAD, release: { isDraft: false, isImmutable: true, assets: completeAssets(f).slice(1) } });
  assert.throws(() => publish({ ...f, run: remote.run, log: () => {} }), /immutable/);
  assert.deepEqual(remote.mutations(), []);
});

test("a gh that does not know the isImmutable field still releases, treating the release as mutable", () => {
  const f = fixture();
  const remote = new FakeRemote({ tag: HEAD, release: { isDraft: false, assets: completeAssets(f).slice(1) } });
  const run = (cmd, args) => (cmd === "gh" && args[1] === "view" && args.at(-1).includes("isImmutable")
    ? { status: 1, stdout: "", stderr: 'Unknown JSON field: "isImmutable"\nAvailable fields:\n  apiUrl\n  assets\n  isDraft\n' }
    : remote.run(cmd, args));
  publish({ ...f, run, log: () => {} });
  assert.deepEqual(remote.release.assets.map((a) => a.name).sort(), ASSET_NAMES);
  assert.equal(remote.mutations().length, 1);
});

test("no CHANGELOG section for the version: fails before touching the remote", () => {
  const f = fixture({ changelog: "# x\n\n## 0.0.1\n\n- older\n" });
  const remote = new FakeRemote();
  assert.throws(() => publish({ ...f, run: remote.run, log: () => {} }), new RegExp(`## ${V.replaceAll(".", "\\.")}`));
  assert.deepEqual(remote.calls, []);
});

test("a dist that fails inspection is never released", () => {
  const f = fixture();
  const remote = new FakeRemote();
  const broken = () => { f.build(); writeFileSync(join(f.outDir, "chat", `tdd-${V}.md`), "tampered"); };
  assert.throws(() => publish({ ...f, build: broken, run: remote.run, log: () => {} }), /does not match/);
  assert.deepEqual(remote.calls, []);
});

test("node scripts/release.mjs exits non-zero when gh is not authenticated", async () => {
  const { chmodSync, mkdirSync } = await import("node:fs");
  const { spawnSync } = await import("node:child_process");
  const root = mkdtempSync(join(tmpdir(), "rel-cli-"));
  for (const f of ["skills", "LICENSE", "THIRD_PARTY_NOTICES.md", "README.md", "package.json", "plugin.json", ".claude-plugin", "scripts"]) {
    cpSync(join(REPO, f), join(root, f), { recursive: true });
  }
  writeFileSync(join(root, "CHANGELOG.md"), CHANGELOG);
  const bin = join(root, "fakebin");
  mkdirSync(bin);
  writeFileSync(join(bin, "git"), `#!/bin/sh\n[ "$1" = rev-parse ] && echo ${HEAD}\nexit 0\n`);
  writeFileSync(join(bin, "gh"), "#!/bin/sh\necho 'HTTP 401: Bad credentials' >&2\nexit 1\n");
  chmodSync(join(bin, "git"), 0o755);
  chmodSync(join(bin, "gh"), 0o755);
  const r = spawnSync(process.execPath, [join(root, "scripts/release.mjs")], {
    cwd: root, encoding: "utf8", env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, SOURCE_COMMIT: HEAD },
  });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /Bad credentials/);
  assert.doesNotMatch(r.stdout, /New tag:/, "changesets/action would treat this line as an npm publish");
});
