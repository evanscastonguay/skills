# Maintaining this repository

Edit this file only. `CLAUDE.md` is a symlink to it, so Claude Code and Codex share one set of rules ([ADR 0001](./.agents/adr/0001-a-self-contained-problem-solving-collection.md)). Both sit at the repository root, outside the plugin folder.

## What belongs here

The six-step problem-solving method and its step variants, nothing else. Each shipped skill stands alone: it never names another collection and never needs another skill installed. A general-purpose skill goes in some other repository.

The collection must also sit beside other skill collections without conflict ([ADR 0002](./.agents/adr/0002-coexist-with-other-skill-collections.md)):

- No issue-tracker workflow: no skill writes specs, splits tickets, triages issues or needs per-repo setup. A step reads a spec, ticket or plan only as a **Source** the person supplies, and works without one.
- A shipped skill names only skills in this collection, by bare name (`s2-clarify`, never `/s2-clarify`, since agents start skills with `/`, `$` or `@`) or a Skill tool call.
- A shipped skill avoids the trigger words of other collections' model-invoked skills (listed in `FOREIGN_TRIGGERS` in `scripts/check-sync.mjs`), so starting a step never loads a second, conflicting skill.

## Layout

A promoted group ships as its own plugin folder; every other group stays under the root `skills/` and ships nowhere ([ADR 0003](./.agents/adr/0003-ship-the-plugin-from-a-subfolder-named-problem-solving.md)).

| Folder | Holds | Ships |
| --- | --- | --- |
| `plugins/problem-solving/` | the plugin: `.claude-plugin/plugin.json`, `.claude-plugin/icon.png`, the portable `plugin.json` (Agent Plugins, with the OpenAI listing), `README.md` and `skills/<name>/` for the six steps (s1 to s6) and their step variants, such as s2-interview | yes, the only promoted group |
| `skills/misc/` | old skills, seldom used | no |
| `skills/in-progress/` | drafts published for feedback | no |
| `skills/deprecated/` | retired skills awaiting deletion | no |

The plugin folder holds only what users install. Package files, lockfiles, scripts, docs and symlinks stay at the repository root. Make one of the last three folders only when a skill first needs it, and mark each skill there `metadata: { internal: true }` so the skills CLI does not offer it. Files a skill uses sit next to its `SKILL.md`.

The plugin's two manifests serve different agents from one folder ([ADR 0004](./.agents/adr/0004-one-plugin-folder-installable-everywhere.md)): Claude Code reads `.claude-plugin/plugin.json`; Codex, Cursor, VS Code, Kiro and Goose read the portable `plugin.json`. Edit the Claude one; `scripts/sync-manifests.mjs` copies its identity fields into the portable one, whose `extensions` you edit by hand.

The plugin folder's `README.md`, also the page the plugin directory shows, lists one line per skill, its name linked to `./skills/<name>/SKILL.md`; a non-promoted group folder carries a `README.md` in the same form. The top-level `README.md` lists the promoted skills under `## Reference`. Lists of promoted skills are headed **User-invoked** and **Model-invoked**; other groups use a plain list.

## Docs pages

A promoted skill has a page at `docs/<group>/<skill-name>.md`, written to [.agents/writing-docs.md](./.agents/writing-docs.md). Update the page in the same change that adds, renames or alters the skill. Delete it with the skill.

## Invocation

A skill is user-invoked (only the person can start it) or model-invoked (the agent may start it too). User-invoked means two flags that always travel together: `disable-model-invocation: true` in `SKILL.md` and `policy.allow_implicit_invocation: false` in `agents/openai.yaml`. Many agents read neither, so the description also ends "Load only when the user names <name>; never pick it from the task alone." Details in [.agents/invocation.md](./.agents/invocation.md).

## Checks

`npm run check` enforces the rules in this file; its header comment and failure messages in `scripts/check-sync.mjs` list them. `npm test` tests the check itself, one `scripts/check-sync/<rule>.test.mjs` per rule. CI runs both, then the plugin directory validator, on every push and PR.

## Releases and installs

Add a changeset (`npx changeset`) to any change a user would notice. The Release workflow collects pending changesets into a "chore: version skills" PR; merging that PR tags the version and attaches the upload zips built by `npm run assets` to its GitHub release.

The install instructions in `README.md` come word for word from [.agents/install-block.md](./.agents/install-block.md). This repo is its own **Marketplace**, in two files pointing at `plugins/problem-solving`: `.claude-plugin/marketplace.json` (Claude Code, Codex, Copilot, Droid, the skills CLI) and `.cursor-plugin/marketplace.json` (Cursor). After editing a manifest or anything in the plugin folder, run `claude plugin validate plugins/problem-solving --profile directory --strict`, which applies the Anthropic directory checks.

Before submitting to a **Plugin directory** or a **Skill index**, or when a listing changes, read [.agents/publishing.md](./.agents/publishing.md): their requirements, the listing text and the submission order. How each agent and chat app installs skills, with sources and experiments, is in `.agents/research/`.

For local work, `scripts/link-skills.sh` symlinks every skill except those in `deprecated/` and `misc/` into `~/.claude/skills` and `~/.agents/skills`. Pulling the repo then updates them; run the script again whenever a skill is added, renamed or removed.

## Writing

- Do not use em-dashes in new prose: skills, docs, READMEs, ADRs, changesets and code comments. Restructure the sentence instead of swapping in another character.
- A skill that starts a subagent tells it to begin with a fresh context, since some harnesses fork the whole conversation into it otherwise.
- Record each new decision as the next numbered ADR in `.agents/adr/`. A **Verification record** names the client, version and install source checked; only an install from the GitHub marketplace proves what users get, because a local-folder install also copies uncommitted files.

## Public repository

MIT licensed. Never commit employer or client names, internal hosts, ticket keys or other people's transcripts. Issues go to GitHub Issues on `evanscastonguay/skills`.
