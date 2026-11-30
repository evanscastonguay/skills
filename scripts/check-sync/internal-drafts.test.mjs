import assert from "node:assert/strict";
import { test } from "node:test";
import { makeRepo, runCheck, skillMd } from "./repo.mjs";

// The skills CLI walks the root skills/ folder too, so a skill that ships in
// no plugin must mark itself internal to stay hidden from users.
test("a draft marked internal passes", (t) => {
  const { root, addSkill } = makeRepo(t);
  addSkill("in-progress", "draft");
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});

test("fails when a draft outside a plugin is not marked internal", (t) => {
  const { root, write, addSkill } = makeRepo(t);
  addSkill("in-progress", "draft");
  write("skills/in-progress/draft/SKILL.md", skillMd("draft"));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.ok(result.stderr.includes("skills/in-progress/draft/SKILL.md: a skill outside a plugin needs metadata: { internal: true }"), result.stderr);
});
