---
name: s2-interview
description: "Step 2 variant: question a plan one decision at a time until every decision in it is settled. Load only when the user names s2-interview; never pick it from the task alone."
disable-model-invocation: true
---

# Step 2 variant: Interview

Use instead of s2-clarify when a plan or design holds many decisions that depend on each other. First principle: settle each decision before anything that depends on it.

## Process

- list the open decisions in the plan, ordered so that each one comes before the decisions that depend on it
- take one decision per turn: ask a single question, and give your recommended answer with the reason for it
- before asking, look for the answer yourself: in the codebase for code work, in the supplied material and the sources you can reach otherwise. State what you found instead of asking. If a fact sits in a source you cannot access, say so, and ask only when the decision depends on it
- when the options are known, offer them as a short multiple-choice list
- when an answer reopens an earlier decision or raises new ones, add them to the list and say so
- keep going until no decision is open; do not stop at the first plausible answer

## Finish

- summarize every decision and the choice made on it
- name any decision left open on purpose, and what it waits on
- do not act on the plan until the user confirms you share an understanding of it

Done when every decision is settled or left open on purpose, and the user confirms the summary. Next: `s3-define`.
