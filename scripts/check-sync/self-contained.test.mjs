import assert from "node:assert/strict";
import { test } from "node:test";
import { makeRepo, runCheck, skillMd } from "./repo.mjs";

// Writes body into the sample skill's SKILL.md, keeping its frontmatter valid.
const withBody = (write, body) => write("skills/problem-solving/sample/SKILL.md", skillMd("sample").replace("Body.", body));

test("a slash reference to a skill in this collection passes", (t) => {
  const { root, write, addSkill } = makeRepo(t);
  addSkill("problem-solving", "other");
  withBody(write, "Run `/other` next, or /sample again.");
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});

test("fails on a slash reference to a skill outside this collection", (t) => {
  const { root, write } = makeRepo(t);
  withBody(write, "Then run `/to-tickets`.");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /skills\/problem-solving\/sample\/SKILL\.md: names \/to-tickets, which is not a skill in this collection/);
});

test("fails on a namespaced slash reference to another plugin", (t) => {
  const { root, write } = makeRepo(t);
  withBody(write, "Use /other-skills:tdd for the loop.");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /names \/other-skills:tdd, which is not a skill in this collection/);
});

test("fails on a Skill tool call to a skill outside this collection", (t) => {
  const { root, write } = makeRepo(t);
  withBody(write, 'Call the Skill tool with "tdd".');
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /calls the Skill tool with tdd, which is not a skill in this collection/);
});

test("fails on a trigger word of another collection's model-invoked skill, in any shipped file", (t) => {
  const { root, write } = makeRepo(t);
  write("skills/problem-solving/sample/agents/openai.yaml", 'interface:\n  display_name: "Grill Sample"\n');
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /skills\/problem-solving\/sample\/agents\/openai\.yaml: uses "grill"/);
});

test("paths, anchors and and/or are not slash references", (t) => {
  const { root, write } = makeRepo(t);
  withBody(write, "See [below](#non-code-work), ./notes/plan.md, src/main.ts and and/or.");
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});

test("skills outside promoted groups are not scanned", (t) => {
  const { root, write, addSkill } = makeRepo(t);
  addSkill("in-progress", "draft");
  write("skills/in-progress/draft/SKILL.md", skillMd("draft").replace("Body.", "Run /to-spec first."));
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});
