#!/usr/bin/env node
// Validate the collection in the current directory: inventory, skill metadata, bundled-resource
// containment, stray files and manifest consistency. Exit 1 with one line per problem.
import { EXPECTED_SKILLS } from "./lib/skills.mjs";
import { longDescriptions, SHORT_DESCRIPTION, validateRepo } from "./lib/validate.mjs";

const errors = validateRepo(process.cwd());
if (errors.length) {
  for (const e of errors) console.error(e);
  console.error(`\n${errors.length} problem(s) found`);
  process.exit(1);
}
console.log(`${EXPECTED_SKILLS.length} skills valid; manifests match package.json`);
const long = longDescriptions(process.cwd());
if (long.length) {
  console.log(`Note: ${long.length} descriptions are over ${SHORT_DESCRIPTION} characters, the limit one Claude.ai page gives for skill uploads (docs/editions.md):`);
  for (const d of long) console.log(`  - ${d.name} (${d.length})`);
}
