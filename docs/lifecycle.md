# Install, update and remove

Each route below gets the same skills. Use one route per agent; [install.md](install.md) has the install details and scopes, and [migration.md](migration.md) covers copies left by the old `release.sh` of agentic-problem-solving.

Every release is tagged `v<version>` on GitHub, and its notes come from [CHANGELOG.md](../CHANGELOG.md). A **Managed install** can be updated from its source. A **Snapshot install** never updates; you replace it by hand.

| Route | Kind | Update | Remove |
| --- | --- | --- | --- |
| Claude Code plugin | Managed | `claude plugin marketplace update evanscastonguay`, then `claude plugin update evanscastonguay-skills@evanscastonguay`, then restart | `claude plugin uninstall evanscastonguay-skills@evanscastonguay`, then `claude plugin marketplace remove evanscastonguay` |
| Codex plugin | Managed | `codex plugin marketplace upgrade evanscastonguay` | `codex plugin remove evanscastonguay-skills@evanscastonguay`, then `codex plugin marketplace remove evanscastonguay` |
| Editable skills (skills CLI) | Managed copies you may edit | `npx skills@latest update` (project) or `npx skills@latest update -g` (user) | `npx skills@latest remove <name>` or `remove -s '*'`, with `-g` for user scope |
| Manual copy of `skills/<group>/<name>/` | Snapshot | Copy the folder again from a newer tag | Delete the folder |
| Upload bundle, Plugin ZIP or Chat edition | Snapshot | Not possible; upload or paste the newer release asset | Delete it in the client, or remove the pasted text |

## Claude Code plugin

- `claude plugin marketplace update [name]` refreshes the marketplace from GitHub; with no name it refreshes all of them. `claude plugin update <plugin>` then installs the newer version, and it takes effect after a restart. Inside a session, use `/plugin` and then Marketplaces.
- **Auto-update is off by default for third-party marketplaces** such as this one. Claude Code updates the official marketplaces by itself, but not this one. To turn auto-update on, open `/plugin` and then the Marketplaces tab. Source: [Claude Code docs, Install plugins](https://code.claude.com/docs/en/plugins/install.md).
- The installed version is the `version` in the plugin manifest. A new release changes it, so `claude plugin list` shows which version you have.
- Uninstalling leaves the old cache folder under `~/.claude/plugins/cache/` with an `.orphaned_at` marker. Claude Code no longer loads it. If you installed with `--scope project` or `--scope local`, pass the same scope to `uninstall`.

## Codex plugin

- `codex plugin marketplace upgrade [name]` refreshes a marketplace that was added from Git (`owner/repo` or a Git URL). With no name it refreshes every Git marketplace. A marketplace added from a local path cannot be upgraded; Codex answers "is not configured as a Git marketplace".
- Check the result with `codex plugin list`, which shows the installed version. In testing (codex-cli 0.163.0, 0.1.0 → 0.1.1), `codex plugin marketplace upgrade evanscastonguay` alone moved the installed plugin to the new version and replaced its cache. If the version still has not changed, run `codex plugin add evanscastonguay-skills@evanscastonguay` again.
- `codex plugin remove` deletes the plugin's cache. `codex plugin marketplace remove` deletes the marketplace entry from `~/.codex/config.toml`.

## Editable skills (skills CLI)

- Scope follows `-g`: without it, the command acts on the current project (`.agents/skills/`, `skills-lock.json`); with it, on your user folders. Use the same scope for `update` and `remove` as you used for `add`.
- `npx skills@latest update` re-fetches skills that were installed from GitHub and overwrites local edits, so commit or copy your edits first. It compares skill-file hashes, so a release that changes only docs or tooling (as v0.1.1 did) reports "All project skills are up to date". Skills added from a local path are not tracked for updates.
- `npx skills@latest remove <name>` removes the copy, its agent links (such as `.claude/skills/<name>`) and its `skills-lock.json` entry. `-s '*'` removes all of them.

## Manual copies

If you copied `skills/<group>/<name>/` into a skills folder yourself, nothing tracks that copy. To update it, replace the folder with the one from a newer tag (`https://github.com/evanscastonguay/skills/tree/v<version>/skills/<group>/<name>`; tags before v0.2.0 use `skills/<name>`). To remove it, delete the folder.

## Uploaded and pasted snapshots

Upload bundles, Plugin ZIPs and chat editions are **Snapshot installs**. They carry their version and source commit in `EDITION.txt` or in the chat edition header. Nothing in them checks for updates. To update one, download the newer asset from the [releases page](https://github.com/evanscastonguay/skills/releases), remove the old upload (or pasted text), and upload or paste the new one. Check a download with `shasum -a 256 -c SHA256SUMS --ignore-missing` in the folder that holds the assets and the release's `SHA256SUMS`.

An exception is a plugin added to a Claude.ai account from a GitHub marketplace, not as an uploaded file. That one is managed: use "Check for updates", or turn on "Sync automatically" for that marketplace ([Claude plugins overview](https://claude.com/docs/plugins/overview)).

## Tested lifecycle

Tested on 2026-11-28 with installs from GitHub `evanscastonguay/skills` into disposable homes and projects. Your own config files were left unchanged.

| Client | Install 0.1.0 | Update to 0.1.1 | Remove |
| --- | --- | --- | --- |
| Claude Code 2.1.332 | `marketplace add` + `plugin install` | `marketplace update` + `plugin update`: "updated from 0.1.0 to 0.1.1" | `plugin uninstall`: removed from `plugin list`. The 0.1.0 and 0.1.1 cache folders stay until Claude Code cleans them up |
| codex-cli 0.163.0 | `marketplace add` + `plugin add` | `marketplace upgrade` alone moved it to 0.1.1 | `plugin remove`: "not installed", cache folder deleted |
| skills CLI 1.9.1 (project) | `add evanscastonguay/skills -s '*' -a cursor` | `update`: up to date (no skill files changed in 0.1.1) | `remove --all`: `.agents/skills` empty |

Not tested: Cursor and Codex IDE loading the installed skills, Codex model turns (account usage limit), and Claude.ai or ChatGPT uploads.
