import assert from "node:assert/strict";
import { test } from "node:test";
import { makeRepo, runCheck } from "./repo.mjs";

const manifest = (skills) => JSON.stringify({ name: "fixture", skills });

test("fails when a promoted skill is missing from plugin.json", (t) => {
  const { root, write } = makeRepo(t);
  write(".claude-plugin/plugin.json", manifest([]));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /\.claude-plugin\/plugin\.json skills: missing problem-solving\/sample/);
});

test("fails when plugin.json lists a skill that is not promoted", (t) => {
  const { root, write, addSkill } = makeRepo(t);
  addSkill("misc", "scratch");
  write(".claude-plugin/plugin.json", manifest(["./skills/problem-solving/sample", "./skills/misc/scratch"]));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(
    result.stderr,
    /\.claude-plugin\/plugin\.json skills: lists misc\/scratch, which is not a promoted skill/,
  );
});

for (const entry of ["skills/problem-solving/sample", "./skills/problem-solving/sample/SKILL.md", "./problem-solving/sample"]) {
  test(`fails naming the malformed plugin.json entry ${entry}`, (t) => {
    const { root, write } = makeRepo(t);
    write(".claude-plugin/plugin.json", manifest([entry]));
    const result = runCheck(root);
    assert.equal(result.status, 1);
    assert.ok(
      result.stderr.includes(`.claude-plugin/plugin.json skills: malformed entry "${entry}"`),
      result.stderr,
    );
  });
}
