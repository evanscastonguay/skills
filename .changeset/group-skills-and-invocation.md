---
"evanscastonguay-skills": minor
---

Skills are now grouped into folders: `problem-solving` (s1-explore to s6-implement and s2-grill-me) and `engineering` (tdd). Each group has a README listing its skills as user-invoked or model-invoked, and the plugin manifest lists every skill path explicitly.

The six steps and s2-grill-me are now user-invoked: they run only when you type them. They set `disable-model-invocation: true` for Claude Code and `policy.allow_implicit_invocation: false` in `agents/openai.yaml` for Codex, and their descriptions are now short summaries. tdd stays model-invoked, so the assistant can still start it on its own; it carries Codex metadata with a display name and short description. s6-implement now calls the tdd skill through the Skill tool.
