import assert from "node:assert/strict";
import { rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { makeRepo, runCheck } from "./repo.mjs";

const MESSAGE = "CLAUDE.md: must be a symlink to AGENTS.md";

function relink(root, target) {
  rmSync(join(root, "CLAUDE.md"));
  symlinkSync(target, join(root, "CLAUDE.md"));
}

test("fails when CLAUDE.md is a regular file", (t) => {
  const { root } = makeRepo(t);
  rmSync(join(root, "CLAUDE.md"));
  writeFileSync(join(root, "CLAUDE.md"), "Rules.\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, new RegExp(MESSAGE));
});

test("fails when CLAUDE.md links to something other than AGENTS.md", (t) => {
  const { root, write } = makeRepo(t);
  write("OTHER.md", "Rules.\n");
  relink(root, "OTHER.md");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, new RegExp(MESSAGE));
});

test("a CLAUDE.md link written as ./AGENTS.md passes", (t) => {
  const { root } = makeRepo(t);
  relink(root, "./AGENTS.md");
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});

test("fails when CLAUDE.md links to an AGENTS.md outside the repo", (t) => {
  const outer = makeRepo(t);
  const { root } = makeRepo(t);
  relink(root, join(outer.root, "AGENTS.md"));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, new RegExp(MESSAGE));
});
