# s2-interview

## What it does

`s2-interview` questions a plan or design one decision at a time until every decision in it is settled. It orders the decisions so that each one is settled before the decisions that depend on it, and it ends with a summary of every choice made. It does not act on the plan until you confirm you share an understanding of it, so an interview never slides into implementation.

Every question comes with the agent's recommended answer and its reason, so you accept, adjust or reject a concrete proposal instead of answering from a blank page. When the answer is in the codebase or the supplied material, the agent looks it up and tells you what it found instead of asking.

## When to use it

Only you can start it, by typing `/s2-interview`; the agent never runs it unasked.

Use it when a plan has many decisions that depend on each other and you want them all settled before anyone builds: a migration, an architecture change, a process redesign. For a request with only a few unclear points, use [s2-clarify](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s2-clarify.md) instead; a full interview on a small request costs more than it saves.

## Decisions in dependency order

The leading idea is to **settle each decision before anything that depends on it**, one decision per turn. The agent keeps a list of open decisions, ordered so that no decision is settled against an assumption a later answer would overturn. When an answer reopens an earlier decision or raises new ones, they go back on the list, and the agent says so.

| Habit | Why |
| --- | --- |
| One question per turn | Each answer can shape the next question |
| A recommended answer on every question | You react rather than invent |
| Facts looked up, not asked | Your time goes on decisions only you can make |

Where a needed fact sits in a source the agent cannot reach, it says so, and asks only if the decision depends on it.

## Common questions

**Why doesn't the agent start it on its own?**

`s2-interview` is user-invoked, in both Claude Code and Codex, like every step of the six-step method. It is a long interview, so it runs only when you type `/s2-interview`.

**Where did `s2-grill-me` go?**

It is this skill, renamed in 0.3.0. The old name shared its trigger word with skills in other collections that an agent may start on its own, so typing it could load a second, conflicting interview. Type `/s2-interview` instead.

## It's working if

- You get exactly one question per turn, each with a recommended answer and a reason.
- Questions you could answer by reading the repo never reach you; the agent read it.
- Later questions build on your earlier answers rather than reopening them without saying so.
- It ends with a summary that lists every decision and the choice made on it.
- Nothing in the plan is acted on until you confirm the summary, and the agent then points you to `/s3-define`.

## Where it fits

`s2-interview` is a **step variant**: the heavier alternative to the step-2 **Chain step**, in `s1-explore → s2-clarify → s3-define → s4-solutions → s5-plan → s6-implement`. Its neighbours are [s2-clarify](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s2-clarify.md), because it covers the same step for smaller requests, and [s3-define](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s3-define.md), because the settled decisions are what the problem statement is written from. For the whole collection, see [the README reference](https://github.com/evanscastonguay/skills#reference).
