import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { makeRepo, runCheck } from "./repo.mjs";

test("fails when a promoted skill has no docs page", (t) => {
  const { root } = makeRepo(t);
  rmSync(join(root, "docs/problem-solving/sample.md"));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /docs pages: missing problem-solving\/sample/);
});

test("fails when a docs page has no matching skill", (t) => {
  const { root, write } = makeRepo(t);
  write("docs/problem-solving/gone.md", "# gone\n\nStill described here.\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /docs pages: lists problem-solving\/gone, which is not a promoted skill/);
});

test("docs folders outside the promoted groups are ignored", (t) => {
  const { root, write } = makeRepo(t);
  write("docs/notes/overview.md", "# Notes\n");
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});
