// Plugin and marketplace manifests, derived from package.json (the single metadata and version source).
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const MARKETPLACE_NAME = "evanscastonguay";
export const AGENT_PLUGINS_SCHEMA = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
const PLUGIN_NAME = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/;

/** Return { relativePath: manifestObject } for every generated manifest. */
export function buildManifests(pkg) {
  if (!PLUGIN_NAME.test(pkg.name ?? "")) throw new Error(`package name "${pkg.name}" must be a lowercase plugin identifier (letters, digits, dots, hyphens)`);
  const plugin = {
    name: pkg.name,
    version: pkg.version,
    description: pkg.description,
    author: pkg.author,
    homepage: pkg.homepage,
    repository: typeof pkg.repository === "string" ? pkg.repository : pkg.repository?.url,
    license: pkg.license,
  };
  return {
    "plugin.json": { $schema: AGENT_PLUGINS_SCHEMA, ...plugin },
    ".claude-plugin/plugin.json": plugin,
    ".claude-plugin/marketplace.json": {
      name: MARKETPLACE_NAME,
      owner: pkg.author,
      description: pkg.description,
      plugins: [{ name: pkg.name, source: "./", description: pkg.description }],
    },
  };
}

export const serialize = (manifest) => JSON.stringify(manifest, null, 2) + "\n";

/** Collection identity used in every edition: { id, version, repoUrl (https, no .git), homepage }. */
export function collectionIdentity(pkg) {
  const raw = (typeof pkg.repository === "string" ? pkg.repository : pkg.repository?.url) ?? pkg.homepage;
  if (!pkg.name || !pkg.version || !raw) throw new Error("package.json needs name, version and repository.url (or homepage)");
  const repoUrl = raw.replace(/^git\+/, "").replace(/\.git$/, "").replace(/\/+$/, "");
  return { id: pkg.name, version: pkg.version, repoUrl, homepage: pkg.homepage ?? repoUrl };
}

export const readPackage = (root) => JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

/** Sorted relative paths of committed manifests that differ from what package.json generates. */
export function manifestDrift(root) {
  return Object.entries(buildManifests(readPackage(root)))
    .filter(([path, manifest]) => {
      try { return readFileSync(join(root, path), "utf8") !== serialize(manifest); } catch { return true; }
    })
    .map(([path]) => path)
    .sort();
}
