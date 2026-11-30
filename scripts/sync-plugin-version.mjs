#!/usr/bin/env node
// Installed plugins only update when .claude-plugin/plugin.json's version moves,
// and Changesets only bumps package.json. `npm run version` calls this after
// `changeset version` to carry the new version across.
// `--check` changes nothing and exits 1 when the two versions differ.
import { readFileSync, writeFileSync } from "node:fs";

const readJson = (url) => JSON.parse(readFileSync(url, "utf8"));
const pluginFile = new URL("../.claude-plugin/plugin.json", import.meta.url);

const target = readJson(new URL("../package.json", import.meta.url)).version;
const plugin = readJson(pluginFile);

if (plugin.version === target) {
  console.log(`plugin.json version is ${target} (already in sync)`);
} else if (process.argv.includes("--check")) {
  console.error(`plugin.json says ${plugin.version} but package.json says ${target}; run \`npm run version\`.`);
  process.exitCode = 1;
} else {
  const previous = plugin.version;
  plugin.version = target;
  writeFileSync(pluginFile, `${JSON.stringify(plugin, null, 2)}\n`);
  console.log(`plugin.json version ${previous} -> ${target}`);
}
