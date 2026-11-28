# The canonical install block

One install story, one wording. `README.md` and `.changeset/*` must say **this** and nothing else. Change it here first, then propagate.

## Plugins first

Lead with the plugin installs. Fall back to the skills CLI, labelled "manual updates", for agents with no plugin route and for anyone who wants files they can edit. Say how each route updates, as tested. Never promise "instant".

Every plugin route installs from this repo's own marketplace, `.claude-plugin/marketplace.json` and `plugin.json`. The collection is not in Claude Code's official marketplace. Plugin routes reinstall only when the `version` in `plugin.json` changes. The Release workflow runs `npm run version`, which copies that field from `package.json`, so users get a release when the "chore: version skills" PR merges.

| Agent | Route | Updates itself? |
| --- | --- | --- |
| Claude Code | `@evanscastonguay` marketplace | Not by default: auto-update is off for third-party marketplaces until you turn it on in `/plugin` |
| Codex | `@evanscastonguay` marketplace | Not tested: `codex plugin marketplace upgrade evanscastonguay` moved 0.1.0 to 0.1.1 |
| Everyone else | skills CLI | No. Run `npx skills@latest update`, and re-run `add` for new skills |

Sources: the lifecycle test of 2026-11-28 (Claude Code 2.1.332, codex-cli 0.163.0, skills CLI 1.9.1, 0.1.0 to 0.1.1, recorded in [ADR 0002](./adr/0002-retire-editions-and-the-custom-build.md)); [Claude Code docs, Install plugins](https://code.claude.com/docs/en/plugins/install.md) for the auto-update default.

Nobody has run Copilot, VS Code or Gemini CLI against this repo, so they stay on the skills CLI until someone does.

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

## The two routes are exclusive

The plugin is a managed, read-only bundle you subscribe to. The skills CLI writes files you own and edit. Installing both leaves the user with every skill twice: always say "pick one".
