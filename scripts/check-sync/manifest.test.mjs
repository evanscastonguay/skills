import assert from "node:assert/strict";
import { test } from "node:test";
import { makeRepo, runCheck } from "./repo.mjs";

const manifest = (skills) => JSON.stringify({ name: "fixture", skills });

test("fails when a promoted skill is missing from plugin.json", () => {
  const { root, write } = makeRepo();
  write(".claude-plugin/plugin.json", manifest([]));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /\.claude-plugin\/plugin\.json skills: missing engineering\/tdd/);
});

test("fails when plugin.json lists a skill that is not promoted", () => {
  const { root, write } = makeRepo();
  write("skills/misc/scratch/SKILL.md", "---\nname: scratch\ndescription: Scratch.\n---\n\nBody.\n");
  write("skills/misc/scratch/agents/openai.yaml", 'interface:\n  display_name: "Scratch"\n');
  write(".claude-plugin/plugin.json", manifest(["./skills/engineering/tdd", "./skills/misc/scratch"]));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(
    result.stderr,
    /\.claude-plugin\/plugin\.json skills: lists misc\/scratch, which is not a promoted skill/,
  );
});
