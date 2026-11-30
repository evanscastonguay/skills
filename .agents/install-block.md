# The install block

The README's install section is copied from the blocks below, word for word, and so is any install line in a changeset. Change the wording here first, then copy it out.

How the routes are presented:

- Plugins first: Claude Code and Codex install from this repo's own marketplace (`.claude-plugin/marketplace.json`). The collection is not in any official marketplace.
- The skills CLI comes last, marked as refreshed by hand, for other agents and for people who want copies they can change.
- Say how each route updates, only as tested. Never promise "instant".
- The two routes are exclusive: a plugin is a read-only bundle, the skills CLI writes files you own, and installing both gives every skill twice. Always say "pick one".

A plugin reinstalls only when `version` in `plugin.json` changes. `npm run version` copies it from `package.json` in the "chore: version skills" PR, so users get a release when that PR merges.

| Agent | Route | Updates itself? |
| --- | --- | --- |
| Claude Code | `@evanscastonguay` marketplace | Not by default: auto-update is off for third-party marketplaces until you turn it on in `/plugin` |
| Codex | `@evanscastonguay` marketplace | Not tested: `codex plugin marketplace upgrade evanscastonguay` moved 0.1.0 to 0.1.1 |
| Everyone else | skills CLI | No. `npx skills@latest update` refreshes your copies; new skills need another `add` |

Sources: the lifecycle test of 2026-11-28 (recorded in [ADR 0001](./adr/0001-a-self-contained-problem-solving-collection.md)); [Claude Code docs, Install plugins](https://code.claude.com/docs/en/plugins/install.md) for the auto-update default. Copilot, VS Code and Gemini CLI have not been run against this repo, so they stay on the skills CLI.

## Claude Code

<copy-to-readme id="claude-code">

```bash
claude plugin marketplace add evanscastonguay/skills
claude plugin install evanscastonguay-skills@evanscastonguay
```

To update, run `claude plugin marketplace update evanscastonguay`, then `claude plugin update evanscastonguay-skills@evanscastonguay`, or turn on auto-update for the marketplace in `/plugin`.

</copy-to-readme>

## Codex

<copy-to-readme id="codex">

```bash
codex plugin marketplace add evanscastonguay/skills
codex plugin add evanscastonguay-skills@evanscastonguay
```

To update, run `codex plugin marketplace upgrade evanscastonguay`.

</copy-to-readme>

## Other agents, or copies you can edit (skills CLI)

`-a` preselects the agent. Cursor (`-a cursor`) was run on 2026-11-28. The CLI copies each skill folder flat into the project, so the group folders do not matter to it.

<copy-to-readme id="other-agents">

```bash
npx skills@latest add evanscastonguay/skills -a <agent>  # cursor, codex, claude-code; omit -a to choose
```

Updating with `npx skills@latest update` replaces your copies, so commit any local edits beforehand; skills added to this repo later arrive only when you run `add` again.

</copy-to-readme>

Where a text names just one skill, give the commands for that skill alone:

<copy-to-readme id="skills-cli-one-skill">

```bash
npx skills@latest add evanscastonguay/skills --skill=<name>
```

```bash
npx skills@latest update <name>
```

</copy-to-readme>

Always write `skills@latest`, never a bare `skills` or a version number.
