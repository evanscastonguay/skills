// Small file helpers shared by build, validation, dist inspection and release.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/** Every file under dir, as "/"-separated paths relative to dir, sorted. */
export function listFiles(dir, rel = "") {
  return readdirSync(join(dir, rel)).flatMap((f) => {
    const r = rel ? `${rel}/${f}` : f;
    return statSync(join(dir, r)).isDirectory() ? listFiles(dir, r) : [r];
  }).sort();
}

/** Hex SHA-256 of a file's bytes. */
export const sha256File = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");
