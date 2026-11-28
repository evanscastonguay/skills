import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EXPECTED_SKILLS, parseFrontmatter, loadCollection } from "../scripts/lib/skills.mjs";

test("parses single-line frontmatter and returns the body", () => {
  const { data, body } = parseFrontmatter('---\nname: tdd\ndescription: Use when testing.\nargument-hint: "What next?"\n---\n\n# Body\n');
  assert.deepEqual(data, { name: "tdd", description: "Use when testing.", "argument-hint": "What next?" });
  assert.equal(body, "\n# Body\n");
});

test("rejects missing frontmatter, duplicate keys and empty values", () => {
  assert.throws(() => parseFrontmatter("# no frontmatter"), /frontmatter/);
  assert.throws(() => parseFrontmatter("---\nname: a\nname: b\n---\n"), /duplicate key "name"/);
  assert.throws(() => parseFrontmatter("---\nname:\n---\n"), /empty value for "name"/);
  assert.throws(() => parseFrontmatter("---\nname: a\n  continued\n---\n"), /line 3/);
});

test("the shipped collection is exactly the eleven skills with their resources", () => {
  const skills = loadCollection(new URL("..", import.meta.url).pathname);
  assert.deepEqual(skills.map((s) => s.name), [...EXPECTED_SKILLS].sort());
  const files = Object.fromEntries(skills.map((s) => [s.name, s.files]));
  assert.deepEqual(files.fog, ["SKILL.md", "fog.py", "template.html"]);
  assert.deepEqual(files.tdd, ["SKILL.md", "deep-modules.md", "interface-design.md", "mocking.md", "refactoring.md", "tests.md"]);
  for (const s of skills) assert.equal(s.frontmatter.name, s.name);
});

test("loadCollection reports a directory whose name differs from its frontmatter", () => {
  const root = mkdtempSync(join(tmpdir(), "skills-"));
  mkdirSync(join(root, "skills", "a"), { recursive: true });
  writeFileSync(join(root, "skills", "a", "SKILL.md"), "---\nname: b\ndescription: d\n---\n");
  assert.throws(() => loadCollection(root), /skills\/a\/SKILL\.md: name "b" does not match directory "a"/);
});
