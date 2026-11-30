# s2-clarify

## What it does

`s2-clarify` turns a vague request into a clear one in a single round: one numbered batch of multiple-choice questions, then a restatement of the agreed scope, including what is out of scope. It aims the questions at the parts of the request most likely to be misunderstood, and every question carries the agent's recommended answer, worded so that "yes" accepts it.

The agent looks facts up itself and asks you only for decisions. You answer the whole batch at once, often with a few letters or a "yes", and confirm the restated scope before anything else happens.

## When to use it

Only you can start it, by typing `/s2-clarify`; the agent never runs it unasked.

Use it when the request is short, ambiguous or open to more than one reading, and a wrong guess would waste the work that follows. Pick between the two step-2 skills by the size of what is unclear:

| If you are here | Run |
| --- | --- |
| A request with a few unclear points | `s2-clarify` |
| A plan or design with many branching decisions that depend on each other | [s2-interview](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s2-interview.md) |
| You do not yet understand the code or material the request is about | [s1-explore](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s1-explore.md) first |

## Name the ambiguity, then pick

The leading idea is **multiple-choice clarification**. An open question ("what do you mean by faster?") hands the work back to you. A multiple-choice question ("faster page load, faster build, or faster checkout flow?") shows you what the agent thinks the options are. A wrong or missing option is itself a finding: it tells you where the agent's picture of the request is off. The recommended answer goes one step further: where the agent's guess is right, you confirm it with a word.

## The restated scope

The step ends on the **agreed scope**, not on the answers. Naming what is out of scope is what stops the work from growing later: a reader sees at once what the agent will leave alone. The step is short on purpose. One batch covers the questions that matter for the work ahead, not every detail that could be asked.

## Common questions

**Why doesn't the agent start it on its own any more?**

Since 0.2.0 every step of the six-step method is user-invoked, in both Claude Code and Codex. The steps change what the agent does next (a long read, an interview, a branch), so they run only when you type them. Type `/s2-clarify` to start it.

## It's working if

- You get one numbered batch of questions, each with concrete options and a recommended answer you can accept with "yes".
- Questions you could answer by reading the repo never reach you; the agent read it.
- It ends by restating the scope with an explicit out-of-scope list, and waits for your confirmation.
- No work on the change starts before that confirmation, and the agent points you to `/s3-define` next.

## Where it fits

`s2-clarify` is the second **chain step**: `s1-explore → s2-clarify → s3-define → s4-solutions → s5-plan → s6-implement`. [s2-interview](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s2-interview.md) is its heavier alternative for the same step, and [s3-define](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s3-define.md) comes next, because a clear request is what a problem statement is written from. For the whole collection, see [the README reference](https://github.com/evanscastonguay/skills#reference).
