#!/usr/bin/env node
// Keeps each promoted plugin's two manifests in step (ADR 0003, ADR 0004).
//
// 1. Installed plugins only update when a manifest's version moves, and
//    Changesets only bumps package.json, so the version goes from package.json
//    into plugins/<group>/.claude-plugin/plugin.json.
// 2. plugins/<group>/plugin.json, the vendor-neutral Agent Plugins manifest
//    that Codex, Cursor, VS Code, Kiro and Goose read, takes its identity
//    fields from the Claude manifest. Its $schema and extensions (the OpenAI
//    listing) are written by hand and kept as they are.
//
// `npm run version` runs this after `changeset version`. With `--check` nothing
// is written; any drift exits with status 1.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const SCHEMA = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
// The Agent Plugins identity fields, in the order the manifest lists them.
const IDENTITY = ["name", "version", "description", "author", "homepage", "repository", "license", "keywords"];

const check = process.argv.includes("--check");
const repoFile = (path) => new URL(`../${path}`, import.meta.url);
const pkg = JSON.parse(readFileSync(repoFile("package.json"), "utf8"));

// Writes text to path, or under --check reports that path is stale.
function update(path, current, wanted, why) {
  if (current === wanted) {
    console.log(`${path} is in sync`);
  } else if (check) {
    console.error(`${path} ${why}; run \`node scripts/sync-manifests.mjs\`.`);
    process.exitCode = 1;
  } else {
    writeFileSync(repoFile(path), wanted);
    console.log(`${path} updated`);
  }
}

for (const group of pkg.config.promotedGroups) {
  const claudePath = `plugins/${group}/.claude-plugin/plugin.json`;
  const claudeText = readFileSync(repoFile(claudePath), "utf8");
  const claude = JSON.parse(claudeText);

  // Swap only the version string, so the Claude manifest's layout stays as written.
  const claudeWanted = claudeText.replace(/("version"\s*:\s*)"[^"]*"/, (_, key) => `${key}"${pkg.version}"`);
  if (JSON.parse(claudeWanted).version !== pkg.version) {
    console.error(`${claudePath} has no top-level version string to update.`);
    process.exit(1);
  }
  update(claudePath, claudeText, claudeWanted, `says ${claude.version} but package.json says ${pkg.version}`);

  const portablePath = `plugins/${group}/plugin.json`;
  const portableText = existsSync(repoFile(portablePath)) ? readFileSync(repoFile(portablePath), "utf8") : "";
  const portable = portableText ? JSON.parse(portableText) : {};
  const synced = { ...JSON.parse(claudeWanted) };
  const wanted = { $schema: SCHEMA };
  for (const key of IDENTITY) if (synced[key] !== undefined) wanted[key] = synced[key];
  if (portable.extensions !== undefined) wanted.extensions = portable.extensions;
  update(portablePath, portableText, `${JSON.stringify(wanted, null, 2)}\n`, `differs from ${claudePath}`);
}
