# Retire the editions and the custom build for the Reference repository's release lifecycle

Versions 0.1.0 and 0.1.1 shipped with a custom build: about 25 scripts and 10 test files that produced a chat edition (one pasteable Markdown file per skill), an upload ZIP per skill, a plugin ZIP, `SHA256SUMS` and a generated root Agent Plugins `plugin.json`, plus a release script that uploaded them as GitHub release assets. Thirteen process documents described the editions, install routes, migration from the old `release.sh`, and their verification.

We retire all of it and copy the Reference repository's lifecycle instead (see [ADR 0001](./0001-the-reference-repository-is-the-structural-default.md)):

- `package.json` is private and used only for tooling. Its version is the source of truth.
- Every user-visible change carries a changeset. The Release workflow opens a "chore: version skills" PR that bumps the version and writes `CHANGELOG.md`; merging it tags the release. `npm run version` also copies the version into `.claude-plugin/plugin.json` (`scripts/sync-plugin-version.mjs`), so installed plugins see the update.
- The Check workflow parses every skill's frontmatter on each push and PR (`scripts/check-frontmatter.mjs`).
- `scripts/link-skills.sh` symlinks every skill into the local skill folders for development.
- `claude plugin validate . --strict` runs after any manifest change.

Installs go through the plugin marketplace or the skills CLI only (wording in [the install block](../install-block.md)). Browser chat, upload and paste editions are out of scope. The v0.1.0 and v0.1.1 releases keep their assets, untouched; the next release is 0.2.0.

The custom suite tested the build it shipped with, so it goes with it. What still needs a test is what a user observes: which skills load, who can start them, and whether helper files work from an installed copy. The frontmatter check covers the first in CI; the one-time record below covers the rest.

## Verification record: end-to-end install, 2026-11-28

Claude Code 2.1.332, grouped layout with invocation flags, in a disposable configuration (`CLAUDE_CONFIG_DIR=$(mktemp -d)`); the real `~/.claude` was not used.

```
claude plugin marketplace add <local checkout>                -> added marketplace evanscastonguay, exit 0
claude plugin install evanscastonguay-skills@evanscastonguay  -> installed (scope: user), exit 0
claude plugin list --json  -> evanscastonguay-skills@evanscastonguay 0.1.1, enabled
claude plugin details evanscastonguay-skills@evanscastonguay
  -> Skills (11): fog, handoff, s1-explore, s2-clarify, s2-grill-me, s3-define, s4-solutions,
                  s5-plan, s6-implement, tdd, ubiquitous-language; Agents/Hooks/MCP/LSP (0)
```

- **Files.** The installed copy holds the 11 `SKILL.md` files at `skills/<group>/<name>/`, each with `agents/openai.yaml`; tdd's five reference pages; fog's `fog.py` and `template.html`; the three group `README.md` files, which do not load as skills.
- **Invocation.** `disable-model-invocation: true` is present in the installed s1 to s6, s2-grill-me and handoff, and absent from tdd, fog and ubiquitous-language. A headless session (`claude -p --output-format stream-json --verbose --max-turns 1`) listed all 11 as slash commands, while the model's own Skill tool list held only tdd, fog and ubiquitous-language from this plugin. That list is the model's report, not a harness API, but it matches the frontmatter.
- **Helpers.** From an unrelated temporary directory, `python3 -I <installPath>/skills/productivity/fog/fog.py render state.json fog.html` wrote the page (exit 0), and `extract` returned JSON equal to the input.
- **Caveat.** Installing from a local folder copies the whole working directory, untracked `node_modules/` included. Installing from GitHub copies only committed files, then Claude Code installs the root `package.json` dev dependencies into the plugin cache. The Reference repository's installed plugin carries the same `node_modules/`; the tooling package is harmless there.

Codex: every `agents/openai.yaml` matches the Reference repository's shapes (user-invoked: `interface` plus `policy.allow_implicit_invocation: false`; model-invoked: `interface` only). After the merge to main, codex-cli 0.163.0 with a disposable `CODEX_HOME` ran `codex plugin marketplace add evanscastonguay/skills` and `codex plugin add evanscastonguay-skills@evanscastonguay`: the installed copy holds exactly the 11 `SKILL.md` files at `skills/<group>/<name>/`, so Codex follows the explicit `skills` list into the group folders. The skills CLI (`npx skills@latest add evanscastonguay/skills --list`) also lists all 11. Codex model turns, and so whether `allow_implicit_invocation: false` holds at runtime, were not run.

## Verification record: install, update and remove from GitHub, 2026-11-28

Before the restructure, the 0.1.0 to 0.1.1 lifecycle was run from GitHub `evanscastonguay/skills` into disposable homes and projects:

| Client | Install 0.1.0 | Update to 0.1.1 | Remove |
| --- | --- | --- | --- |
| Claude Code 2.1.332 | `marketplace add` + `plugin install` | `marketplace update` + `plugin update`: "updated from 0.1.0 to 0.1.1" | `plugin uninstall`: gone from `plugin list`; cache folders stay until Claude Code cleans them up |
| codex-cli 0.163.0 | `marketplace add` + `plugin add` | `marketplace upgrade` alone moved it to 0.1.1 | `plugin remove`: cache folder deleted |
| skills CLI 1.9.1 (project) | `add evanscastonguay/skills -s '*' -a cursor` | `update`: up to date (no skill file changed in 0.1.1) | `remove --all`: `.agents/skills` empty |

Not tested: Cursor and the Codex IDE extension loading installed skills, Codex model turns, Copilot, Gemini CLI, and Claude.ai or ChatGPT uploads.
