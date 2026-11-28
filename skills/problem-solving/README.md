# Problem solving

The six-step method, one skill per step, plus a grilling interview for step 2.

## User-invoked

Reachable only when you type them (Claude Code: `disable-model-invocation: true`; Codex: `policy.allow_implicit_invocation: false` in `agents/openai.yaml`).

- **[s1-explore](./s1-explore/SKILL.md)**: Step 1 of 6. Understand a codebase or subject before changing anything.
- **[s2-clarify](./s2-clarify/SKILL.md)**: Step 2 of 6. Ask targeted multiple-choice questions until the request is clear.
- **[s2-grill-me](./s2-grill-me/SKILL.md)**: A relentless interview about a plan or design until every branch of the decision is settled.
- **[s3-define](./s3-define/SKILL.md)**: Step 3 of 6. Write the problem statement, constraints and success criteria.
- **[s4-solutions](./s4-solutions/SKILL.md)**: Step 4 of 6. Compare three distinct solutions and recommend the simplest effective one.
- **[s5-plan](./s5-plan/SKILL.md)**: Step 5 of 6. Write a phased plan with scope, risks, tests, checkpoints and a first action.
- **[s6-implement](./s6-implement/SKILL.md)**: Step 6 of 6. Small change, test, self-review and pull request loop, driving `/tdd` for test-first work.
