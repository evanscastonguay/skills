# Coexist with other skill collections

The collection must install on its own and also sit beside other skill collections in the same agent without conflict. The likeliest neighbour is a broad engineering collection that has its own spec, ticket and triage skills and model-invoked skills such as a grilling interview, `tdd`, `pr` and `code-review`. So the collection ships no issue-tracker workflow, treats a spec, ticket or plan only as a **Source** the person supplies, names no skill outside itself, and avoids trigger words that another collection's model-invoked skills react to. `npm run check` enforces the last two on every file a promoted skill ships. This is a deliberate departure from the pattern of keeping such rules as prose only: until 0.3.0, `s6-implement` called a `tdd` skill from another collection when one was installed, and only a review caught it.

Names cannot clash: every skill is `s<N>-<name>`, and the plugin and marketplace are named `evanscastonguay-skills` and `evanscastonguay`. Trigger words can. The step-2 variant was named `s2-grill-me`, and typing it put "grill" in the conversation, which can start another collection's model-invoked grilling skill beside it, with an incompatible protocol (every open question at once, against one decision per turn). It is renamed `s2-interview` in 0.3.0, while the collection is pre-1.0.

## Considered options

- **Ship spec, ticket and triage skills.** Rejected: that is a delivery workflow bound to an issue tracker and per-repo setup, a different product from a six-step thinking method that also runs in a chat with no repository, and it would duplicate the neighbour's skills.
- **Remove every mention of spec, ticket and plan.** Rejected: they name things a person supplies, not another collection's skills, and they are how output from a tracker, or from another collection, reaches a step. Steps read them only if supplied, and work without them.
- **Keep `s2-grill-me` and rely on the harness, or add a "this skill takes precedence" line.** Rejected: a harness cannot tell which interview the person meant, and a precedence line aimed at another collection names it by implication and goes stale.
- **Add precedence lines for overlapping model-invoked skills (`tdd`, `pr`, `code-review`).** Rejected: they complement a step (test-first, a pull request body, a review) rather than contradict it.
- **Keep the rules as prose only.** Rejected for the reason above.
