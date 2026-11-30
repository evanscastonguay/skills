---
name: s5-plan
description: "Step 5 of 6: write a phased plan with scope, risks, tests, checkpoints and a first action."
disable-model-invocation: true
---

# Step 5: Plan

First principle: a written plan is a persistent save point the agent (and you) can resume from across sessions.

- if the user supplied a spec, ticket, plan or other source (a file, a link, or text pasted into the chat), read it first; otherwise follow project instructions and conventions, and read a spec or plan file at the repo root if one exists. Treat its decisions as the primary input. Ask only for missing context the plan depends on, and name any source you could not check
- read the relevant code to understand what needs to change (for non-code work: the relevant evidence and current drafts)
- define scope and deliverables (including explicit out-of-scope)
- lay out phased, testable steps (each phase proves something works)
- identify risks and mitigations
- specify tests and validation (for non-code work: observable acceptance checks)
- add checkpoints between phases if useful
- state the first concrete action
- write the plan to the supplied destination or the project's established plans location; otherwise to a markdown file at the repo root (propose a path if none is given). Without file writing, give the complete plan in chat labelled **Unsaved**: it becomes a save point only once someone stores it
