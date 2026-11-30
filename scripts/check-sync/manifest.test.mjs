import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { MANIFEST, makeRepo, runCheck } from "./repo.mjs";

const manifest = (skills, name = "problem-solving") => JSON.stringify({ name, skills });
const marketplace = (plugins) => JSON.stringify({ name: "fixture", plugins });

test("fails when a promoted skill is missing from plugin.json", (t) => {
  const { root, write } = makeRepo(t);
  write(MANIFEST, manifest([]));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.ok(result.stderr.includes(`${MANIFEST} skills: missing problem-solving/sample`), result.stderr);
});

test("fails when plugin.json lists a skill that is not in the plugin", (t) => {
  const { root, write } = makeRepo(t);
  write(MANIFEST, manifest(["./skills/sample", "./skills/gone"]));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.ok(result.stderr.includes(`${MANIFEST} skills: lists problem-solving/gone, which is not a skill in this plugin`), result.stderr);
});

for (const entry of ["skills/sample", "./skills/sample/SKILL.md", "./skills/problem-solving/sample", "../../skills/misc/draft"]) {
  test(`fails naming the malformed plugin.json entry ${entry}`, (t) => {
    const { root, write } = makeRepo(t);
    write(MANIFEST, manifest([entry]));
    const result = runCheck(root);
    assert.equal(result.status, 1);
    assert.ok(result.stderr.includes(`${MANIFEST} skills: malformed entry "${entry}"`), result.stderr);
  });
}

test("fails when the plugin has no plugin.json", (t) => {
  const { root } = makeRepo(t);
  rmSync(join(root, MANIFEST));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.ok(result.stderr.includes(`${MANIFEST}: missing`), result.stderr);
});

test("fails when a promoted skill sits in the root skills folder instead of its plugin", (t) => {
  const { root, write } = makeRepo(t);
  write("skills/problem-solving/stray/SKILL.md", "---\nname: stray\ndescription: stray.\n---\n");
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /skills\/problem-solving\/stray: a promoted skill belongs in plugins\/problem-solving\/skills\/stray/);
});

test("fails when the marketplace has no entry for the plugin folder", (t) => {
  const { root, write } = makeRepo(t);
  write(".claude-plugin/marketplace.json", marketplace([]));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /marketplace\.json: no plugin entry with source \.\/plugins\/problem-solving/);
});

test("fails when the marketplace entry name differs from plugin.json", (t) => {
  const { root, write } = makeRepo(t);
  write(".claude-plugin/marketplace.json", marketplace([{ name: "old-name", source: "./plugins/problem-solving" }]));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /is named old-name, but its plugin\.json says problem-solving/);
});

test("fails when the marketplace points at the repository root", (t) => {
  const { root, write } = makeRepo(t);
  write(
    ".claude-plugin/marketplace.json",
    marketplace([
      { name: "problem-solving", source: "./plugins/problem-solving" },
      { name: "everything", source: "./" },
    ]),
  );
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /marketplace\.json: lists source "\.\/", which is not a promoted plugin folder/);
});

test("a marketplace source written without ./ or with a trailing slash passes", (t) => {
  const { root, write } = makeRepo(t);
  write(".claude-plugin/marketplace.json", marketplace([{ name: "problem-solving", source: "plugins/problem-solving/" }]));
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});
