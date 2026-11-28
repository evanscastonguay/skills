#!/usr/bin/env node
// READ-ONLY. List what the old release.sh of evanscastonguay/agentic-problem-solving installed
// (copied skills, generated prompts/commands/workflows, global-rules blocks), warn about
// duplicate legacy + plugin installs, and print suggested removal commands. Deletes nothing.
//   node scripts/legacy-inventory.mjs [--home <dir>] [--json]
// See docs/migration.md.
import { homedir } from "node:os";
import { resolve } from "node:path";
import { formatReport, inventory } from "./lib/legacy.mjs";

const args = process.argv.slice(2);
let home = process.env.HOME || homedir();
let json = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--home" && args[i + 1]) home = args[++i];
  else if (args[i] === "--json") json = true;
  else {
    console.error("usage: node scripts/legacy-inventory.mjs [--home <dir>] [--json]");
    process.exit(2);
  }
}
const report = inventory(resolve(home));
process.stdout.write(json ? JSON.stringify(report, null, 2) + "\n" : formatReport(report));
