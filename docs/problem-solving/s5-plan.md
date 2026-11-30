# s5-plan

## What it does

`s5-plan` turns a chosen solution into the **Plan file**: the problem statement and success criteria from step 3, the chosen solution from step 4 with each rejected option in one line, then scope (with what is explicitly out of scope), phases, risks, tests, checkpoints and a first concrete action.

The plan is always written to a file, and it carries the earlier steps' results with it. A plan that lives only in the conversation disappears with it, and so do the decisions behind it; the **Plan file** is something you and the agent can resume from in a later session without the chat. Without file access the agent gives the plan in chat labelled **Unsaved**, and it becomes a save point only once someone stores it.

## When to use it

Only you can start it, by typing `/s5-plan`; the agent never runs it unasked.

Use it when the work will take more than one sitting, more than one session, or more than one person, and you need a shared route to follow. For a small, isolated change you can make in one go, go straight to [s6-implement](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s6-implement.md) instead.

## Prerequisites

A place to write the plan. The agent uses the destination you give it, then your project's established plans location, then a markdown file at the repo root, proposing a path if none is given. If you supply a spec, ticket, plan or other source (a file, a link, or text pasted into the chat), it reads that first, otherwise an existing **Plan file** in those same places, and treats its decisions as the primary input. If you skipped step 3 or 4, it says so and writes down its working version instead. None is required, but supplying the decisions you have already made saves questions.

## A save point you can reload

The leading idea is the **save point**. In a game you save before a risky fight; here the **Plan file** is the save slot. Each phase is a thin slice you can check, ordered by what blocks what and small enough for one session, so a session that stops between phases leaves the work in a known state, and the next session reloads it by reading the file. [s6-implement](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s6-implement.md) ticks each phase off as it finishes.

Three parts keep the plan useful once work starts:

- **The decisions up front**, so the problem, the success criteria and the reason the other options lost are not reargued in a later session.

- **Explicit out-of-scope**, so the plan says what will not be done, not only what will.
- **The first action**, one concrete step (a file, a change, a way to verify it), so whoever picks the plan up never stalls on "what now?". For code, the plan also names the interfaces the tests will go through, so implementation does not stop to agree them.

## Common questions

**Why doesn't the agent start it on its own any more?**

Since 0.2.0 every step of the six-step method is user-invoked, in both Claude Code and Codex. The steps change what the agent does next (here, writing a file), so they run only when you type them. Type `/s5-plan` to start it.

## It's working if

- The plan exists as a file at a path the agent states, not only in the chat.
- It opens with the problem statement, the success criteria and the chosen solution, with each rejected option in one line.
- Each phase ends with something you could demonstrate or test, and is small enough for one session.
- The scope section lists at least one thing explicitly out of scope.
- The first action is specific enough to start immediately.
- A fresh session given only the file can say where the work stands and what comes next.

## Where it fits

`s5-plan` is the fifth **chain step**: `s1-explore → s2-clarify → s3-define → s4-solutions → s5-plan → s6-implement`. It plans the option chosen in [s4-solutions](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s4-solutions.md), and [s6-implement](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s6-implement.md) works through it one phase at a time. If you already have a spec, you can enter the method here. For the whole collection, see [the README reference](https://github.com/evanscastonguay/skills#reference).
