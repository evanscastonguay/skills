# Install

The three routes below install the same eleven skills from the same `skills/` folders. They are alternatives: use one route per agent. None of them edits your global instructions, and none removes skills you already have.

| Route | Agents | Scope | Who owns the installed files |
| --- | --- | --- | --- |
| [Claude Code plugin](#claude-code-plugin) | Claude Code | user, project or local | Claude Code (plugin cache) |
| [Codex plugin](#codex-plugin) | Codex CLI, Codex desktop app | user | Codex (plugin cache) |
| [Editable skills](#editable-skills-skills-cli) | Cursor, Codex (including the IDE extension), Claude Code, others | project (default) or user (`-g`) | You (plain copies you can edit) |

## Duplicates and name clashes

- Installing through two routes for the same agent loads each skill twice. In Claude Code, for example, the plugin's `/evanscastonguay-skills:tdd` and a project copy `/tdd` would both appear. Remove one route before you switch to the other.
- Plugin skills are namespaced (`evanscastonguay-skills:<name>`), so they can sit next to a personal skill that has the same name. Editable copies are not namespaced: a project copy of `tdd` and a user-level `tdd` are two different skills with the same name. Rename or remove one of them.
- No route deletes older or private skills, such as an earlier copy of `s1-explore` in `~/.cursor/skills`. Remove those yourself if you no longer want them.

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

- **Surfaces:** plugins work in the Codex CLI and the desktop app. The Codex IDE extension does not support plugins, so use the [editable route](#editable-skills-skills-cli) there.
- **Scope:** user only. The marketplace and the plugin are recorded in `~/.codex/config.toml` (or `$CODEX_HOME`), and the files are copied to `~/.codex/plugins/cache/evanscastonguay/evanscastonguay-skills/<version>/`.
- **Ownership:** Codex owns the cache. Do not edit it.
- **Updates:** `codex plugin marketplace upgrade evanscastonguay`.
- **Remove:** `codex plugin remove evanscastonguay-skills@evanscastonguay`, then `codex plugin marketplace remove evanscastonguay`.

## Editable skills (skills CLI)

The [skills CLI](https://github.com/vercel-labs/skills) copies skill folders into your project, together with their files (for example `fog.py`, `template.html` and the `tdd` reference pages). You own the copies and can edit them. A `skills-lock.json` file records where they came from.

```sh
npx skills add evanscastonguay/skills --list                     # show the skills; installs nothing
npx skills add evanscastonguay/skills -s fog -a cursor           # one skill, this project
npx skills add evanscastonguay/skills -s '*' -a cursor codex     # all skills, this project
npx skills add evanscastonguay/skills -s '*' -a claude-code      # Claude Code: adds .claude/skills links
```

- **Where files go:** the copies go to `.agents/skills/<name>/` in the project, which Cursor and Codex read. For Claude Code the CLI also links each skill into `.claude/skills/`.
- **Scope:** project is the default. `-g` installs for your user account instead, so leave it out unless you want every project to get the skills.
- **Pick your agents with `-a`.** Do not use `--all` for this: it means every skill for every agent the CLI knows, and it writes extra agent folders into the project.
- **Updates:** `npx skills update` re-fetches skills that were installed from GitHub (not yet verified for this repository). Local edits are overwritten, so commit them first.
- **Remove:** `npx skills remove fog` removes one skill, and `npx skills remove -s '*'` removes all of them. Both also update `skills-lock.json`.

## Cursor

The supported Cursor route is the editable route above (`-a cursor`), which installs into the project's `.agents/skills/`. This repository also ships a root Agent Plugins `plugin.json`, the manifest format Cursor's plugin documentation describes. However, Cursor plugin installs have not been tested for this collection: neither a team marketplace import (which needs a Teams or Enterprise plan) nor a local plugin in `~/.cursor/plugins/local/`. Cursor's documentation does not say that it reads `.claude-plugin/` manifests.

## Upload editions

ZIP editions for browser chat apps are described in [editions.md](editions.md).
