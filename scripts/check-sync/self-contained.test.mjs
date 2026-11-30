import assert from "node:assert/strict";
import { test } from "node:test";
import { makeRepo, runCheck, skillMd } from "./repo.mjs";

// Writes body into the sample skill's SKILL.md, keeping its frontmatter valid.
const withBody = (write, body) => write("plugins/problem-solving/skills/sample/SKILL.md", skillMd("sample").replace("Body.", body));

test("a bare reference to a skill in this collection passes", (t) => {
  const { root, write, addSkill } = makeRepo(t);
  addSkill("problem-solving", "other");
  withBody(write, "Next: `other`, or sample again.");
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});

test("fails on a slash reference to a skill in this collection, asking for the bare name", (t) => {
  const { root, write, addSkill } = makeRepo(t);
  addSkill("problem-solving", "other");
  withBody(write, "Next: `/other`.");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.ok(result.stderr.includes("write other without the slash"), result.stderr);
});

test("fails on a slash reference to a skill outside this collection", (t) => {
  const { root, write } = makeRepo(t);
  withBody(write, "Then run `/to-tickets`.");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /plugins\/problem-solving\/skills\/sample\/SKILL\.md: names \/to-tickets, which is not a skill in this collection/);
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
  write("plugins/problem-solving/skills/sample/agents/openai.yaml", 'interface:\n  display_name: "Grill Sample"\n');
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /plugins\/problem-solving\/skills\/sample\/agents\/openai\.yaml: uses "grill"/);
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
  write("skills/in-progress/draft/SKILL.md", skillMd("draft", { internal: true }).replace("Body.", "Run /to-spec first."));
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});

for (const body of ["Run **/tdd** next.", "Run [/tdd](x) next.", "Run _/tdd_ next."]) {
  test(`fails on a slash reference after markdown punctuation: ${body}`, (t) => {
    const { root, write } = makeRepo(t);
    withBody(write, body);
    const result = runCheck(root);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /names \/tdd, which is not a skill in this collection/);
  });
}

test("fails on an uppercase slash reference to a skill outside this collection", (t) => {
  const { root, write } = makeRepo(t);
  withBody(write, "Then run /TDD.");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /names \/TDD, which is not a skill in this collection/);
});

for (const body of ['Call the skill tool with "tdd".', 'Call Skill("tdd").']) {
  test(`fails on a Skill tool call in any form: ${body}`, (t) => {
    const { root, write } = makeRepo(t);
    withBody(write, body);
    const result = runCheck(root);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /calls the Skill tool with tdd, which is not a skill in this collection/);
  });
}

test("checks every quoted name in a Skill tool call", (t) => {
  const { root, write } = makeRepo(t);
  withBody(write, 'Call the Skill tool with "sample" then "tdd".');
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /calls the Skill tool with tdd, which is not a skill in this collection/);
  assert.doesNotMatch(result.stderr, /calls the Skill tool with sample/);
});

test("fails on a namespaced slash reference to this plugin, asking for the bare name", (t) => {
  const { root, write } = makeRepo(t);
  withBody(write, "Run /problem-solving:sample again.");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.ok(result.stderr.includes("write sample without the slash"), result.stderr);
});

test("a bare one-word root path is reported, a deeper root path is not", (t) => {
  const { root, write } = makeRepo(t);
  withBody(write, "Write to /tmp/x.");
  assert.equal(runCheck(root).status, 0);
  // /tmp alone cannot be told apart from a command, so it is reported.
  withBody(write, "Write to /tmp.");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /names \/tmp, which is not a skill in this collection/);
});
