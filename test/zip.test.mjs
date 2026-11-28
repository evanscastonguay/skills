import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { writeZip, listZip, readZip } from "../scripts/lib/zip.mjs";

const tmp = () => mkdtempSync(join(tmpdir(), "zip-"));

test("listZip returns sorted entries with sizes and unix modes", () => {
  const path = join(tmp(), "a.zip");
  writeZip(path, [
    { name: "b/run.py", data: Buffer.from("print(1)\n"), mode: 0o755 },
    { name: "a/SKILL.md", data: Buffer.from("x".repeat(500)) },
  ]);
  const entries = listZip(path);
  assert.deepEqual(entries.map((e) => e.name), ["a/SKILL.md", "b/run.py"]);
  assert.equal(entries[0].size, 500);
  assert.ok(entries[0].compressedSize < 500, "compressible text is deflated");
  assert.equal(entries[0].mode, 0o644);
  assert.equal(entries[1].mode, 0o755);
});

test("readZip round-trips contents and the system unzip agrees", () => {
  const path = join(tmp(), "a.zip");
  const files = { "dir/one.md": "# one\n", "dir/two.html": "<p>" + "two ".repeat(100) + "</p>\n" };
  writeZip(path, Object.entries(files).map(([name, s]) => ({ name, data: Buffer.from(s) })));
  const back = Object.fromEntries([...readZip(path)].map(([n, b]) => [n, b.toString()]));
  assert.deepEqual(back, files);
  const out = execFileSync("unzip", ["-p", path, "dir/two.html"]).toString();
  assert.equal(out, files["dir/two.html"]);
  execFileSync("unzip", ["-tq", path]);
});

test("identical input gives byte-identical archives", () => {
  const dir = tmp();
  const entries = [{ name: "z.txt", data: Buffer.from("z") }, { name: "a.txt", data: Buffer.from("a") }];
  writeZip(join(dir, "1.zip"), entries);
  writeZip(join(dir, "2.zip"), [...entries].reverse());
  assert.ok(readFileSync(join(dir, "1.zip")).equals(readFileSync(join(dir, "2.zip"))));
});

test("rejects unsafe and duplicate entry names", () => {
  const path = join(tmp(), "bad.zip");
  for (const name of ["/abs.txt", "../up.txt", "a/../../b", "a\\b", ""]) {
    assert.throws(() => writeZip(path, [{ name, data: Buffer.from("") }]), /unsafe zip entry/);
  }
  assert.throws(() => writeZip(path, [{ name: "a", data: Buffer.from("") }, { name: "a", data: Buffer.from("") }]), /duplicate/);
});
