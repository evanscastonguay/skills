import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { makeRepo, repoRoot, runCheck } from "./repo.mjs";

const NON_PROMOTED = ["misc", "in-progress", "deprecated"];

// A valid tree plus one complete skill in a non-promoted folder.
function repoWithSkillIn(folder) {
  const repo = makeRepo();
  repo.write(`skills/${folder}/draft/SKILL.md`, "---\nname: draft\ndescription: A draft.\n---\n\nBody.\n");
  repo.write(`skills/${folder}/draft/agents/openai.yaml`, 'interface:\n  display_name: "Draft"\n');
  return repo;
}

test("the real repository passes", () => {
  const result = runCheck(repoRoot);
  assert.equal(result.status, 0, result.stderr);
});

for (const folder of NON_PROMOTED) {
  test(`a skill in ${folder}/ listed nowhere passes`, () => {
    const result = runCheck(repoWithSkillIn(folder).root);
    assert.equal(result.status, 0, result.stderr);
  });

  test(`fails when a skill in ${folder}/ is in plugin.json`, () => {
    const { root, write } = repoWithSkillIn(folder);
    write(
      ".claude-plugin/plugin.json",
      JSON.stringify({ name: "fixture", skills: ["./skills/engineering/tdd", `./skills/${folder}/draft`] }, null, 2),
    );
    const result = runCheck(root);
    assert.equal(result.status, 1);
    assert.match(result.stderr, new RegExp(`plugin\\.json.*${folder}/draft`));
  });

  test(`fails when a skill in ${folder}/ is linked in the README outside Reference`, () => {
    const { root, write } = repoWithSkillIn(folder);
    const readme = readFileSync(join(root, "README.md"), "utf8");
    write("README.md", `# Skills\n\nTry [draft](./skills/${folder}/draft/SKILL.md).\n\n${readme}`);
    const result = runCheck(root);
    assert.equal(result.status, 1);
    assert.match(result.stderr, new RegExp(`README\\.md.*${folder}/draft`));
  });
}
