# The install block

The README's install section is copied from the blocks below, word for word, and so is any install line in a changeset. Change the wording here first, then copy it out.

How the routes are presented:

- Plugins first: Claude Code and Codex install from this repo's own marketplace (`.claude-plugin/marketplace.json`). The collection is not in any official marketplace.
- The skills CLI comes last, labelled "manual updates", for every other agent and for anyone who wants files they can edit.
- Say how each route updates, only as tested. Never promise "instant".
- The two routes are exclusive: a plugin is a read-only bundle, the skills CLI writes files you own, and installing both gives every skill twice. Always say "pick one".

A plugin reinstalls only when `version` in `plugin.json` changes. `npm run version` copies it from `package.json` in the "chore: version skills" PR, so users get a release when that PR merges.

| Agent | Route | Updates itself? |
| --- | --- | --- |
| Claude Code | `@evanscastonguay` marketplace | Not by default: auto-update is off for third-party marketplaces until you turn it on in `/plugin` |
| Codex | `@evanscastonguay` marketplace | Not tested: `codex plugin marketplace upgrade evanscastonguay` moved 0.1.0 to 0.1.1 |
| Everyone else | skills CLI | No. Run `npx skills@latest update`, and re-run `add` for new skills |

Sources: the lifecycle test of 2026-11-28 (recorded in [ADR 0001](./adr/0001-a-self-contained-problem-solving-collection.md)); [Claude Code docs, Install plugins](https://code.claude.com/docs/en/plugins/install.md) for the auto-update default. Copilot, VS Code and Gemini CLI have not been run against this repo, so they stay on the skills CLI.

## Claude Code

<canonical-block name="claude-code">

```bash
claude plugin marketplace add evanscastonguay/skills
claude plugin install evanscastonguay-skills@evanscastonguay
```

To update, run `claude plugin marketplace update evanscastonguay`, then `claude plugin update evanscastonguay-skills@evanscastonguay`, or turn on auto-update for the marketplace in `/plugin`.

</canonical-block>

## Codex

<canonical-block name="codex">

```bash
codex plugin marketplace add evanscastonguay/skills
codex plugin add evanscastonguay-skills@evanscastonguay
```

To update, run `codex plugin marketplace upgrade evanscastonguay`.

</canonical-block>

## Every other agent, or editable files (skills CLI)

`-a` preselects the agent. Cursor (`-a cursor`) was run on 2026-11-28. The CLI copies each skill folder flat into the project, so the group folders do not matter to it.

<canonical-block name="other-agents">

```bash
npx skills@latest add evanscastonguay/skills -a <agent>  # cursor, codex, claude-code; omit -a to choose
```

To update, run `npx skills@latest update`, and re-run `add` to pick up new skills. An update overwrites local edits, so commit them first.

</canonical-block>

Use the single-skill form wherever one skill is named on its own.

<canonical-block name="skills-cli-one-skill">

```bash
npx skills@latest add evanscastonguay/skills --skill=<name>
```

```bash
npx skills@latest update <name>
```

</canonical-block>

`skills@latest` is the pinned spelling everywhere.
