import assert from "node:assert/strict";
import { test } from "node:test";
import { makeRepo, runCheck, skillPath } from "./repo.mjs";

// Agents that read neither invocation flag still read the description, so a
// user-invoked skill says there that it loads only when named.
test("a user-invoked skill whose description has the clause passes", (t) => {
  const { root, addSkill } = makeRepo(t);
  addSkill("problem-solving", "named", { userInvoked: true });
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});

test("fails when a user-invoked skill's description lacks the clause", (t) => {
  const { root, write, addSkill } = makeRepo(t);
  addSkill("problem-solving", "named", { userInvoked: true });
  write(`${skillPath("problem-solving", "named")}/SKILL.md`, "---\nname: named\ndescription: Does a step.\ndisable-model-invocation: true\n---\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.ok(result.stderr.includes('must end with "Load only when the user names named'), result.stderr);
});
