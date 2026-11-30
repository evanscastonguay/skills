import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { makeRepo, runCheck } from "./repo.mjs";

test("fails when a promoted skill is missing from its group README", (t) => {
  const { root, write } = makeRepo(t);
  write("skills/problem-solving/README.md", "# Problem solving\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /skills\/problem-solving\/README\.md: missing problem-solving\/sample/);
});

test("fails when a group README lists a skill that is not in the group", (t) => {
  const { root, write } = makeRepo(t);
  write("skills/problem-solving/README.md", "- [sample](./sample/SKILL.md)\n- [gone](./gone/SKILL.md)\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /skills\/problem-solving\/README\.md: lists problem-solving\/gone, which is not in this group/);
});

test("fails when a promoted group has no README", (t) => {
  const { root } = makeRepo(t);
  rmSync(join(root, "skills/problem-solving/README.md"));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /skills\/problem-solving\/README\.md: missing/);
});
