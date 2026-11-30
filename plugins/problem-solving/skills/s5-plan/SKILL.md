---
name: s5-plan
description: "Step 5 of 6: write a phased plan with scope, risks, tests, checkpoints and a first action. Load only when the user names s5-plan; never pick it from the task alone."
disable-model-invocation: true
---

# Step 5: Plan

First principle: the plan file is the one file the method writes, so a later session (yours or the agent's) can resume from it alone.

- if the user supplied a spec, ticket, plan or other source (a file, a link, or text pasted into the chat), read it first; otherwise follow project instructions and conventions, and read a spec or plan file where this step writes one (the supplied destination, the project's plans location, then the repo root) if one exists. Treat its decisions as the primary input. Ask only for missing context the plan depends on, and name any source you could not check
- read the relevant code to understand what needs to change (for non-code work: the relevant evidence and current drafts)
- open the plan with the problem statement and success criteria from step 3 and the solution chosen in step 4, each rejected option in one line (if a step was skipped, say so and state your working version)
- define scope and deliverables (including explicit out-of-scope)
- lay out phases as thin slices you can check, ordered by what blocks what, each small enough for one session and with an unticked checkbox; for code, name the interfaces the tests will go through
- identify risks and mitigations
- specify tests and validation (for non-code work: observable acceptance checks)
- add checkpoints between phases if useful
- state the first concrete action
- write the plan file to the supplied destination or the project's established plans location; otherwise to a markdown file at the repo root (propose a path if none is given), and give its path. Without file writing, give the complete plan in chat labelled **Unsaved**: it becomes a plan file only once someone stores it

Done when the plan file holds the problem statement, success criteria, the chosen solution and phases sized for one session. Next: `s6-implement`, one phase at a time.
