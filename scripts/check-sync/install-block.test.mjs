import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { makeRepo, runCheck } from "./repo.mjs";

const block = (attributes, body) => `<copy-to-readme${attributes}>\n\n${body}\n\n</copy-to-readme>\n`;

test("passes when the README holds each install block word for word", (t) => {
  const { root, write } = makeRepo(t);
  write(".agents/install-block.md", block(' id="claude-code"', "Run `install` now."));
  write("README.md", `Intro.\n\nRun \`install\` now.\n\n${readFileSync(join(root, "README.md"), "utf8")}`);
  assert.equal(runCheck(root).status, 0);
});

test("fails naming the block when the README's copy differs", (t) => {
  const { root, write } = makeRepo(t);
  write(".agents/install-block.md", block(' id="claude-code"', "Run `install` now."));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.ok(result.stderr.includes('README.md: the "claude-code" install block differs from .agents/install-block.md'), result.stderr);
});

test("a block marked optional need not appear in the README", (t) => {
  const { root, write } = makeRepo(t);
  write(".agents/install-block.md", block(' id="one-skill" optional', "Run `add one` now."));
  assert.equal(runCheck(root).status, 0);
});
