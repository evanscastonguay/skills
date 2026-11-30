# skills

My conversation skills for coding agents: a six-step problem-solving method.

Each skill is one folder with a `SKILL.md` and the files it needs. The six steps work for research, writing, strategy and decisions as well as code. Use them in order, or reach for one step on its own.

## Installation

Choose one route per agent, never both, or every skill shows up twice. The plugin is a bundle you cannot edit, refreshed with a single command. The [skills CLI](https://github.com/vercel-labs/skills) instead places copies in your project that you are free to change and must refresh yourself.

<details>
<summary><strong>Claude Code</strong></summary>

```bash
claude plugin marketplace add evanscastonguay/skills
claude plugin install evanscastonguay-skills@evanscastonguay
```

To update, run `claude plugin marketplace update evanscastonguay`, then `claude plugin update evanscastonguay-skills@evanscastonguay`, or turn on auto-update for the marketplace in `/plugin`.

</details>

<details>
<summary><strong>Codex</strong></summary>

```bash
codex plugin marketplace add evanscastonguay/skills
codex plugin add evanscastonguay-skills@evanscastonguay
```

To update, run `codex plugin marketplace upgrade evanscastonguay`.

</details>

<details>
<summary><strong>Other agents, or copies you can edit</strong> (you refresh them yourself)</summary>

```bash
npx skills@latest add evanscastonguay/skills -a <agent>  # cursor, codex, claude-code; omit -a to choose
```

Updating with `npx skills@latest update` replaces your copies, so commit any local edits beforehand; skills added to this repo later arrive only when you run `add` again.

</details>

Installing adds skills only; it never edits your global instructions. Each release's changes are in [CHANGELOG.md](./CHANGELOG.md).

## Why These Skills Exist

### #1: The Agent Starts Before It Understands

**The Problem**: Asked to fix something, an agent changes code it has not read, for a request it has not understood. The bigger the change, the more it costs to find out later.

**The Fix** is to put understanding before changing, one step at a time: explore what exists ([`/s1-explore`](./skills/problem-solving/s1-explore/SKILL.md)), clear up the request ([`/s2-clarify`](./skills/problem-solving/s2-clarify/SKILL.md), or [`/s2-interview`](./skills/problem-solving/s2-interview/SKILL.md) for a plan with many branches), and write the problem down with its success criteria ([`/s3-define`](./skills/problem-solving/s3-define/SKILL.md)).

### #2: The First Idea Wins

**The Problem**: The first workable solution gets built, whether or not it was the simplest.

**The Fix**: [`/s4-solutions`](./skills/problem-solving/s4-solutions/SKILL.md) compares three genuinely distinct options and recommends the simplest effective one. [`/s5-plan`](./skills/problem-solving/s5-plan/SKILL.md) turns it into a phased plan: a save point you and the agent can resume from across sessions.

### #3: The Change Doesn't Work

**The Problem**: A large change with no feedback fails in ways nobody can trace.

**The Fix**: [`/s6-implement`](./skills/problem-solving/s6-implement/SKILL.md) makes small changes with fast feedback, test-first, where red and green are observed test results.

## Reference

Every skill here is **user-invoked**: it runs only when you type it (e.g. `/s3-define`), so the agent never starts a branch, a commit or a long interview you did not ask for.

### Problem solving

The six-step method, one skill per step, plus an interview variant of step 2.

Run the steps in order in one session, typing each when the previous one says it is done.
At step 2, either `/s2-clarify` or `/s2-interview` works.
The **Plan file** written by `/s5-plan` is the save point: a later session resumes from it, and if you already have a spec you can enter at step 5.

**User-invoked**

- **[s1-explore](./skills/problem-solving/s1-explore/SKILL.md)**: Step 1 of 6. Understand a codebase or subject before changing anything.
- **[s2-clarify](./skills/problem-solving/s2-clarify/SKILL.md)**: Step 2 of 6. Ask one batch of multiple-choice questions, then restate the agreed scope.
- **[s2-interview](./skills/problem-solving/s2-interview/SKILL.md)**: Step 2 variant. Question a plan one decision at a time until every decision in it is settled.
- **[s3-define](./skills/problem-solving/s3-define/SKILL.md)**: Step 3 of 6. Write the problem statement, constraints and success criteria.
- **[s4-solutions](./skills/problem-solving/s4-solutions/SKILL.md)**: Step 4 of 6. Compare three distinct solutions and recommend the simplest effective one.
- **[s5-plan](./skills/problem-solving/s5-plan/SKILL.md)**: Step 5 of 6. Write the Plan file: problem, success criteria, chosen solution and phases sized for one session.
- **[s6-implement](./skills/problem-solving/s6-implement/SKILL.md)**: Step 6 of 6. Implement one phase test-first, self-review, open a pull request and tick the phase off in the Plan file.

## Talks

The talk, training guides and French presentation that teach this method live in [evanscastonguay/talks](https://github.com/evanscastonguay/talks).

## License

MIT, see [LICENSE](./LICENSE).
