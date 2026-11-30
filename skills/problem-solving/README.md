# Problem solving

The six-step method, one skill per step, plus an interview variant of step 2.

## User-invoked

These run only when you type their name. Each sets `disable-model-invocation: true` in `SKILL.md` for Claude Code and `policy.allow_implicit_invocation: false` in `agents/openai.yaml` for Codex.

- **[s1-explore](./s1-explore/SKILL.md)**: Step 1 of 6. Understand a codebase or subject before changing anything.
- **[s2-clarify](./s2-clarify/SKILL.md)**: Step 2 of 6. Ask one batch of multiple-choice questions, then restate the agreed scope.
- **[s2-interview](./s2-interview/SKILL.md)**: Step 2 variant. Question a plan one decision at a time until every decision in it is settled.
- **[s3-define](./s3-define/SKILL.md)**: Step 3 of 6. Write the problem statement, constraints and success criteria.
- **[s4-solutions](./s4-solutions/SKILL.md)**: Step 4 of 6. Compare three distinct solutions and recommend the simplest effective one.
- **[s5-plan](./s5-plan/SKILL.md)**: Step 5 of 6. Write the Plan file: problem, success criteria, chosen solution and phases sized for one session.
- **[s6-implement](./s6-implement/SKILL.md)**: Step 6 of 6. Implement one phase test-first, self-review, open a pull request and tick the phase off in the Plan file.
