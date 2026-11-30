import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { MARKETPLACES, makeRepo, runCheck } from "./repo.mjs";

// The Claude and Cursor marketplaces follow the same rule: one entry per
// plugin folder, under the plugin's name.
for (const marketplace of MARKETPLACES) {
  test(`fails when ${marketplace} is missing`, (t) => {
    const { root } = makeRepo(t);
    rmSync(join(root, marketplace));
    const result = runCheck(root);
    assert.equal(result.status, 1);
    assert.ok(result.stderr.includes(`${marketplace}: missing`), result.stderr);
  });

  test(`fails when ${marketplace} names the plugin differently`, (t) => {
    const { root, write } = makeRepo(t);
    write(marketplace, JSON.stringify({ name: "fixture", plugins: [{ name: "renamed", source: "./plugins/problem-solving" }] }));
    const result = runCheck(root);
    assert.equal(result.status, 1);
    assert.ok(result.stderr.includes(`${marketplace}: the entry for ./plugins/problem-solving is named renamed`), result.stderr);
  });
}
