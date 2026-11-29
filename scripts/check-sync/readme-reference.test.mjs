import assert from "node:assert/strict";
import { test } from "node:test";
import { makeRepo, runCheck } from "./repo.mjs";

const TDD = "- [tdd](./skills/engineering/tdd/SKILL.md): test first.\n";

// Adds a promoted skill (engineering/grill) listed everywhere except the README.
function addPromotedSkill(write) {
  write("skills/engineering/grill/SKILL.md", "---\nname: grill\ndescription: Grill.\n---\n\nBody.\n");
  write("skills/engineering/grill/agents/openai.yaml", 'interface:\n  display_name: "Grill"\n');
  write(
    ".claude-plugin/plugin.json",
    JSON.stringify({ name: "fixture", skills: ["./skills/engineering/tdd", "./skills/engineering/grill"] }),
  );
  write("skills/engineering/README.md", "- [tdd](./tdd/SKILL.md)\n- [grill](./grill/SKILL.md)\n");
  write("docs/engineering/grill.md", "# grill\n");
}

function addMiscSkill(write) {
  write("skills/misc/scratch/SKILL.md", "---\nname: scratch\ndescription: Scratch.\n---\n\nBody.\n");
  write("skills/misc/scratch/agents/openai.yaml", 'interface:\n  display_name: "Scratch"\n');
}

test("fails when a promoted skill is missing from the Reference section", () => {
  const { root, write } = makeRepo();
  addPromotedSkill(write);
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /README\.md ## Reference: missing engineering\/grill/);
});

test("a promoted link only in prose outside Reference does not satisfy the rule", () => {
  const { root, write } = makeRepo();
  addPromotedSkill(write);
  write(
    "README.md",
    `## Why These Skills Exist\n\nUse [grill](./skills/engineering/grill/SKILL.md).\n\n## Reference\n\n${TDD}`,
  );
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /README\.md ## Reference: missing engineering\/grill/);
});

test("promoted links in prose outside Reference are allowed", () => {
  const { root, write } = makeRepo();
  write(
    "README.md",
    `## Why These Skills Exist\n\nUse [tdd](./skills/engineering/tdd/SKILL.md).\n\n## Reference\n\n${TDD}\n## License\n\nMIT.\n`,
  );
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});

test("fails when the Reference section lists a non-promoted skill", () => {
  const { root, write } = makeRepo();
  addMiscSkill(write);
  write("README.md", `## Reference\n\n${TDD}- [scratch](./skills/misc/scratch/SKILL.md)\n`);
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /README\.md ## Reference: lists misc\/scratch, which is not a promoted skill/);
});

test("fails when a non-promoted skill is linked outside the Reference section", () => {
  const { root, write } = makeRepo();
  addMiscSkill(write);
  write(
    "README.md",
    `## Why These Skills Exist\n\nTry [scratch](./skills/misc/scratch/SKILL.md).\n\n## Reference\n\n${TDD}`,
  );
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /README\.md: links misc\/scratch, which is not a promoted skill/);
});

test("fails when the README has no Reference section", () => {
  const { root, write } = makeRepo();
  write("README.md", `## Skills\n\n${TDD}`);
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /README\.md ## Reference: missing engineering\/tdd/);
});
