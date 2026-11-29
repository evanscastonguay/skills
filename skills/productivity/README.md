# Productivity

General workflow tools, not code-specific.

## User-invoked

Reachable only when you type them (Claude Code: `disable-model-invocation: true`; Codex: `policy.allow_implicit_invocation: false` in `agents/openai.yaml`).

- **[handoff](./handoff/SKILL.md)**: Compact the current conversation into a handoff document for another agent to pick up.

## Model-invoked

Model- or user-reachable (rich trigger phrasing so the model can reach for them).

- **[fog](./fog/SKILL.md)**: Rebuild a plain-language "you are here" page for a long session (goal, done, doing, remaining, what waits on you) and save it as `fog.html`.
- **[ubiquitous-language](./ubiquitous-language/SKILL.md)**: Extract a domain glossary from the conversation, flagging ambiguities and proposing canonical terms.
