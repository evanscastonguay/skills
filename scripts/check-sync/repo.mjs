// Test harness for scripts/check-sync.mjs. Convention: one test file per sync
// rule, named scripts/check-sync/<rule>.test.mjs, each building a valid tree with
// makeRepo() and breaking it in one way before calling runCheck().
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../check-sync.mjs", import.meta.url));

// Path of the real repository root.
export const repoRoot = fileURLToPath(new URL("../..", import.meta.url));

// Builds a minimal repo tree that passes the sync check: one promoted skill
// (engineering/tdd), listed everywhere it must be, and CLAUDE.md linking to
// AGENTS.md. Returns the root path and a write(path, content) helper.
export function makeRepo() {
  const root = mkdtempSync(join(tmpdir(), "check-sync-"));
  const write = (path, content) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  };
  write("AGENTS.md", "Rules.\n");
  symlinkSync("AGENTS.md", join(root, "CLAUDE.md"));
  write(
    ".claude-plugin/plugin.json",
    JSON.stringify({ name: "fixture", skills: ["./skills/engineering/tdd"] }, null, 2),
  );
  write("README.md", "## Reference\n\n- [tdd](./skills/engineering/tdd/SKILL.md): test first.\n");
  write("skills/engineering/README.md", "- [tdd](./tdd/SKILL.md): test first.\n");
  write("skills/engineering/tdd/SKILL.md", "---\nname: tdd\ndescription: Test first.\n---\n\nBody.\n");
  write("skills/engineering/tdd/agents/openai.yaml", 'interface:\n  display_name: "TDD"\n');
  write("docs/engineering/tdd.md", "# tdd\n");
  return { root, write };
}

// Runs the sync check against root. Returns { status, stdout, stderr }.
export function runCheck(root) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [script, root], { encoding: "utf8" });
  return { status, stdout, stderr };
}
