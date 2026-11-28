// Idempotent GitHub release of the editions in dist/: tag v<version>, release, assets.
// Every git and gh call goes through `run(cmd, args)` -> { status, stdout, stderr }, so the
// logic is tested against a fake remote. Any failed call throws; nothing is skipped silently.
import { mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { inspectDist, parseSums } from "./dist-check.mjs";
import { sha256File } from "./files.mjs";
import { readPackage } from "./manifests.mjs";

/** The `## <version>` section of a Changesets CHANGELOG.md, without its heading. */
export function changelogSection(text, version) {
  const lines = text.split("\n");
  const start = lines.findIndex((l) => l.trim() === `## ${version}`);
  if (start === -1) throw new Error(`CHANGELOG.md has no "## ${version}" section`);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^## /.test(l));
  const body = (end === -1 ? rest : rest.slice(0, end)).join("\n").trim();
  if (!body) throw new Error(`CHANGELOG.md section "## ${version}" is empty`);
  return body;
}

/**
 * Release assets: every artifact listed in dist/SHA256SUMS under its file name (GitHub assets are
 * flat), plus a SHA256SUMS that lists those flat names so `shasum -c` works in a download folder.
 */
export function releaseAssets(outDir) {
  const sums = parseSums(readFileSync(join(outDir, "SHA256SUMS"), "utf8"));
  const assets = sums.map(({ hash, file }) => ({ name: basename(file), path: join(outDir, file), sha256: hash }));
  if (new Set(assets.map((a) => a.name)).size !== assets.length) throw new Error("two artifacts share a file name; release assets must be unique");
  const flat = join(mkdtempSync(join(tmpdir(), "release-sums-")), "SHA256SUMS");
  writeFileSync(flat, sums.map(({ hash, file }) => `${hash}  ${basename(file)}\n`).join(""));
  assets.push({ name: "SHA256SUMS", path: flat, sha256: sha256File(flat) });
  return assets;
}

/** True when the uploaded asset is byte-identical to the local file (digest, else size when GitHub gives no digest). */
function sameAsset(remote, local) {
  if (!remote) return false;
  if (remote.digest) return remote.digest === `sha256:${local.sha256}`;
  return remote.size === statSync(local.path).size;
}

export function publish({ root, outDir = join(root, "dist"), run, build, log = console.log }) {
  /** Run a command; throw on failure unless stderr matches `allow`, in which case return null. */
  const call = (cmd, args, { allow } = {}) => {
    const r = run(cmd, args);
    if (r.status === 0) return r.stdout;
    if (allow?.test(r.stderr)) return null;
    throw new Error(`${cmd} ${args.join(" ")} failed (exit ${r.status}): ${r.stderr.trim()}`);
  };
  const pkg = readPackage(root);
  const tag = `v${pkg.version}`;

  build();
  const problems = inspectDist(outDir, pkg);
  if (problems.length) throw new Error(`dist/ failed inspection:\n${problems.join("\n")}`);
  const assets = releaseAssets(outDir);
  const notes = changelogSection(readFileSync(join(root, "CHANGELOG.md"), "utf8"), pkg.version);

  const head = call("git", ["rev-parse", "HEAD"]).trim();
  const tagCommit = call("git", ["ls-remote", "--tags", "origin", `refs/tags/${tag}`]).trim().split(/\s+/)[0] || null;
  if (!tagCommit) {
    call("git", ["push", "origin", `${head}:refs/tags/${tag}`]);
    log(`pushed tag ${tag} at ${head}`);
  }

  // Older gh versions reject the isImmutable field: ask again without it and treat the release as mutable.
  const view = (fields) => call("gh", ["release", "view", tag, "--json", fields], { allow: /release not found|Unknown JSON field: "isImmutable"/i });
  const found = view("isDraft,isImmutable,assets") ?? view("isDraft,assets");
  let release = found === null ? null : { isImmutable: false, ...JSON.parse(found) };

  if (tagCommit && tagCommit !== head) {
    // This version was tagged at an earlier commit; HEAD's build would carry a different source
    // stamp, so it must not replace anything. Only confirm that the release is complete.
    const complete = release && !release.isDraft && assets.every((a) => release.assets.some((r) => r.name === a.name));
    if (!complete) {
      throw new Error(`release ${tag} is incomplete and its tag points to ${tagCommit}, not HEAD (${head}). `
        + `Re-run the Release workflow (workflow_dispatch) from tag ${tag}, or bump the version with a changeset.`);
    }
    log(`release ${tag} (tag at ${tagCommit}) is complete; nothing to do for HEAD ${head}`);
    return;
  }

  if (!release) {
    const notesFile = join(mkdtempSync(join(tmpdir(), "release-notes-")), "notes.md");
    writeFileSync(notesFile, notes + "\n");
    call("gh", ["release", "create", tag, "--verify-tag", "--draft", "--title", tag, "--notes-file", notesFile]);
    log(`created draft release ${tag}`);
    release = { isDraft: true, isImmutable: false, assets: [] };
  }

  const stale = assets.filter((a) => !sameAsset(release.assets.find((r) => r.name === a.name), a));
  if (stale.length && release.isImmutable && !release.isDraft) {
    throw new Error(`release ${tag} is published and immutable, so its assets cannot change; missing or different: ${stale.map((a) => a.name).join(", ")}. Release a new version instead.`);
  }
  if (stale.length) {
    call("gh", ["release", "upload", tag, "--clobber", ...stale.map((a) => a.path)]);
    log(`uploaded ${stale.length} asset(s): ${stale.map((a) => a.name).join(", ")}`);
  }
  if (release.isDraft) {
    call("gh", ["release", "edit", tag, "--draft=false"]);
    log(`published release ${tag}`);
  }
  if (!stale.length && !release.isDraft && tagCommit) log(`release ${tag} is complete; nothing to do`);
}
