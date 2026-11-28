import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as zlib from "node:zlib";
import { crc32 } from "../scripts/lib/zip.mjs";

test("crc32 matches the standard check values", () => {
  assert.equal(crc32(Buffer.from("")), 0);
  assert.equal(crc32(Buffer.from("123456789")), 0xcbf43926);
  assert.equal(crc32(Buffer.from("The quick brown fox jumps over the lazy dog")), 0x414fa339);
});

test("crc32 agrees with zlib.crc32 where the runtime has it", { skip: typeof zlib.crc32 !== "function" }, () => {
  const samples = [Buffer.alloc(1000, 0xff), Buffer.from([0, 1, 2, 3, 250, 251]), Buffer.from("é ü 漢字\n".repeat(50))];
  for (const b of samples) assert.equal(crc32(b), zlib.crc32(b));
});

test("zip.mjs runs on every Node version package.json allows (no zlib.crc32, Node >=22.2 only)", () => {
  const src = readFileSync(new URL("../scripts/lib/zip.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(src, /import\s*\{[^}]*\bcrc32\b[^}]*\}\s*from\s*"node:zlib"/);
});
