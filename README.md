# skills

My conversation skills for coding agents: a six-step problem-solving method, plus a few skills that support it.

Each skill is one folder with a `SKILL.md` and the files it needs. The six steps work for research, writing, strategy and decisions as well as code. Use them in order, or reach for one step on its own.

## Installation

A plugin is a read-only bundle you update with one command. The [skills CLI](https://github.com/vercel-labs/skills) copies editable files into your project, and you update them by hand. Pick one per agent, because installing both gives you every skill twice.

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
<summary><strong>Any other agent, or editable files</strong> (manual updates)</summary>

```bash
npx skills@latest add evanscastonguay/skills -a <agent>  # cursor, codex, claude-code; omit -a to choose
```

To update, run `npx skills@latest update`, and re-run `add` to pick up new skills. An update overwrites local edits, so commit them first.

</details>

Installing adds skills only; it never edits your global instructions. Each release's changes are in [CHANGELOG.md](./CHANGELOG.md).

## Why These Skills Exist

### #1: The Agent Starts Before It Understands

**The Problem**: Asked to fix something, an agent changes code it has not read, for a request it has not understood. The bigger the change, the more it costs to find out later.

**The Fix** is to put understanding before changing, one step at a time: explore what exists ([`/s1-explore`](./skills/problem-solving/s1-explore/SKILL.md)), clear up the request ([`/s2-clarify`](./skills/problem-solving/s2-clarify/SKILL.md), or [`/s2-grill-me`](./skills/problem-solving/s2-grill-me/SKILL.md) for a plan with many branches), and write the problem down with its success criteria ([`/s3-define`](./skills/problem-solving/s3-define/SKILL.md)).

### #2: The First Idea Wins

**The Problem**: The first workable solution gets built, whether or not it was the simplest.

**The Fix**: [`/s4-solutions`](./skills/problem-solving/s4-solutions/SKILL.md) compares three genuinely distinct options and recommends the simplest effective one. [`/s5-plan`](./skills/problem-solving/s5-plan/SKILL.md) turns it into a phased plan: a save point you and the agent can resume from across sessions.

### #3: The Change Doesn't Work

**The Problem**: A large change with no feedback fails in ways nobody can trace.

**The Fix**: [`/s6-implement`](./skills/problem-solving/s6-implement/SKILL.md) makes small changes with fast feedback, and drives [`tdd`](./skills/engineering/tdd/SKILL.md) for test-first work, where red and green are observed test results.

### #4: You Lose the Map

**The Problem**: After hours of autonomous work, you have lost the map, not the plot.

**The Fix**: [`fog`](./skills/productivity/fog/SKILL.md) rebuilds a plain-language "you are here" page. [`/handoff`](./skills/productivity/handoff/SKILL.md) compacts the session so another agent can continue, and [`ubiquitous-language`](./skills/productivity/ubiquitous-language/SKILL.md) pins down the words you and the agent use.

## Reference

These split on one axis: who can invoke them. **User-invoked** skills run only when you type them (e.g. `/s3-define`), so the agent never starts a branch, a commit or a long interview you did not ask for. **Model-invoked** skills can be invoked by you _or_ reached for automatically by the agent when the task fits. A user-invoked skill may invoke model-invoked skills, but never another user-invoked one.

### Problem solving

The six-step method, one skill per step, plus a grilling interview for step 2.

**User-invoked**

- **[s1-explore](./skills/problem-solving/s1-explore/SKILL.md)**: Step 1 of 6. Understand a codebase or subject before changing anything.
- **[s2-clarify](./skills/problem-solving/s2-clarify/SKILL.md)**: Step 2 of 6. Ask targeted multiple-choice questions until the request is clear.
- **[s2-grill-me](./skills/problem-solving/s2-grill-me/SKILL.md)**: A relentless interview about a plan or design until every branch of the decision is settled.
- **[s3-define](./skills/problem-solving/s3-define/SKILL.md)**: Step 3 of 6. Write the problem statement, constraints and success criteria.
- **[s4-solutions](./skills/problem-solving/s4-solutions/SKILL.md)**: Step 4 of 6. Compare three distinct solutions and recommend the simplest effective one.
- **[s5-plan](./skills/problem-solving/s5-plan/SKILL.md)**: Step 5 of 6. Write a phased plan with scope, risks, tests, checkpoints and a first action.
- **[s6-implement](./skills/problem-solving/s6-implement/SKILL.md)**: Step 6 of 6. Small change, test, self-review and pull request loop, driving `/tdd` for test-first work.

### Engineering

Skills for code work.

**Model-invoked**

- **[tdd](./skills/engineering/tdd/SKILL.md)**: Test-driven development with a red-green-refactor loop.

### Productivity

General workflow tools, not code-specific.

**User-invoked**

- **[handoff](./skills/productivity/handoff/SKILL.md)**: Compact the current conversation into a handoff document for another agent to pick up.

**Model-invoked**

- **[fog](./skills/productivity/fog/SKILL.md)**: Rebuild a plain-language "you are here" page for a long session (goal, done, doing, remaining, what waits on you) and save it as `fog.html`.
- **[ubiquitous-language](./skills/productivity/ubiquitous-language/SKILL.md)**: Extract a domain glossary from the conversation, flagging ambiguities and proposing canonical terms.

## Talks

The talk, training guides and French presentation that teach this method live in [evanscastonguay/talks](https://github.com/evanscastonguay/talks).

## License

MIT, see [LICENSE](./LICENSE). Some skills are adapted from [mattpocock/skills](https://github.com/mattpocock/skills); see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
