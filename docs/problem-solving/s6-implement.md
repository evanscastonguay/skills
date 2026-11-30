# s6-implement

## What it does

`s6-implement` makes a change in small steps with fast feedback: read the current behaviour, branch, change test-first, run the full suite, review its own diff, commit, push, open a pull request, and tick the phase off in the **Plan file**.

It never claims a step it did not perform. When a capability is missing (editing, running tests, pushing, opening the pull request), it completes every step it can, then gives a patch or exact instructions for the rest and names each step that did not run. A proposed command or an expected result is not evidence that something ran.

## When to use it

Only you can start it, by typing `/s6-implement`; the agent never runs it unasked.

Use it when you know what to change and want it built, tested and proposed as a pull request. It works on one phase at a time: the first unticked phase of the **Plan file**, or a small change you describe directly. For research, writing, strategy or decision work it runs the same loop with evidence suited to the deliverable (sources opened, acceptance checks, your confirmation) in place of Git and tests. If the work spans several sessions and has no plan yet, run [s5-plan](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s5-plan.md) first.

## Prerequisites

You need to know the scope of the change. For code work the agent also needs a Git repository and a way to run the tests; without them it reports what it could not do. A spec, ticket, plan or other source is optional: if you supply one (a file, a link, or text pasted into the chat), the agent reads it first; otherwise it looks for the **Plan file** where [s5-plan](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s5-plan.md) writes it (the destination you gave, your project's plans location, then the repo root), and asks only for context the change depends on.

## Small change, fast feedback

The leading idea is **small change, fast feedback**: reduce uncertainty one step at a time, and scale the review to the risk of the change.

| Risk of the change | Review |
| --- | --- |
| Any change | The mandatory inline self-review: the diff touches only the intended files, the test run happened and was green, the change matches the spec, each success criterion has evidence |
| Load-bearing change | Also one adversarial reviewer, before the pull request, looking for broken edge cases, untested behaviour and scope creep. It starts with a fresh context and gets the diff command and the **Plan file** path, not a summary, so it judges the change rather than the agent's account of it |

Test-first work is one failing test, the smallest change that passes it, a tidy-up while the tests stay green, then the next behaviour, so red and green are observed test results rather than claims, and both go in the pull request summary with the full-suite result. Where no test can reach the behaviour, the agent builds the tightest pass or fail check it can and sees it fail first. The skill runs this loop itself and needs no other skill installed. After a review asks for changes, it applies them, pushes once, and stops instead of looping on its own.

## Progress in the Plan file

When a phase is finished, the agent ticks it off in the **Plan file** and writes the next phase there, or "done". Code and non-code work record progress the same way, so a new session can read the file alone and know where the work stopped.

## Common questions

**Why doesn't the agent start it on its own any more?**

Since 0.2.0 every step of the six-step method is user-invoked, in both Claude Code and Codex. This step creates branches, commits and pull requests, so it runs only when you type `/s6-implement`. A "fix this" in passing no longer starts it.

## It's working if

- The work happens on a feature branch, never on the default branch.
- A failing test appears before the change that makes it pass.
- The full suite runs and is green before anything is pushed.
- The pull request summary shows the test seen failing, then passing, and the full-suite result, and names any step that did not run.
- The finished phase is ticked off in the **Plan file**, which names the next phase or "done".
- Fixes after a push arrive as new commits, never as an amended one.

## Where it fits

`s6-implement` is the last **chain step**: `s1-explore → s2-clarify → s3-define → s4-solutions → s5-plan → s6-implement`. It reads its scope from the **Plan file** that [s5-plan](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s5-plan.md) wrote, runs every code change test-first, and records progress back in that file. For the whole collection, see [the README reference](https://github.com/evanscastonguay/skills#reference).
