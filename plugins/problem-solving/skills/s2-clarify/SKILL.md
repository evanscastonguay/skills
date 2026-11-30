---
name: s2-clarify
description: "Step 2 of 6: ask targeted multiple-choice questions until the request is clear. Load only when the user names s2-clarify; never pick it from the task alone."
disable-model-invocation: true
---

# Step 2: Clarify

For a request with a few unclear points. For a plan with many decisions that depend on each other, use `s2-interview` instead.

- ask one numbered batch of multiple-choice questions on the points most likely to be misunderstood, each with your recommended answer, worded so that "yes" accepts it
- look facts up yourself; ask the user only for decisions
- restate the agreed scope, including what is out of scope

Done when no ambiguity in scope is left open and the user confirms the restated scope. Next: `s3-define`.
