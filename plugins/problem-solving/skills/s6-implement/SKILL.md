---
name: s6-implement
description: "Step 6 of 6: small change, test, self-review and pull request loop. Load only when the user names s6-implement; never pick it from the task alone."
disable-model-invocation: true
---

# Step 6: Implement

First principle: reduce uncertainty with small changes and fast feedback. Review effort should scale with change risk.

Code changes follow the process below; research, writing, strategy, or decision work follows [Non-code work](#non-code-work).

## Process

- if the user supplied a plan file, spec, ticket or other source (a file, a link, or text pasted into the chat), read it for scope before starting; otherwise follow project instructions and conventions, and read the plan file where s5-plan wrote it (the supplied destination, the project's plans location, then the repo root) if one exists, and work on its first unticked phase. Ask only for missing context the change depends on
- clarify the goal and constraints
- inspect current behavior (read the code before changing it)
- create a feature branch from the latest default branch
- test first: write one failing test for the next behaviour and see it fail, make the smallest change that passes it, tidy the code while the tests stay green, then repeat one behaviour at a time. Where no test can reach the behaviour, build the tightest pass or fail check you can (a script, or a command run on a fixture) and see it fail first
- run the full test suite to catch regressions
- do the inline self-review (below)
- in the plan file, tick off the finished phase and name the next one, or "done", so the commit carries it
- commit and push; never amend after a push, add new fix commits instead
- open a pull request; summarize the change with its evidence: the test seen failing, then passing, and the full-suite result

Act only through tools you actually have. When a step's capability is missing (editing, running tests, branching, pushing, opening the PR), complete every step you can, then provide a patch or exact instructions for the rest. Report each unperformed step by name, including in any proposed commit or PR text; a proposed command or expected result is not evidence that it ran. A missing PR tool leaves completed local work and test results standing. If files cannot be written, give the change in chat labelled **Unsaved**.

## Inline self-review (mandatory, ~30 seconds)

- re-read the diff: does it touch only the files you meant? Any debug prints, commented-out code, or stray edits?
- confirm the test run actually happened and was green; never commit on a red or yellow suite
- if a plan file or spec exists, confirm the change matches its scope and decisions; if it diverges, update the doc or stop and ask
- verify each success criterion with evidence before claiming done
- branch/staging sanity: correct feature branch, no accidental staging of config or secrets

## Optional deeper review

For a load-bearing change, before opening the PR, spawn one adversarial reviewer with a fresh context. Give it the diff command and the plan file path, not a summary of the work. It covers:
- correctness and edge cases (try to break it; cite file:line)
- test-coverage gaps (behaviors the diff introduces but tests do not exercise)
- plan alignment (flag scope creep or missing items)

If you cannot spawn a reviewer, keep the inline self-review and report that the deeper review did not run.

On requested changes: apply them, push once, then stop rather than looping on your own.

## Non-code work

For research, writing, strategy, or decisions, keep the same small-step loop with deliverable-appropriate evidence in place of the Git and test steps (use those only when the deliverable lives in a repository):

- carry out the agreed plan in small increments
- after each increment, check it against the scope and success criteria with evidence: sources cited and opened, acceptance checks run, the user's confirmation
- self-review for completeness, accuracy, and unresolved assumptions; name any source you could not consult
- save outputs at the supplied or established destination, and in the plan file tick off progress and name the next phase, or "done"; otherwise give them in chat labelled **Unsaved**

Done when every success criterion has evidence and the plan file names the next phase, or "done".
