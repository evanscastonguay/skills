# A self-contained problem-solving collection

This repository ships one thing: the six-step problem-solving method (`s1-explore` to `s6-implement`) and its step variants (today `s2-interview`). Every shipped skill is written here and works on its own. No skill names another collection, calls a skill this repository does not ship, or assumes one is installed, and no file is copied from another repository.

## Context

Earlier releases carried more. 0.1.0 and 0.1.1 shipped a custom build (about 25 scripts and 10 test files) that produced chat editions, per-skill upload ZIPs, a plugin ZIP and `SHA256SUMS` as release assets, alongside supporting skills (`tdd`, `handoff`, `ubiquitous-language`, `fog`) that were not part of the method. 0.2.0 retired the build and the supporting skills, keeping archived docs pages for the removed skills. 0.3.0 deleted those pages and removed the last borrowed material: a step-2 skill and three tooling files that had been adapted from another public skills repository, with a third-party notice to match. They were rewritten here, and the notice went with them. The v0.1.x and v0.2.0 releases keep their files and notices, untouched.

## Decision

- **Scope.** A skill belongs here only if it is a step of the method or a variant of one (a **Step variant**). A general-purpose skill lives elsewhere.
- **Self-contained skills.** A step does its own work. `s6-implement` runs its test-first loop itself rather than calling a testing skill.
- **Layout.** Skills sit in group folders, `skills/<group>/<name>/SKILL.md`, each with `agents/openai.yaml` for Codex. `problem-solving/` is the only promoted group. `.claude-plugin/plugin.json` lists every promoted skill path explicitly, and `.claude-plugin/marketplace.json` is the repo's own marketplace.
- **Release lifecycle.** `package.json` is private, used only for tooling, and holds the version. Every user-visible change carries a changeset; the Release workflow opens a "chore: version skills" PR, and merging it tags the release. `npm run version` copies the version into `plugin.json` (`scripts/sync-plugin-version.mjs`), because installed plugins only update when that field moves.
- **Installs.** Plugin marketplace (Claude Code, Codex) or the skills CLI only, worded as in [the install block](../install-block.md). No chat, upload or paste editions.
- **Enforced, not just written.** The structural rules in `AGENTS.md` were once prose only and were missed in review. `npm run check` now runs in CI: `scripts/check-sync.mjs` covers the listings, manifest, docs pages, invocation pairing, frontmatter and the `CLAUDE.md` link (one test file per rule under `scripts/check-sync/`), and `scripts/sync-plugin-version.mjs --check` covers the plugin version. The promoted groups are listed once, in `package.json` (`config.promotedGroups`).
- **Removed means deleted.** A removed skill loses its folder, its listings and its docs page in the same change, and its changeset says what replaces it, if anything. The docs are read on GitHub, where Git history keeps the old page.

## Findings

### A regular root `CLAUDE.md` fails strict validation (true)

Verified on Claude Code 2.1.332, 2026-11-28, and again on 2026-11-30: a regular file `CLAUDE.md` at the plugin root gives the warning "CLAUDE.md at the plugin root is not loaded as project context", and `claude plugin validate --strict` fails (exit 1). A `CLAUDE.md` that is a symlink is not flagged, and neither is `AGENTS.md`. So the rules live in `AGENTS.md`, and `CLAUDE.md` is a symlink to it. If a later version flags symlinks too, revisit this.

### An explicit `skills` list does not break Cursor (does not apply)

Cursor's [plugins reference](https://cursor.com/docs/reference/plugins) (read 2026-11-28) says a manifest `skills` field replaces folder discovery, but Cursor reads `.cursor-plugin/plugin.json` or a root `plugin.json`, not `.claude-plugin/plugin.json`. And a list that names every skill gives the same set whether it replaces or adds. Cursor installs through the skills CLI, which copies skill folders flat, so the group folders do not matter to it.

## Verification records

### Install, update and remove from GitHub, 2026-11-28

The 0.1.0 to 0.1.1 lifecycle, run from GitHub `evanscastonguay/skills` into disposable homes and projects:

| Client | Install 0.1.0 | Update to 0.1.1 | Remove |
| --- | --- | --- | --- |
| Claude Code 2.1.332 | `marketplace add` + `plugin install` | `marketplace update` + `plugin update`: "updated from 0.1.0 to 0.1.1" | `plugin uninstall`: gone from `plugin list`; cache folders stay until Claude Code cleans them up |
| codex-cli 0.163.0 | `marketplace add` + `plugin add` | `marketplace upgrade` alone moved it to 0.1.1 | `plugin remove`: cache folder deleted |
| skills CLI 1.9.1 (project) | `add evanscastonguay/skills -s '*' -a cursor` | `update`: up to date (no skill file changed in 0.1.1) | `remove --all`: `.agents/skills` empty |

### Grouped layout and invocation flags, 2026-11-28

On the grouped layout, Claude Code 2.1.332 (disposable `CLAUDE_CONFIG_DIR`) and codex-cli 0.163.0 (disposable `CODEX_HOME`, installed from GitHub) both installed exactly the skills listed in `plugin.json`, at `skills/<group>/<name>/`; the skills CLI listed the same set. In a headless Claude Code session every skill appeared as a slash command, while the model's own skill list held only the skills without `disable-model-invocation: true`. Installing from GitHub copies only committed files, then Claude Code installs the root `package.json` dev dependencies into the plugin cache; this is harmless.

Not tested: Cursor and the Codex IDE extension loading installed skills, Codex model turns (so whether `allow_implicit_invocation: false` holds at runtime), Copilot, Gemini CLI, and Claude.ai or ChatGPT uploads.
