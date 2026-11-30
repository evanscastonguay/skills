---
"problem-solving": minor
---

The plugin now installs in more agents and chat apps, and in Claude Code with one command:

```bash
claude plugin install problem-solving --marketplace evanscastonguay/skills
```

- Cursor, GitHub Copilot and other agents that read the vendor-neutral Agent Plugins format can install the same plugin folder; Factory Droid installs it as `problem-solving@skills`. The README lists every route, with how to start a step in each.
- Each release now carries upload zips for apps that install by upload: the whole plugin for ChatGPT and Claude, and one zip per step for claude.ai skills, Gemini, Microsoft Copilot and Perplexity.
- Each step's description now says it loads only when you name it, so agents that ignore the "only when asked" setting (OpenCode, Goose, Gemini CLI, ChatGPT) are told to wait until asked. Where an agent lets you, also turn off automatic use per skill. Claude Code and Codex behave as before.
- Steps refer to each other by bare name (`s2-clarify`), which reads right whether your agent starts skills with `/`, `$` or `@`.
