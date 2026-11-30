#!/usr/bin/env node
// Installed plugins only update when a plugin's plugin.json version moves, and
// Changesets only bumps package.json. `npm run version` calls this after
// `changeset version` to carry the new version into the manifest of every
// promoted plugin, plugins/<group>/.claude-plugin/plugin.json (ADR 0003).
// With `--check` nothing is written; a mismatch exits with status 1.
import { readFileSync, writeFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const target = pkg.version;

for (const group of pkg.config.promotedGroups) {
  const label = `plugins/${group}/.claude-plugin/plugin.json`;
  const pluginFile = new URL(`../${label}`, import.meta.url);
  const text = readFileSync(pluginFile, "utf8");
  const current = JSON.parse(text).version;

  if (current === target) {
    console.log(`${label} version is ${target} (already in sync)`);
  } else if (process.argv.includes("--check")) {
    console.error(`${label} says ${current} but package.json says ${target}; run \`node scripts/sync-plugin-version.mjs\`.`);
    process.exitCode = 1;
  } else {
    // Swap only the version string, so the manifest's layout stays as written.
    const updated = text.replace(/("version"\s*:\s*)"[^"]*"/, (_, key) => `${key}"${target}"`);
    if (JSON.parse(updated).version !== target) {
      console.error(`${label} has no top-level version string to update.`);
      process.exit(1);
    }
    writeFileSync(pluginFile, updated);
    console.log(`${label} version ${current} -> ${target}`);
  }
}
