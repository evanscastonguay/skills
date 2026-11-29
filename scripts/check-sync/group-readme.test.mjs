import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { makeRepo, runCheck } from "./repo.mjs";

test("fails when a promoted skill is missing from its group README", () => {
  const { root, write } = makeRepo();
  write("skills/engineering/README.md", "# Engineering\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /skills\/engineering\/README\.md: missing engineering\/tdd/);
});

test("fails when a group README lists a skill that is not in the group", () => {
  const { root, write } = makeRepo();
  write("skills/engineering/README.md", "- [tdd](./tdd/SKILL.md)\n- [gone](./gone/SKILL.md)\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /skills\/engineering\/README\.md: lists engineering\/gone, which is not in this group/);
});

test("fails when a promoted group has no README", () => {
  const { root } = makeRepo();
  rmSync(join(root, "skills/engineering/README.md"));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /skills\/engineering\/README\.md: missing/);
});
