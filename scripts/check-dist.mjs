#!/usr/bin/env node
// Inspect dist/ (from npm run build) in the current directory before release: expected artifacts,
// SHA256SUMS, safe ZIP entries and the package.json version everywhere. Exit 1 with one line per problem.
import { join } from "node:path";
import { inspectDist } from "./lib/dist-check.mjs";
import { readPackage } from "./lib/manifests.mjs";

const root = process.cwd();
const problems = inspectDist(join(root, "dist"), readPackage(root));
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log("dist/ is complete, checksummed, safe and versioned");
