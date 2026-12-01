# problem-solving

A six-step problem-solving method for AI agents: explore, clarify, define, compare solutions, plan and implement. One skill per step, each a folder with a `SKILL.md`. The steps work for research, writing, strategy and decisions as well as code. Use them in order, or reach for one step on its own.

## Install

```bash
claude plugin install problem-solving --marketplace evanscastonguay/skills
```

Start a step with `/s1-explore`. To share it with everyone on a repository, run the install inside it with `--scope project` and commit `.claude/settings.json`. To update: `claude plugin marketplace update evanscastonguay`, then `claude plugin update problem-solving@evanscastonguay`, or turn on auto-update for the marketplace in `/plugin`.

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

- **ChatGPT**: one `<skill>-root.zip` per step, under Skills > Add > Upload from your computer. Start a step by typing `@` and choosing it. The whole-plugin zip installs but its steps do not start yet ([#65](https://github.com/evanscastonguay/skills/issues/65)).
- **claude.ai skills, Gemini**: one `<skill>.zip` per step, for example `s1-explore.zip`.
- **Microsoft Copilot, Perplexity**: one `<skill>-root.zip` per step.

Uploaded copies do not update; download the new zips after a release.

</details>

† Follows the vendor's documentation; not yet run against this repository.

Pick one route per agent: a plugin plus a skills CLI copy shows every step twice. If you installed an earlier copy (in `~/.claude/skills`, `~/.agents/skills`, `~/.codex/skills` or `~/.cursor/skills`), delete it.

Installing adds skills only; it never edits your global instructions. Each release's changes are in [CHANGELOG.md](./CHANGELOG.md).

## Quick start

Type each step in one session (Claude Code syntax shown). Here, the request is "CSV exports time out for large accounts":

```text
/s1-explore     the export endpoint and its job queue
                -> five bullets on how exports run today, and the open questions
/s2-clarify     -> one numbered batch of questions, each with a recommended answer; "yes" accepts them
/s3-define      -> problem statement, constraints, and success criteria such as
                   "a 1M-row export finishes in under 2 minutes"
/s4-solutions   -> three distinct options scored against those criteria, one recommended
/s5-plan        -> a plan file: phases sized for one session each, risks, tests, a first action
/s6-implement   -> one small test-first change per phase, ticked off in the plan file
```

You can clear the context after `s5-plan` and resume from the **plan file**, or start there if you already have a spec.

## Why these skills exist

### #1: The agent starts before it understands

**The problem**: Asked to fix something, an agent changes code it has not read, for a request it has not understood. The bigger the change, the more it costs to find out later.

**The fix** is to put understanding before changing, one step at a time: explore what exists ([`s1-explore`](./plugins/problem-solving/skills/s1-explore/SKILL.md)), clear up the request ([`s2-clarify`](./plugins/problem-solving/skills/s2-clarify/SKILL.md), or [`s2-interview`](./plugins/problem-solving/skills/s2-interview/SKILL.md) for a plan with many branches), and write the problem down with its success criteria ([`s3-define`](./plugins/problem-solving/skills/s3-define/SKILL.md)).

### #2: The first idea wins

**The problem**: The first workable solution gets built, whether or not it was the simplest.

**The fix**: [`s4-solutions`](./plugins/problem-solving/skills/s4-solutions/SKILL.md) compares three genuinely distinct options and recommends the simplest effective one. [`s5-plan`](./plugins/problem-solving/skills/s5-plan/SKILL.md) turns it into a phased plan in a plan file you and the agent can resume from across sessions.

### #3: The change doesn't work

**The problem**: A large change with no feedback fails in ways nobody can trace.

**The fix**: [`s6-implement`](./plugins/problem-solving/skills/s6-implement/SKILL.md) makes small changes with fast feedback, test-first, where red and green are observed test results.

## Reference

Every skill here is **user-invoked**: it runs only when you type its name, so the agent never starts a branch, a commit or a long interview you did not ask for. Each skill's description also tells the agent so, for agents that ignore the setting.

**User-invoked**

- **[s1-explore](./plugins/problem-solving/skills/s1-explore/SKILL.md)**: Step 1 of 6. Understand a codebase or subject before changing anything.
- **[s2-clarify](./plugins/problem-solving/skills/s2-clarify/SKILL.md)**: Step 2 of 6. Ask targeted multiple-choice questions until the request is clear.
- **[s2-interview](./plugins/problem-solving/skills/s2-interview/SKILL.md)**: Step 2 variant. Question a plan one decision at a time until every decision in it is settled.
- **[s3-define](./plugins/problem-solving/skills/s3-define/SKILL.md)**: Step 3 of 6. Write the problem statement, constraints and success criteria.
- **[s4-solutions](./plugins/problem-solving/skills/s4-solutions/SKILL.md)**: Step 4 of 6. Compare three distinct solutions and recommend the simplest effective one.
- **[s5-plan](./plugins/problem-solving/skills/s5-plan/SKILL.md)**: Step 5 of 6. Write a phased plan with scope, risks, tests, checkpoints and a first action.
- **[s6-implement](./plugins/problem-solving/skills/s6-implement/SKILL.md)**: Step 6 of 6. Small change, test, self-review and pull request loop.

Each step has a docs page in [docs/problem-solving](./docs/problem-solving). The talk and training guides that teach the method live in [evanscastonguay/talks](https://github.com/evanscastonguay/talks).

## Contributing and license

Bugs and ideas go to [GitHub Issues](https://github.com/evanscastonguay/skills/issues); see [CONTRIBUTING.md](./CONTRIBUTING.md). The skills collect no data ([PRIVACY.md](./PRIVACY.md)). MIT, see [LICENSE](./LICENSE).
