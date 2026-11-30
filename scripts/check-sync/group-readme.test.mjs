import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { makeRepo, runCheck } from "./repo.mjs";

const README = "plugins/problem-solving/README.md";

test("fails when a promoted skill is missing from its plugin README", (t) => {
  const { root, write } = makeRepo(t);
  write(README, "# Problem solving\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /plugins\/problem-solving\/README\.md: missing problem-solving\/sample/);
});

test("fails when a plugin README lists a skill that is not in the group", (t) => {
  const { root, write } = makeRepo(t);
  write(README, "- [sample](./skills/sample/SKILL.md)\n- [gone](./skills/gone/SKILL.md)\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /plugins\/problem-solving\/README\.md: lists problem-solving\/gone, which is not in this group/);
});

test("fails when a plugin has no README", (t) => {
  const { root } = makeRepo(t);
  rmSync(join(root, README));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /plugins\/problem-solving\/README\.md: missing/);
});
