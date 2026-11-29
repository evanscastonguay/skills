---
"evanscastonguay-skills": minor
---

Skills now live in a group folder, `problem-solving` (s1-explore to s6-implement and s2-grill-me), with a README listing them, and the plugin manifest lists every skill path explicitly.

The six steps and s2-grill-me are now user-invoked: they run only when you type them. They set `disable-model-invocation: true` for Claude Code and `policy.allow_implicit_invocation: false` in `agents/openai.yaml` for Codex, and their descriptions are now short summaries.
