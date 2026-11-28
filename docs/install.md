# Install

The three routes below install the same eleven skills from the same `skills/` folders. They are alternatives: use one route per agent. None of them edits your global instructions, and none removes skills you already have.

**Verification pending.** The commands below that install from GitHub (`evanscastonguay/skills`) can be verified only after the repository's first release. Before release, the same commands were tested against a local copy of the repository, not against GitHub. Statements marked *documented, not tested* come from the client's documentation or the skills CLI's agent mapping and have not been tried with this collection.

| Route | Agents | Scope | Who owns the installed files |
| --- | --- | --- | --- |
| [Claude Code plugin](#claude-code-plugin) | Claude Code | user, project or local | Claude Code (plugin cache) |
| [Codex plugin](#codex-plugin) | Codex CLI, Codex desktop app | user | Codex (plugin cache) |
| [Editable skills](#editable-skills-skills-cli) | Cursor (documented, not tested), Codex CLI, Codex IDE extension (documented, not tested), Claude Code, others | project (default) or user (`-g`) | You (plain copies you can edit) |

Updating and removing are summarised per route in [lifecycle.md](lifecycle.md). Coming from the old `release.sh` install? Start with [migration.md](migration.md).

## Duplicates and name clashes

- Installing through two routes for the same agent loads each skill twice. In Claude Code, for example, the plugin's `/evanscastonguay-skills:tdd` and a project copy `/tdd` would both appear. Remove one route before you switch to the other.
- Plugin skills are namespaced (`evanscastonguay-skills:<name>`), so they can sit next to a personal skill that has the same name. Editable copies are not namespaced: a project copy of `tdd` and a user-level `tdd` are two different skills with the same name. Rename or remove one of them.
- No route deletes older or private skills, such as an earlier copy of `s1-explore` in `~/.cursor/skills`. Remove those yourself if you no longer want them. `node scripts/legacy-inventory.mjs` lists the copies the old `release.sh` left behind, read-only ([migration.md](migration.md)).

## Claude Code plugin

```sh
claude plugin marketplace add evanscastonguay/skills
claude plugin install evanscastonguay-skills@evanscastonguay            # user scope (default)
claude plugin install evanscastonguay-skills@evanscastonguay --scope project   # shared through .claude/settings.json
```

Inside a session the same commands are `/plugin marketplace add evanscastonguay/skills` and `/plugin install evanscastonguay-skills@evanscastonguay`. Invoke a skill as `/evanscastonguay-skills:s3-define`, or let Claude choose it from its description.

- **Scope:** `user` applies to all your projects. `project` records the plugin in the repository's `.claude/settings.json`, so collaborators are offered it. `local` applies only to you, in this repository. `claude plugin marketplace add` takes `--scope` too, and it defaults to user.
- **Ownership:** Claude Code copies the plugin into its own cache under `~/.claude/plugins/`. Do not edit the cache, because updates replace it. To change a skill, use the editable route or fork this repository.
- **Updates:** auto-update is off by default for third-party marketplaces. Turn it on, or update by hand, in `/plugin` → Marketplaces.
- **Remove:** `claude plugin uninstall evanscastonguay-skills@evanscastonguay` (pass the same `--scope` you installed with), then `claude plugin marketplace remove evanscastonguay`. Removing the marketplace also uninstalls its plugins.

## Codex plugin

```sh
codex plugin marketplace add evanscastonguay/skills
codex plugin add evanscastonguay-skills@evanscastonguay
codex plugin list
```

- **Surfaces:** plugins work in the Codex CLI and the desktop app. OpenAI's documentation says the Codex IDE extension does not support plugins, so use the [editable route](#editable-skills-skills-cli) there. Editable skills in the IDE extension are documented, not tested.
- **Scope:** user only. The marketplace and the plugin are recorded in `~/.codex/config.toml` (or `$CODEX_HOME`), and the files are copied to `~/.codex/plugins/cache/evanscastonguay/evanscastonguay-skills/<version>/`.
- **Ownership:** Codex owns the cache. Do not edit it.
- **What is copied:** Codex copies the whole repository into its plugin cache, not only `skills/`: `docs/`, `scripts/`, `test/` and the other root files come along. The repository is small (under 0.5 MB), and Codex loads only the skills from it.
- **Updates:** `codex plugin marketplace upgrade evanscastonguay`.
- **Remove:** `codex plugin remove evanscastonguay-skills@evanscastonguay`, then `codex plugin marketplace remove evanscastonguay`.

## Editable skills (skills CLI)

The [skills CLI](https://github.com/vercel-labs/skills) copies skill folders into your project, together with their files (for example `fog.py`, `template.html` and the `tdd` reference pages). You own the copies and can edit them. A `skills-lock.json` file records where they came from.

```sh
npx skills@latest add evanscastonguay/skills --list                    # show the skills; installs nothing
npx skills@latest add evanscastonguay/skills -s '*' -a <agent>          # all skills, this project (for example -a cursor)
npx skills@latest add evanscastonguay/skills -s fog -a <agent>          # one skill, this project
npx skills@latest add evanscastonguay/skills -s '*' -a cursor codex     # several agents at once
npx skills@latest add evanscastonguay/skills -s '*' -a claude-code      # Claude Code: adds .claude/skills links
```

- **Where files go:** the copies go to `.agents/skills/<name>/` in the project. Codex reads that folder. The skills CLI's agent mapping says Cursor reads it too (documented, not tested). For Claude Code the CLI also links each skill into `.claude/skills/`.
- **Scope:** project is the default. `-g` installs for your user account instead, so leave it out unless you want every project to get the skills.
- **Pick your agents with `-a`.** Do not use `--all` for this: it means every skill for every agent the CLI knows, and it writes extra agent folders into the project.
- **Updates:** `npx skills@latest update` re-fetches skills that were installed from GitHub (not yet verified for this repository). Local edits are overwritten, so commit them first.
- **Remove:** `npx skills@latest remove fog` removes one skill, and `npx skills@latest remove -s '*'` removes all of them. Both also update `skills-lock.json`.

## Cursor

The intended Cursor route is the editable route above (`-a cursor`), which installs into the project's `.agents/skills/`. That Cursor reads this folder comes from the skills CLI's agent mapping; it has not been tested with this collection. This repository also ships a root Agent Plugins `plugin.json`, the manifest format Cursor's plugin documentation describes. However, Cursor plugin installs have not been tested for this collection: neither a team marketplace import (which needs a Teams or Enterprise plan) nor a local plugin in `~/.cursor/plugins/local/`. Cursor's documentation does not say that it reads `.claude-plugin/` manifests.

## Upload editions

ZIP editions for browser chat apps are described in [editions.md](editions.md).
