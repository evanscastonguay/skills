import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { makeRepo, openaiYaml, runCheck, skillMd } from "./repo.mjs";

const DIR = "plugins/problem-solving/skills/sample";

test("fails when a skill has no agents/openai.yaml", (t) => {
  const { root } = makeRepo(t);
  rmSync(join(root, DIR, "agents/openai.yaml"));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, new RegExp(`${DIR}: missing agents/openai\\.yaml`));
});

test("fails when only SKILL.md sets disable-model-invocation: true", (t) => {
  const { root, write } = makeRepo(t);
  write(`${DIR}/SKILL.md`, skillMd("sample", { userInvoked: true }));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, new RegExp(`${DIR}: disable-model-invocation is true but agents/openai\\.yaml lacks`));
});

test("fails when only openai.yaml sets policy.allow_implicit_invocation: false", (t) => {
  const { root, write } = makeRepo(t);
  write(`${DIR}/agents/openai.yaml`, openaiYaml("sample", { userInvoked: true }));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, new RegExp(`${DIR}: agents/openai\\.yaml disables implicit invocation but SKILL\\.md lacks`));
});

test("a user-invoked skill with both flags passes", (t) => {
  const { root, addSkill } = makeRepo(t);
  addSkill("problem-solving", "extra", { userInvoked: true });
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});

test("a model-invoked skill with neither flag passes", (t) => {
  const { root, addSkill } = makeRepo(t);
  addSkill("problem-solving", "extra");
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});

test("fails with a named error when SKILL.md frontmatter is not valid YAML", (t) => {
  const { root, write } = makeRepo(t);
  write(`${DIR}/SKILL.md`, "---\nname: sample\ndescription: [unclosed\n---\n\nBody.\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, new RegExp(`${DIR}/SKILL\\.md: frontmatter is not valid YAML`));
});

test("fails with a named error when SKILL.md has no frontmatter", (t) => {
  const { root, write } = makeRepo(t);
  write(`${DIR}/SKILL.md`, "# sample\n\nBody.\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, new RegExp(`${DIR}/SKILL\\.md: missing frontmatter`));
});

test("fails with a named error when agents/openai.yaml is not valid YAML", (t) => {
  const { root, write } = makeRepo(t);
  write(`${DIR}/agents/openai.yaml`, "policy: [unclosed\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, new RegExp(`${DIR}/agents/openai\\.yaml: not valid YAML`));
});

for (const key of ["name", "description"]) {
  test(`fails when SKILL.md frontmatter has no ${key}`, (t) => {
    const { root, write } = makeRepo(t);
    write(`${DIR}/SKILL.md`, skillMd("sample").replace(new RegExp(`^${key}: .*\\n`, "m"), ""));
    const result = runCheck(root);
    assert.equal(result.status, 1);
    assert.match(result.stderr, new RegExp(`${DIR}/SKILL\\.md: missing \`${key}\` in frontmatter`));
  });
}

test("checks the frontmatter of a SKILL.md nested deeper than <group>/<name>, with a quoting hint", (t) => {
  const { root, write } = makeRepo(t);
  write("plugins/problem-solving/skills/sample/examples/nested/SKILL.md", "---\nname: nested\n---\n\nBody.\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /plugins\/problem-solving\/skills\/sample\/examples\/nested\/SKILL\.md: missing `description` in frontmatter/);
  assert.match(result.stderr, /Hint: quote any frontmatter value/);
});
