import assert from "node:assert/strict";
import { mkdirSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { ICON, MANIFEST, PLUGIN, PORTABLE, makeRepo, pngHeader, portableManifest, runCheck } from "./repo.mjs";

// Each file the plugin directory rejects or holds, and the failure it gives.
const REJECTED = {
  "a package file": ["package.json", "{}", /package tooling in the plugin/],
  "a lockfile": ["package-lock.json", "{}", /package tooling in the plugin/],
  "a nested lockfile": ["skills/sample/yarn.lock", "", /skills\/sample\/yarn\.lock: package tooling in the plugin/],
  "a .DS_Store": [".DS_Store", "", /\.DS_Store: an OS metadata file in the plugin/],
};

for (const [label, [path, content, message]] of Object.entries(REJECTED)) {
  test(`fails on ${label} in the plugin folder`, (t) => {
    const { root, write } = makeRepo(t);
    write(`${PLUGIN}/${path}`, content);
    const result = runCheck(root);
    assert.equal(result.status, 1);
    assert.match(result.stderr, message);
  });
}

test("fails on node_modules in the plugin folder", (t) => {
  const { root } = makeRepo(t);
  mkdirSync(join(root, PLUGIN, "node_modules"));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /node_modules: package tooling in the plugin/);
});

test("fails on a symlink in the plugin folder", (t) => {
  const { root } = makeRepo(t);
  symlinkSync("../../AGENTS.md", join(root, PLUGIN, "AGENTS.md"));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /plugins\/problem-solving\/AGENTS\.md: a symlink in the plugin/);
});

test("package tooling at the repository root is allowed", (t) => {
  const { root, write } = makeRepo(t);
  write("package-lock.json", "{}");
  mkdirSync(join(root, "node_modules"));
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});

test("fails when the plugin has no icon", (t) => {
  const { root } = makeRepo(t);
  rmSync(join(root, ICON));
  const result = runCheck(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /icon\.png: missing; the plugin directory needs a square PNG icon/);
});

const BAD_ICONS = {
  "a non-square icon": [pngHeader(1024, 512), /1024x512 is not square/],
  "an icon under 512 px": [pngHeader(256, 256), /256 px is outside 512 to 2048 px/],
  "an icon over 2048 px": [pngHeader(4096, 4096), /4096 px is outside 512 to 2048 px/],
  "a non-PNG icon": [Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>"), /icon\.png: not a PNG/],
};

for (const [label, [content, message]] of Object.entries(BAD_ICONS)) {
  test(`fails on ${label}`, (t) => {
    const { root, write } = makeRepo(t);
    write(ICON, content);
    const result = runCheck(root);
    assert.equal(result.status, 1);
    assert.match(result.stderr, message);
  });
}

test("reads the icon from the icon field of plugin.json", (t) => {
  const { root, write } = makeRepo(t);
  rmSync(join(root, ICON));
  write(`${PLUGIN}/assets/logo.png`, pngHeader(512, 512));
  write(MANIFEST, JSON.stringify({ name: "problem-solving", icon: "./assets/logo.png", skills: ["./skills/sample"] }));
  const portable = portableManifest("problem-solving");
  portable.extensions["com.openai"].interface.logo = "./assets/logo.png";
  write(PORTABLE, JSON.stringify(portable));
  const result = runCheck(root);
  assert.equal(result.status, 0, result.stderr);
});
