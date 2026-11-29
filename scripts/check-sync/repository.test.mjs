import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { makeRepo, repoRoot, runCheck } from "./repo.mjs";

test("the real repository passes", () => {
  const result = runCheck(repoRoot);
  assert.equal(result.status, 0, result.stderr);
});

test("a valid tree passes", (t) => {
  const result = runCheck(makeRepo(t).root);
  assert.equal(result.status, 0, result.stderr);
});

test("with no argument, the check runs on its own repo even when the path has a space", (t) => {
  const { root } = makeRepo(t, { prefix: "check sync-" });
  mkdirSync(join(root, "scripts"));
  copyFileSync(join(repoRoot, "scripts/check-sync.mjs"), join(root, "scripts/check-sync.mjs"));
  symlinkSync(join(repoRoot, "node_modules"), join(root, "node_modules"));
  const result = spawnSync(process.execPath, [join(root, "scripts/check-sync.mjs")], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
});
