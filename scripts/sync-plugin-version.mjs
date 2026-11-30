#!/usr/bin/env node
// Installed plugins only update when .claude-plugin/plugin.json's version moves,
// and Changesets only bumps package.json. `npm run version` calls this after
// `changeset version` to carry the new version across.
// With `--check` nothing is written; a mismatch exits with status 1.
import { readFileSync, writeFileSync } from "node:fs";

const pluginFile = new URL("../.claude-plugin/plugin.json", import.meta.url);
const target = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;
const text = readFileSync(pluginFile, "utf8");
const current = JSON.parse(text).version;

if (current === target) {
  console.log(`plugin.json version is ${target} (already in sync)`);
} else if (process.argv.includes("--check")) {
  console.error(
    `plugin.json says ${current} but package.json says ${target}; run \`node scripts/sync-plugin-version.mjs\`.`,
  );
  process.exitCode = 1;
} else {
  // Swap only the version string, so the manifest's layout stays as written.
  const updated = text.replace(/("version"\s*:\s*)"[^"]*"/, (_, key) => `${key}"${target}"`);
  if (JSON.parse(updated).version !== target) {
    console.error("plugin.json has no top-level version string to update.");
    process.exit(1);
  }
  writeFileSync(pluginFile, updated);
  console.log(`plugin.json version ${current} -> ${target}`);
}
