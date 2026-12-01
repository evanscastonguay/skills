# The install block

The README's install section is copied from the blocks below, word for word, and so is any install line in a changeset. Change the wording here first, then copy it out; `npm run check` fails until the README matches. A block marked `optional` is for other texts and need not appear in the README.

How the routes are presented ([ADR 0004](./adr/0004-one-plugin-folder-installable-everywhere.md)):

- Claude Code first, as one command, open; every other route folded in a `<details>` block so the section stays short.
- A plugin route wherever the agent has one; the skills CLI for every other agent and for people who want copies they can edit; release zips for apps that install by upload.
- Each block says how to start a step there, since agents differ (`/`, `$`, `@`).
- A route not yet run against this repo carries `†`, explained once under the list. Remove the mark when a **Verification record** exists for it.
- Say how each route updates, only as tested. Never promise "instant".
- One route per agent: a plugin and a skills CLI copy together give every skill twice. Always say "pick one".

A plugin reinstalls only when `version` in its manifests changes. `npm run version` copies it from `package.json` in the "chore: version skills" PR, so users get a release when that PR merges.

| Route | Verified | Updates itself? |
| --- | --- | --- |
| Claude Code, one command | 2.1.332, GitHub marketplace, 2026-11-30 (E1 in [experiments](./research/local-install-experiments.md)) | Not by default: auto-update is off for third-party marketplaces until turned on in `/plugin` |
| Codex plugin | 0.163.0, GitHub marketplace, 2026-11-30 (E6 in [experiments](./research/local-install-experiments.md)); start with `$problem-solving:s1-explore` | Not tested: `codex plugin marketplace upgrade evanscastonguay` moved 0.1.0 to 0.1.1 |
| Factory Droid plugin | 0.124.0, GitHub marketplace, 2026-11-30 (marketplace is named `skills`; E6: install only, the start command is untested) | Not tested |
| Copilot CLI plugin | 1.0.117, GitHub marketplace, 2026-11-30 (E5 in [experiments](./research/local-install-experiments.md)); start with `/problem-solving:s1-explore` | Not tested |
| Skills CLI | OpenCode 1.18.9, Claude Code, Cursor (2026-11-28); Goose 1.33.1 with 0.6.0, started with `/skills s1-explore` (E6, 2026-11-30) | No. `npx skills@latest update` refreshes copies; new skills need another `add` |
| ChatGPT, one step | 0.6.2 `s1-explore-root.zip` under Skills > Upload from your computer: accepted, shown as "S1 Explore" (maintainer, web, 2026-11-30). The folder-wrapped `s1-explore.zip` was not tried | No |
| ChatGPT, plugin zip | 0.6.2: installs with 7 skills on, but steps cannot be started ([#65](https://github.com/evanscastonguay/skills/issues/65)); 0.6.3 drops the policy that hid them, not yet confirmed | No |
| Claude apps, Cursor editor, VS Code Copilot, other upload zips | Not yet: vendor docs only ([web chats](./research/web-chats.md), [coding agents](./research/coding-agents.md)) | Plugins from a marketplace: per the vendor. Zips: no |

## Claude Code

<copy-to-readme id="claude-code">

```bash
claude plugin install problem-solving --marketplace evanscastonguay/skills
```

Start a step with `/s1-explore`. To share it with everyone on a repository, run the install inside it with `--scope project` and commit `.claude/settings.json`. To update: `claude plugin marketplace update evanscastonguay`, then `claude plugin update problem-solving@evanscastonguay`, or turn on auto-update for the marketplace in `/plugin`.

</copy-to-readme>

## Other routes

<copy-to-readme id="other-routes">

<details>
<summary><strong>Claude apps</strong>: claude.ai, desktop, Cowork †</summary>

Customize > Plugins > Add > Add marketplace, enter `evanscastonguay/skills`, then install `problem-solving`. Start a step by typing `/problem-solving:s1-explore` and choosing it from the menu.

</details>

<details>
<summary><strong>Codex</strong></summary>

```bash
codex plugin marketplace add evanscastonguay/skills
codex plugin add problem-solving@evanscastonguay
```

Start a step with `$problem-solving:s1-explore`. To update: `codex plugin marketplace upgrade evanscastonguay`.

</details>

<details>
<summary><strong>Cursor</strong> †</summary>

Customize > Plugins > From GitHub Repository, enter `evanscastonguay/skills`. Start a step with `/s1-explore`.

</details>

<details>
<summary><strong>GitHub Copilot</strong>: CLI and VS Code</summary>

```bash
copilot plugin marketplace add evanscastonguay/skills
copilot plugin install problem-solving@evanscastonguay
```

In VS Code †, run **Chat: Install Plugin from Source** and enter `evanscastonguay/skills` instead. Start a step with `/problem-solving:s1-explore`; in the CLI, typing `/s1` and pressing Tab completes it.

</details>

<details>
<summary><strong>Factory Droid</strong> †</summary>

```bash
droid plugin marketplace add https://github.com/evanscastonguay/skills
droid plugin install problem-solving@skills
```

Start a step with `/s1-explore`. Droid names the marketplace after the repository, hence `@skills`.

</details>

<details>
<summary><strong>Any other agent</strong>: OpenCode, Goose, Gemini CLI, Kiro, Amp and more</summary>

```bash
npx skills@latest add evanscastonguay/skills -a <agent>   # omit -a to choose
```

This copies the skills into your project, where you may edit them. `npx skills@latest update` replaces the copies, so commit local edits first; skills added here later arrive only with another `add`. Some of these agents ignore the "only when asked" setting and may start a step on their own; turn automatic use off per skill where the agent allows it.

</details>

<details>
<summary><strong>ChatGPT and other chat apps</strong>: upload a zip †</summary>

Download from the [latest release](https://github.com/evanscastonguay/skills/releases/latest):

- **ChatGPT**: one `<skill>-root.zip` per step, under Skills > Add > Upload from your computer, then start it by typing `@` and choosing it. From 0.6.3 the whole `problem-solving-<version>.zip` also installs every step at once.
- **claude.ai skills, Gemini**: one `<skill>.zip` per step, for example `s1-explore.zip`.
- **Microsoft Copilot, Perplexity**: one `<skill>-root.zip` per step.

Uploaded copies do not update; download the new zips after a release.

</details>

† Follows the vendor's documentation; not yet run against this repository.

Pick one route per agent: a plugin plus a skills CLI copy shows every step twice. If you installed an earlier copy (in `~/.claude/skills`, `~/.agents/skills`, `~/.codex/skills` or `~/.cursor/skills`), delete it.

</copy-to-readme>

Where a text names just one skill, give the commands for that skill alone:

<copy-to-readme id="skills-cli-one-skill" optional>

```bash
npx skills@latest add evanscastonguay/skills --skill=<name>
```

```bash
npx skills@latest update <name>
```

</copy-to-readme>

Always write `skills@latest`, never a bare `skills` or a version number.
