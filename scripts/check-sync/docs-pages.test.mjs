import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { makeRepo, runCheck } from "./repo.mjs";

test("fails when a promoted skill has no docs page", (t) => {
  const { root } = makeRepo(t);
  rmSync(join(root, "docs/engineering/tdd.md"));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /docs pages: missing engineering\/tdd/);
});

test("fails when a docs page has no matching skill and no Archived notice", (t) => {
  const { root, write } = makeRepo(t);
  write("docs/engineering/gone.md", "# gone\n\nStill described here.\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /docs pages: lists engineering\/gone, which is not a promoted skill/);
});

test("an orphan docs page passes when it opens with the Archived notice", (t) => {
  const { root, write } = makeRepo(t);
  write("docs/engineering/gone.md", "# gone\n\n> **Archived.** This skill was removed.\n\nOld text.\n");
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});

test("an Archived notice further down the page does not count", (t) => {
  const { root, write } = makeRepo(t);
  write("docs/engineering/gone.md", "# gone\n\nOld text.\n\n> **Archived.** This skill was removed.\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /docs pages: lists engineering\/gone/);
});

test("docs folders outside the promoted groups are ignored", (t) => {
  const { root, write } = makeRepo(t);
  write("docs/agents/issue-tracker.md", "# Issue tracker\n");
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});
