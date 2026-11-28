# Optional global rules

The skills do not need these rules, and no install route adds them. They are the always-on conversation rules from the original collection. If you want them, copy the block below into your own global instructions by hand, for example `~/.claude/CLAUDE.md` for Claude Code, `~/.codex/AGENTS.md` for Codex, or a Cursor User Rule. To stop using them, delete the block.

The last rule names the `fog` skill. Copy it only if you have installed the collection. Under the Claude Code plugin the skill is `/evanscastonguay-skills:fog`.

```markdown
## Keep the user oriented

- Before asking a question, give one line on where we are (phase and step) and one line on what the question refers to, in plain words. Ask one decision at a time, say what each option changes for the user, and recommend one.
- Never use a bare code or nickname (P4, #74, N1, "option B", a branch or bug name). Attach its meaning the first time in each message: "P4 (live test + speed tuning)".
- When the user seems lost, or asks where we are, use the `fog` skill.
```
