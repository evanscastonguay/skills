#!/usr/bin/env node
// Builds the release files for apps that install by upload rather than from
// this repository (ADR 0004). For each promoted plugin, in dist/:
//
//   <plugin>-<version>.zip  the plugin folder, manifests at the zip root: a
//                           Claude plugin upload, the OpenAI directory,
//                           Microsoft Cowork
//   <skill>.zip             <skill>/SKILL.md and its files: claude.ai and Gemini
//                           single-skill uploads
//   <skill>-root.zip        SKILL.md at the zip root: Microsoft Copilot and
//                           Perplexity uploads
//
// Single-skill zips keep only the Agent Skills frontmatter fields, because
// claude.ai rejects an upload with any other key ("Unexpected key(s)"). The
// plugin zip drops the policy block from each agents/openai.yaml (#65).
// The zips are deterministic: fixed timestamps, files in sorted order.
//
// Usage: node scripts/build-assets.mjs [root] [outDir]
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateRawSync } from "node:zlib";

const root = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL("..", import.meta.url));
const outDir = process.argv[3] ? resolve(process.argv[3]) : join(root, "dist");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

// The frontmatter fields of the Agent Skills specification (agentskills.io).
const SPEC_FIELDS = new Set(["name", "description", "license", "compatibility", "metadata", "allowed-tools"]);
const OS_METADATA = new Set([".DS_Store", "Thumbs.db", "desktop.ini"]);

// Every file under dir, as paths relative to dir, sorted, symlinks skipped.
const filesUnder = (dir, prefix = "") =>
  readdirSync(join(dir, prefix), { withFileTypes: true })
    .flatMap((e) => {
      const path = prefix ? `${prefix}/${e.name}` : e.name;
      if (OS_METADATA.has(e.name)) return [];
      return e.isDirectory() ? filesUnder(dir, path) : e.isFile() ? [path] : [];
    })
    .sort();

// SKILL.md text with every top-level frontmatter key outside the spec removed,
// along with its indented or list continuation lines.
export function specFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return text;
  let keep = true;
  const lines = match[1].split(/\r?\n/).filter((line) => {
    const key = line.match(/^([A-Za-z0-9_-]+):/)?.[1];
    if (key !== undefined) keep = SPEC_FIELDS.has(key);
    return keep;
  });
  return `---\n${lines.join("\n")}\n---${text.slice(match[0].length)}`;
}

// agents/openai.yaml text without its top-level policy block. In ChatGPT a
// plugin's steps are picked by the model after the person mentions the plugin,
// so allow_implicit_invocation: false leaves them impossible to start (#65).
export function withoutPolicy(text) {
  let keep = true;
  const lines = text.replace(/\n$/, "").split("\n").filter((line) => {
    if (/^\S/.test(line)) keep = !line.startsWith("policy:");
    return keep;
  });
  return `${lines.join("\n")}\n`;
}

// A zip archive of entries [{ name, data }], deflated, dated 1980-01-01.
function zip(entries) {
  const DOS_DATE = (0 << 9) | (1 << 5) | 1;
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const { name, data } of entries) {
    const nameBytes = Buffer.from(name, "utf8");
    const body = deflateRawSync(data, { level: 9 });
    const crc = crc32(data);
    const header = (signature, size) => {
      const b = Buffer.alloc(size);
      b.writeUInt32LE(signature, 0);
      return b;
    };
    const local = header(0x04034b50, 30);
    local.writeUInt16LE(20, 4); // version needed
    local.writeUInt16LE(0x0800, 6); // UTF-8 names
    local.writeUInt16LE(8, 8); // deflate
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(DOS_DATE, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBytes.length, 26);
    locals.push(local, nameBytes, body);
    const central = header(0x02014b50, 46);
    central.writeUInt16LE(0x031e, 4); // made by: Unix, spec 3.0
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(DOS_DATE, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(body.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBytes.length, 28);
    central.writeUInt32LE((0o100644 << 16) >>> 0, 38); // regular file, rw-r--r--
    central.writeUInt32LE(offset, 42);
    centrals.push(central, nameBytes);
    offset += local.length + nameBytes.length + body.length;
  }
  const directory = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
const built = [];
const write = (name, entries) => {
  writeFileSync(join(outDir, name), zip(entries));
  built.push(name);
};

for (const group of pkg.config.promotedGroups) {
  const pluginDir = join(root, "plugins", group);
  write(
    `${group}-${pkg.version}.zip`,
    filesUnder(pluginDir).map((path) => {
      const data = readFileSync(join(pluginDir, path));
      return { name: path, data: path.endsWith("/agents/openai.yaml") ? Buffer.from(withoutPolicy(data.toString("utf8"))) : data };
    }),
  );
  for (const skill of readdirSync(join(pluginDir, "skills")).sort()) {
    const skillDir = join(pluginDir, "skills", skill);
    const files = filesUnder(skillDir).map((path) => {
      const data = readFileSync(join(skillDir, path));
      return { path, data: path === "SKILL.md" ? Buffer.from(specFrontmatter(data.toString("utf8"))) : data };
    });
    write(`${skill}.zip`, files.map(({ path, data }) => ({ name: `${skill}/${path}`, data })));
    write(`${skill}-root.zip`, files.map(({ path, data }) => ({ name: path, data })));
  }
}
console.log(`Built ${built.length} files in ${outDir}:\n${built.join("\n")}`);
