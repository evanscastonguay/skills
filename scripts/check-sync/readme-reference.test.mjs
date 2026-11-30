import assert from "node:assert/strict";
import { test } from "node:test";
import { makeRepo, runCheck } from "./repo.mjs";

const TDD = "- [tdd](./skills/problem-solving/tdd/SKILL.md): test first.\n";

test("fails when a promoted skill is missing from the Reference section", (t) => {
  const { root, write, addSkill } = makeRepo(t);
  addSkill("problem-solving", "grill");
  write("README.md", `## Reference\n\n${TDD}`);
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /README\.md ## Reference: missing problem-solving\/grill/);
});

test("a promoted link only in prose outside Reference does not satisfy the rule", (t) => {
  const { root, write, addSkill } = makeRepo(t);
  addSkill("problem-solving", "grill");
  write(
    "README.md",
    `## Why These Skills Exist\n\nUse [grill](./skills/problem-solving/grill/SKILL.md).\n\n## Reference\n\n${TDD}`,
  );
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /README\.md ## Reference: missing problem-solving\/grill/);
});

test("promoted links in prose outside Reference are allowed", (t) => {
  const { root, write } = makeRepo(t);
  write(
    "README.md",
    `## Why These Skills Exist\n\nUse [tdd](./skills/problem-solving/tdd/SKILL.md).\n\n## Reference\n\n${TDD}\n## License\n\nMIT.\n`,
  );
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});

test("fails when the Reference section lists a non-promoted skill", (t) => {
  const { root, write, addSkill } = makeRepo(t);
  addSkill("misc", "scratch");
  write("README.md", `## Reference\n\n${TDD}- [scratch](./skills/misc/scratch/SKILL.md)\n`);
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /README\.md ## Reference: lists misc\/scratch, which is not a promoted skill/);
});

test("fails when a non-promoted skill is linked outside the Reference section", (t) => {
  const { root, write, addSkill } = makeRepo(t);
  addSkill("misc", "scratch");
  write(
    "README.md",
    `## Why These Skills Exist\n\nTry [scratch](./skills/misc/scratch/SKILL.md).\n\n## Reference\n\n${TDD}`,
  );
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /README\.md: links misc\/scratch, which is not a promoted skill/);
});

test("fails when the README has no Reference section", (t) => {
  const { root, write } = makeRepo(t);
  write("README.md", `## Skills\n\n${TDD}`);
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /README\.md ## Reference: missing problem-solving\/tdd/);
});

// Each form a Reference entry can take counts as listing the skill.
const REFERENCE_FORMS = {
  "without ./": "- [tdd](skills/problem-solving/tdd/SKILL.md)\n",
  "to the skill folder": "- [tdd](./skills/problem-solving/tdd/)\n",
  "as a GitHub blob URL": "- [tdd](https://github.com/evanscastonguay/skills/blob/main/skills/problem-solving/tdd/SKILL.md)\n",
  "as a GitHub tree URL": "- [tdd](https://github.com/evanscastonguay/skills/tree/main/skills/problem-solving/tdd)\n",
  "as a reference-style definition": "- [tdd][t]\n\n[t]: ./skills/problem-solving/tdd/SKILL.md\n",
};

for (const [form, entry] of Object.entries(REFERENCE_FORMS)) {
  test(`a Reference entry linked ${form} counts`, (t) => {
    const { root, write } = makeRepo(t);
    write("README.md", `## Reference\n\n${entry}`);
    const result = runCheck(root);
    assert.equal(result.status, 0, result.stderr);
  });
}
