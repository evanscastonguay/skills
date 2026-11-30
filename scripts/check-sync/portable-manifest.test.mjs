import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { PORTABLE, makeRepo, portableManifest, runCheck } from "./repo.mjs";

// Writes the fixture's portable manifest after change(manifest, listing).
function withPortable(write, change) {
  const manifest = portableManifest("problem-solving");
  change(manifest, manifest.extensions["com.openai"].interface);
  write(PORTABLE, JSON.stringify(manifest));
}

const fails = (t, change, message) => {
  const { root, write } = makeRepo(t);
  withPortable(write, change);
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.ok(result.stderr.includes(message), result.stderr);
};

test("fails when the plugin has no portable plugin.json", (t) => {
  const { root } = makeRepo(t);
  rmSync(join(root, PORTABLE));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.ok(result.stderr.includes(`${PORTABLE}: missing`), result.stderr);
});

test("fails on a wrong $schema", (t) => fails(t, (m) => (m.$schema = "https://example.com/schema.json"), "$schema must be"));

test("fails on a name that differs from the Claude manifest", (t) => fails(t, (m) => (m.name = "other"), "name other differs"));

test("fails on a field outside the closed Agent Plugins schema", (t) => fails(t, (m) => (m.skills = ["./skills/sample"]), "skills is not an Agent Plugins field"));

test("fails without the OpenAI listing", (t) => fails(t, (m) => delete m.extensions, 'missing extensions["com.openai"].interface'));

test("fails on a display name over 30 characters", (t) =>
  fails(t, (_, l) => (l.displayName = "A display name that is far too long"), "displayName is 35 characters, over 30"));

test("fails on a short description over 30 characters", (t) =>
  fails(t, (_, l) => (l.shortDescription = "x".repeat(31)), "shortDescription is 31 characters, over 30"));

test("fails on a missing developer name", (t) => fails(t, (_, l) => delete l.developerName, "the OpenAI listing needs developerName"));

test("fails on more than three default prompts", (t) =>
  fails(t, (_, l) => (l.defaultPrompt = ["a", "b", "c", "d"]), "up to 3 defaultPrompt entries"));

test("fails on a logo that is not in the plugin", (t) => fails(t, (_, l) => (l.logo = "./missing.png"), "logo must point at a file in the plugin"));
