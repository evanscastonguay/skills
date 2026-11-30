# s5-plan

## What it does

`s5-plan` turns a chosen solution into a phased plan: the problem statement, success criteria and chosen solution carried over from the earlier steps, scope and deliverables (with what is explicitly out of scope), phases, risks and mitigations, tests and validation, checkpoints, and a first concrete action.

The plan is written to a **plan file**, the one file the method writes. A plan that lives only in the conversation disappears with it; a file is something you and the agent can resume from in a later session. Without file access the agent gives the plan in chat labelled **Unsaved**, and it becomes a plan file only once someone stores it.

## When to use it

Only you start it, by typing its name: `/s5-plan` in Claude Code, `$problem-solving:s5-plan` in Codex; the agent is told never to run it unasked.

Use it when the work will take more than one sitting, more than one session, or more than one person, and you need a shared route to follow. For a small, isolated change you can make in one go, go straight to [s6-implement](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s6-implement.md) instead.

## Prerequisites

A place to write the plan. The agent uses the destination you give it, then your project's established plans location, then a markdown file at the repo root, proposing a path if none is given. If you supply a spec, ticket, plan or other source (a file, a link, or text pasted into the chat), it reads that first, otherwise an existing spec or plan file in the same places, and treats its decisions as the primary input. None is required, but supplying the decisions you have already made saves questions.

## One file you can resume from

The leading idea is the **plan file**. In a game you save before a risky fight; the plan file is that save slot. Steps 3 and 4 answer in the conversation, so the plan file opens with what they decided: the problem statement, the success criteria and the chosen solution, each rejected option in one line. A fresh session then needs nothing but the file.

Each phase is a thin slice you can check, ordered by what blocks what and small enough for one session, so a session that stops between phases leaves the work in a known state. For code, the plan names the interfaces the tests will go through, so implementation does not stop to agree them. Each phase carries an unticked checkbox that `s6-implement` ticks in the same file. If you enter at this step without the earlier ones, the plan says which step was skipped and states its working version.

Two more parts keep the plan useful once work starts:

- **Explicit out-of-scope**, so the plan says what will not be done, not only what will.
- **The first action**, one concrete step (a file, a change, a way to verify it), so whoever picks the plan up never stalls on "what now?".

## Common questions

**Why doesn't the agent start it on its own any more?**

Since 0.2.0 every step of the six-step method is user-invoked, in both Claude Code and Codex. The steps change what the agent does next (here, writing a file), so they run only when you type them.

## It's working if

- The plan exists as a file at a path you know, not only in the chat.
- It opens with the problem statement, the success criteria and the chosen solution, so you need not scroll back through the conversation.
- Each phase ends with something you could demonstrate or test, and fits in one session.
- The scope section lists at least one thing explicitly out of scope.
- The first action is specific enough to start immediately.
- A fresh session given only the file can say where the work stands and what comes next.

## Where it fits

`s5-plan` is the fifth **chain step**: `s1-explore → s2-clarify → s3-define → s4-solutions → s5-plan → s6-implement`. It plans the option chosen in [s4-solutions](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s4-solutions.md), and [s6-implement](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s6-implement.md) reads the plan for its scope. For the whole collection, see [the README reference](https://github.com/evanscastonguay/skills#reference).
