#!/usr/bin/env node
// Publish the GitHub release for the package.json version, idempotently: build and inspect dist/,
// push tag v<version> at HEAD if missing, create the release from CHANGELOG.md if missing, upload
// any missing or different asset, then publish the draft. Re-running on a complete release does
// nothing. Needs git push access to origin and an authenticated gh (GH_TOKEN or GITHUB_TOKEN).
// Run by .github/workflows/release.yml through changesets/action; see docs/releasing.md.
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { build, sourceIdentity } from "./build.mjs";
import { publish } from "./lib/release.mjs";

const root = process.cwd();
const outDir = join(root, "dist");
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8" });
  if (r.error) return { status: 127, stdout: "", stderr: r.error.message };
  return { status: r.status ?? 1, stdout: r.stdout, stderr: r.stderr };
};

try {
  publish({
    root, outDir, run,
    build: () => {
      const sourceCommit = sourceIdentity(root);
      if (sourceCommit.endsWith("-dirty")) throw new Error("shipped files have uncommitted changes; commit them before releasing");
      build({ root, outDir, sourceCommit });
    },
  });
} catch (e) {
  console.error(`release failed: ${e.message}`);
  process.exit(1);
}
