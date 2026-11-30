---
"problem-solving": minor
---

The plugin is renamed `problem-solving` (it was `evanscastonguay-skills`) and gains an icon, ready for the Claude plugin directory. The skills keep their names; in Claude Code they now show as `/problem-solving:s1-explore` and so on. Existing plugin installs do not follow the rename, so reinstall once:

```bash
claude plugin uninstall evanscastonguay-skills@evanscastonguay
claude plugin marketplace update evanscastonguay
claude plugin install problem-solving@evanscastonguay
```

For Codex, remove `evanscastonguay-skills@evanscastonguay`, run `codex plugin marketplace upgrade evanscastonguay`, then `codex plugin add problem-solving@evanscastonguay`. Copies from the skills CLI are unaffected.

- The plugin now lives in `plugins/problem-solving/`, so installing it never brings the repository's dev tooling with it.
- The README starts with a quick start that runs the six steps on one example.
- `CONTRIBUTING.md` and bug and idea issue forms say where a report goes and what makes a change land.
