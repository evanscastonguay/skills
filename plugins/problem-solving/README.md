# problem-solving

A six-step problem-solving method for coding agents, one skill per step. The agent explores what exists, clarifies the request, writes the problem down with its success criteria, compares three distinct solutions, plans in phases, and implements in small test-first changes. The steps work for research, writing, strategy and decisions as well as code. Run them in order, or reach for one step on its own.

## Install

```bash
claude plugin marketplace add evanscastonguay/skills
claude plugin install problem-solving@evanscastonguay
```

Other agents and editable copies: see the [repository README](https://github.com/evanscastonguay/skills#installation).

## User-invoked

These run only when you type their name. Each sets `disable-model-invocation: true` in `SKILL.md` for Claude Code and `policy.allow_implicit_invocation: false` in `agents/openai.yaml` for Codex.

- **[s1-explore](./skills/s1-explore/SKILL.md)**: Step 1 of 6. Understand a codebase or subject before changing anything.
- **[s2-clarify](./skills/s2-clarify/SKILL.md)**: Step 2 of 6. Ask targeted multiple-choice questions until the request is clear.
- **[s2-interview](./skills/s2-interview/SKILL.md)**: Step 2 variant. Question a plan one decision at a time until every decision in it is settled.
- **[s3-define](./skills/s3-define/SKILL.md)**: Step 3 of 6. Write the problem statement, constraints and success criteria.
- **[s4-solutions](./skills/s4-solutions/SKILL.md)**: Step 4 of 6. Compare three distinct solutions and recommend the simplest effective one.
- **[s5-plan](./skills/s5-plan/SKILL.md)**: Step 5 of 6. Write a phased plan with scope, risks, tests, checkpoints and a first action.
- **[s6-implement](./skills/s6-implement/SKILL.md)**: Step 6 of 6. Small change, test, self-review and pull request loop.

## License

MIT.
