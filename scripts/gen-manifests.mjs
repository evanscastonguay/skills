#!/usr/bin/env node
// Regenerate plugin.json, .claude-plugin/plugin.json and .claude-plugin/marketplace.json from package.json.
// --check: write nothing; exit 1 if any committed manifest is out of date.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { buildManifests, manifestDrift, readPackage, serialize } from "./lib/manifests.mjs";

const root = process.cwd();
if (process.argv.includes("--check")) {
  const stale = manifestDrift(root);
  for (const path of stale) console.error(`${path} is out of date; run npm run gen:manifests`);
  process.exit(stale.length ? 1 : 0);
}
for (const [path, manifest] of Object.entries(buildManifests(readPackage(root)))) {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), serialize(manifest));
  console.log(`wrote ${path}`);
}
