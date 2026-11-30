import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { MANIFEST, makeRepo, runCheck } from "./repo.mjs";

const NON_PROMOTED = ["misc", "in-progress", "deprecated"];

// A valid tree plus one skill in a non-promoted folder.
function repoWithSkillIn(t, folder) {
  const repo = makeRepo(t);
  repo.addSkill(folder, "draft");
  return repo;
}

for (const folder of NON_PROMOTED) {
  test(`a skill in ${folder}/ listed nowhere passes`, (t) => {
    const result = runCheck(repoWithSkillIn(t, folder).root);
    assert.equal(result.status, 0, result.stderr);
  });

  test(`fails when a skill in ${folder}/ is in plugin.json`, (t) => {
    const { root, write } = repoWithSkillIn(t, folder);
    // A skill outside the plugin folder can only be named by a path that leaves it.
    write(
      MANIFEST,
      JSON.stringify({ name: "problem-solving", skills: ["./skills/sample", `../../skills/${folder}/draft`] }, null, 2),
    );
    const result = runCheck(root);
    assert.equal(result.status, 1);
    assert.match(result.stderr, new RegExp(`plugin\\.json.*${folder}/draft`));
  });

  test(`fails when a skill in ${folder}/ is linked in the README outside Reference`, (t) => {
    const { root, write } = repoWithSkillIn(t, folder);
    const readme = readFileSync(join(root, "README.md"), "utf8");
    write("README.md", `# Skills\n\nTry [draft](./skills/${folder}/draft/SKILL.md).\n\n${readme}`);
    const result = runCheck(root);
    assert.equal(result.status, 1);
    assert.match(result.stderr, new RegExp(`README\\.md.*${folder}/draft`));
  });
}

// Every form a README link to a skill can take.
const LINK_FORMS = {
  "without ./": "[draft](skills/misc/draft/SKILL.md)",
  "to the skill folder": "[draft](./skills/misc/draft/)",
  "to the skill folder without a trailing slash": "[draft](./skills/misc/draft)",
  "as a GitHub blob URL": "[draft](https://github.com/evanscastonguay/skills/blob/main/skills/misc/draft/SKILL.md)",
  "as a GitHub tree URL": "[draft](https://github.com/evanscastonguay/skills/tree/main/skills/misc/draft)",
  "as a reference-style definition": "[draft][d]\n\n[d]: ./skills/misc/draft/SKILL.md",
};

for (const [form, link] of Object.entries(LINK_FORMS)) {
  test(`fails when a non-promoted skill is linked in the README ${form}`, (t) => {
    const { root, write } = repoWithSkillIn(t, "misc");
    const readme = readFileSync(join(root, "README.md"), "utf8");
    write("README.md", `# Skills\n\nTry ${link}\n\n${readme}`);
    const result = runCheck(root);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /README\.md: links misc\/draft, which is not a promoted skill/);
  });
}
