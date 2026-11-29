import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { makeRepo, repoRoot, runCheck } from "./repo.mjs";

const DIR = "skills/engineering/tdd";
const MODEL_INVOKED = "---\nname: tdd\ndescription: Test first.\n---\n\nBody.\n";
const USER_INVOKED = "---\nname: tdd\ndescription: Test first.\ndisable-model-invocation: true\n---\n\nBody.\n";
const IMPLICIT_ON = 'interface:\n  display_name: "TDD"\n';
const IMPLICIT_OFF = 'interface:\n  display_name: "TDD"\npolicy:\n  allow_implicit_invocation: false\n';

// A valid tree whose one skill has the given SKILL.md and openai.yaml.
function repoWith(skillMd, openaiYaml) {
  const repo = makeRepo();
  repo.write(`${DIR}/SKILL.md`, skillMd);
  repo.write(`${DIR}/agents/openai.yaml`, openaiYaml);
  return repo;
}

test("the real repository passes", () => {
  const result = runCheck(repoRoot);
  assert.equal(result.status, 0, result.stderr);
});

test("fails when a skill has no agents/openai.yaml", () => {
  const { root } = makeRepo();
  rmSync(join(root, DIR, "agents/openai.yaml"));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, new RegExp(`${DIR}: missing agents/openai\\.yaml`));
});

test("fails when only SKILL.md sets disable-model-invocation: true", () => {
  const result = runCheck(repoWith(USER_INVOKED, IMPLICIT_ON).root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, new RegExp(`${DIR}: disable-model-invocation is true but agents/openai\\.yaml lacks`));
});

test("fails when only openai.yaml sets policy.allow_implicit_invocation: false", () => {
  const result = runCheck(repoWith(MODEL_INVOKED, IMPLICIT_OFF).root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, new RegExp(`${DIR}: agents/openai\\.yaml disables implicit invocation but SKILL\\.md lacks`));
});

test("a user-invoked skill with both flags passes", () => {
  const result = runCheck(repoWith(USER_INVOKED, IMPLICIT_OFF).root);
  assert.equal(result.status, 0, result.stderr);
});

test("a model-invoked skill with neither flag passes", () => {
  const result = runCheck(repoWith(MODEL_INVOKED, IMPLICIT_ON).root);
  assert.equal(result.status, 0, result.stderr);
});
