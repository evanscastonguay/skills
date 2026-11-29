import assert from "node:assert/strict";
import { rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { makeRepo, repoRoot, runCheck } from "./repo.mjs";

const MESSAGE = "CLAUDE.md: must be a symlink to AGENTS.md";

test("the real repository passes", () => {
  const result = runCheck(repoRoot);
  assert.equal(result.status, 0, result.stderr);
});

test("a valid tree passes", () => {
  const result = runCheck(makeRepo().root);
  assert.equal(result.status, 0, result.stderr);
});

test("fails when CLAUDE.md is a regular file", () => {
  const { root } = makeRepo();
  rmSync(join(root, "CLAUDE.md"));
  writeFileSync(join(root, "CLAUDE.md"), "Rules.\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, new RegExp(MESSAGE));
});

test("fails when CLAUDE.md links to something other than AGENTS.md", () => {
  const { root, write } = makeRepo();
  write("OTHER.md", "Rules.\n");
  rmSync(join(root, "CLAUDE.md"));
  symlinkSync("OTHER.md", join(root, "CLAUDE.md"));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, new RegExp(MESSAGE));
});
