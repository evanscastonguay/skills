---
name: s5-plan
description: "Step 5 of 6: write the Plan file: problem, success criteria, chosen solution and phases sized for one session."
disable-model-invocation: true
---

# Step 5: Plan

First principle: the **Plan file** is the save point the agent (and you) can resume from across sessions.

- if the user supplied a spec, ticket, plan or other source (a file, a link, or text pasted into the chat), read it first; otherwise follow project instructions and conventions, and look for an existing **Plan file** at the supplied destination, the project's established plans location, then the repo root. Treat its decisions as the primary input. Ask only for missing context the plan depends on, and name any source you could not check
- read the relevant code to understand what needs to change (for non-code work: the relevant evidence and current drafts)
- open with the problem statement and success criteria (step 3) and the chosen solution (step 4), each rejected option in one line (if a step was skipped, say so and state your working version); then define scope and deliverables (including explicit out-of-scope)
- lay out phases: each a thin slice whose result can be checked, ordered by what blocks what, small enough for one session, each with an unticked checkbox; for code, name the interfaces the tests will go through
- identify risks and mitigations
- specify tests and validation (for non-code work: observable acceptance checks)
- add checkpoints between phases if useful
- state the first concrete action
- write the **Plan file** to the supplied destination or the project's established plans location; otherwise to a markdown file at the repo root (propose a path if none is given), and give its path. Without file writing, give the complete plan in chat labelled **Unsaved**: it becomes a save point only once someone stores it

Done when the **Plan file** is saved (or given as **Unsaved**) with its path stated. Next: `/s6-implement` for the first phase.
