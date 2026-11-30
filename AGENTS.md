# Maintaining this repository

Edit this file only. `CLAUDE.md` is a symlink to it, so Claude Code and Codex share one set of rules, and it must stay a symlink: a plain `CLAUDE.md` at the plugin root fails `claude plugin validate --strict` ([ADR 0001](./.agents/adr/0001-a-self-contained-problem-solving-collection.md)).

## What belongs here

The six-step problem-solving method and its step variants, nothing else. Each shipped skill stands alone: it never names another collection and never needs another skill installed. A general-purpose skill goes in some other repository.

The collection must also sit beside other skill collections without conflict ([ADR 0002](./.agents/adr/0002-coexist-with-other-skill-collections.md)):

- No issue-tracker workflow: no skill writes specs, splits tickets, triages issues or needs per-repo setup. A step reads a spec, ticket or plan only as a **Source** the person supplies, and works without one.
- A shipped skill names, by `/name` or a Skill tool call, only skills in this collection.
- A shipped skill avoids the trigger words of other collections' model-invoked skills (listed in `FOREIGN_TRIGGERS` in `scripts/check-sync.mjs`), so starting a step never loads a second, conflicting skill.

## Layout

| Folder under `skills/` | Holds | Ships in the plugin |
| --- | --- | --- |
| `problem-solving/` | the six steps (s1 to s6) and their step variants, such as s2-interview | yes, the only promoted group |
| `misc/` | old skills, seldom used | no |
| `in-progress/` | drafts published for feedback | no |
| `deprecated/` | retired skills awaiting deletion | no |

Make one of the last three folders only when a skill first needs it. Files a skill uses sit next to its `SKILL.md`.

Every group folder carries a `README.md` with one line per skill, its name linked to the `SKILL.md`. The top-level `README.md` lists the promoted skills under `## Reference` in the same form. Lists of promoted skills are headed **User-invoked** and **Model-invoked**; other groups use a plain list.

## Docs pages

A promoted skill has a page at `docs/<group>/<skill-name>.md`, written to [.agents/writing-docs.md](./.agents/writing-docs.md). Update the page in the same change that adds, renames or alters the skill. Delete it with the skill.

## Invocation

A skill is user-invoked (only the person can start it) or model-invoked (the agent may start it too). User-invoked means two flags that always travel together: `disable-model-invocation: true` in `SKILL.md` and `policy.allow_implicit_invocation: false` in `agents/openai.yaml`. Details in [.agents/invocation.md](./.agents/invocation.md).

## Checks

`npm run check` verifies, and CI runs it on every push and PR:

- each `SKILL.md`, wherever it sits under `skills/`, parses as YAML frontmatter with a non-empty `name` and `description`;
- the promoted skills, and only they, appear in `README.md`'s `## Reference`, their group `README.md`, the `skills` array of `.claude-plugin/plugin.json`, and `docs/<group>/`;
- skills outside promoted groups are not linked from `README.md` and not in `plugin.json`;
- each skill has `agents/openai.yaml`, with the same invocation as its `SKILL.md`;
- every file a promoted skill ships names only skills in this collection and uses none of the listed trigger words;
- `CLAUDE.md` links to `AGENTS.md`, and `plugin.json` carries the version in `package.json`.

`npm test` runs the tests of the check itself; CI runs them too.

## Releases and installs

Add a changeset (`npx changeset`) to any change a user would notice. The Release workflow collects pending changesets into a "chore: version skills" PR, and merging that PR tags the version.

The install instructions in `README.md` come word for word from [.agents/install-block.md](./.agents/install-block.md). This repo is its own marketplace (`.claude-plugin/marketplace.json`) for every plugin install. After editing either manifest, run `claude plugin validate . --strict`.

For local work, `scripts/link-skills.sh` symlinks every skill except those in `deprecated/` and `misc/` into `~/.claude/skills` and `~/.agents/skills`. Pulling the repo then updates them; run the script again whenever a skill is added, renamed or removed.

## Writing

- Do not use em-dashes in new prose: skills, docs, READMEs, ADRs, changesets and code comments. Restructure the sentence instead of swapping in another character.
- A skill that starts a subagent tells it to begin with a fresh context, since some harnesses fork the whole conversation into it otherwise.
- Record each new decision as the next numbered ADR in `.agents/adr/`. A **Verification record** names the client, version and install source checked; only an install from the GitHub marketplace proves what users get, because a local-folder install also copies uncommitted files.

## Public repository

MIT licensed. Never commit employer or client names, internal hosts, ticket keys or other people's transcripts. Issues go to GitHub Issues on `evanscastonguay/skills`.
