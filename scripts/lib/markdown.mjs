// Shared file and Markdown rules for validate and build, so both agree on what ships and
// which links count.

const JUNK_NAMES = new Set(["Thumbs.db", "desktop.ini", "__pycache__", "node_modules", "__MACOSX"]);

/** True for one path segment (file or directory name) that is VCS/OS/editor/build junk and never ships. */
export const isJunk = (entry) => entry.startsWith(".") || entry.endsWith("~") || /\.(tmp|pyc)$/.test(entry) || JUNK_NAMES.has(entry);

/** True when any segment of a "/"-separated relative path is junk. */
export const isJunkPath = (rel) => rel.split("/").some(isJunk);

// Fenced code blocks (``` or ~~~, closed by the same fence) and inline code spans.
const CODE = /^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$|`[^`\n]*`/gm;
// [text](target) and ![alt](target), with optional <angle brackets> and "title".
const LINK = /(\]\(\s*<?)([^)\s>]+)(>?(?:\s+["'(][^)]*)?\))/g;

/** Map the prose parts of markdown (outside code) through fn; code parts are returned untouched. */
function mapProse(markdown, fn) {
  let out = "";
  let last = 0;
  for (const m of markdown.matchAll(CODE)) {
    out += fn(markdown.slice(last, m.index)) + m[0];
    last = m.index + m[0].length;
  }
  return out + fn(markdown.slice(last));
}

/** The markdown with fenced code blocks and inline code spans removed. */
export const proseOnly = (markdown) => markdown.replace(CODE, "");

/** Markdown link and image targets outside fenced code blocks and inline code spans. */
export function markdownLinks(markdown) {
  const targets = [];
  mapProse(markdown, (prose) => { for (const m of prose.matchAll(LINK)) targets.push(m[2]); return prose; });
  return targets;
}

/** Replace link targets outside code with fn(target); fn returns the new target. */
export function rewriteLinks(markdown, fn) {
  return mapProse(markdown, (prose) => prose.replace(LINK, (_, open, target, close) => open + fn(target) + close));
}

/** True for targets that are not relative paths: in-page anchors and scheme URLs (https:, mailto:, ...). */
export const isExternalOrAnchor = (target) => target.startsWith("#") || /^[a-z][a-z0-9+.-]*:/i.test(target);
