# s2-grill-me

## What it does

`s2-grill-me` interviews you relentlessly about a plan or design until you and the agent share one understanding of it. It walks every branch of the decision, resolving the decisions that others depend on first.

It asks one question at a time, and every question comes with the agent's recommended answer. You are never asked to answer from a blank page: you accept, adjust or reject a concrete proposal. When a question can be answered by reading the codebase or the supplied material, the agent looks it up instead of asking you.

## When to reach for it

You invoke this by typing `/s2-grill-me`, and the agent won't reach for it on its own.

Reach for this when a plan has many decisions that depend on each other and you want them all settled before anyone builds: a migration, an architecture change, a process redesign. For a request with only a few unclear points, use [s2-clarify](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s2-clarify.md) instead; a full grilling on a small request costs more than it saves.

## Walking the design tree

The leading idea is **grilling**: a sustained interview that does not stop at the first plausible answer. The agent treats the plan as a **design tree**. Each decision opens branches, and some branches cannot be settled until a decision above them is. Walking the tree in dependency order means no answer is given against an assumption that a later answer overturns.

Three habits keep the interview efficient:

- one question at a time, so each answer can shape the next question
- a recommended answer on every question, so you react rather than invent
- facts looked up rather than asked, so your time goes on decisions only you can make

Where a needed fact sits in a source the agent cannot reach, it says so, and asks only if the decision depends on it.

## Common questions

**Why doesn't the agent start it on its own any more?**

Since 0.2.0 `s2-grill-me` is user-invoked, in both Claude Code and Codex, like every step of the six-step method. A grilling is a long interview, so it runs only when you type `/s2-grill-me`.

## It's working if

- You get exactly one question per turn, each with a recommended answer.
- Questions you could answer by reading the repo never reach you; the agent read it.
- Later questions build on your earlier answers rather than reopening them.
- By the end, you can state every branch of the plan and the choice made on it.

## Where it fits

`s2-grill-me` is the heavier alternative for step 2 of the **chain**: `s1-explore → s2-clarify → s3-define → s4-solutions → s5-plan → s6-implement`. Its neighbours are [s2-clarify](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s2-clarify.md), because it covers the same step for smaller requests, and [s3-define](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s3-define.md), because a settled design tree is what the problem statement is written from. For the whole collection, see [the README reference](https://github.com/evanscastonguay/skills#reference).
