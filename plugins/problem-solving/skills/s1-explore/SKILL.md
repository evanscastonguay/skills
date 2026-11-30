---
name: s1-explore
description: "Step 1 of 6: understand a codebase or subject before changing anything. Load only when the user names s1-explore; never pick it from the task alone."
disable-model-invocation: true
---

# Step 1: Explore

First principle: understand what the system DOES, how it WORKS, and why it EXISTS, before changing anything.

Start from the source the user supplied, then existing project instructions and conventions; ask only for a necessary source that is missing.

- check that the source is current: for code, the branch against its remote and any work in flight (open branches, pull requests); for documents, the latest version
- trace the main flow from the entry point through the key modules
- map data flow, external dependencies and integrations
- note conventions, patterns, and anything that duplicates or conflicts
- report what you inspected and keep observed facts apart from assumptions (a source you could not open is a stated limit, not evidence); then summarize purpose, features, architecture, key components and call flows

For research, writing, strategy, or decisions without a codebase, apply the same method to the supplied material: map purpose, audience, evidence, key concepts and how they relate, constraints, and open questions; then summarize as above.

Done when the summary is given and the user has answered the questions whose answers would change the next step. Next: `s2-clarify`, or `s2-interview` for a plan with many dependent decisions.
