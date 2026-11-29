# s2-clarify

## What it does

`s2-clarify` turns a vague request into a clear one by asking targeted questions until the scope is agreed. It focuses on the parts of the request most likely to be misunderstood, and confirms understanding and scope before anything else happens.

Its questions are multiple-choice. The agent has to name the ambiguity and lay out the readings it sees, and you pick one. That is faster to answer than an open question, and it exposes the agent's interpretation before it acts on it.

## When to reach for it

You invoke this by typing `/s2-clarify`, and the agent won't reach for it on its own.

Reach for this when the request is short, ambiguous or open to more than one reading, and a wrong guess would waste the work that follows. Pick between the two step-2 skills by the size of what is unclear:

| Your situation | Where to go |
| --- | --- |
| A request with a few unclear points | `s2-clarify` |
| A plan or design with many branching decisions that depend on each other | [s2-grill-me](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s2-grill-me.md) |
| You do not yet understand the code or material the request is about | [s1-explore](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s1-explore.md) first |

## Name the ambiguity, then pick

The leading idea is **multiple-choice clarification**. An open question ("what do you mean by faster?") hands the work back to you. A multiple-choice question ("faster page load, faster build, or faster checkout flow?") shows you what the agent thinks the options are. A wrong or missing option is itself a finding: it tells you where the agent's picture of the request is off.

The step is short on purpose. It stops at the questions that matter for the work ahead, not at every detail that could be asked.

## Common questions

**Why doesn't the agent start it on its own any more?**

Since 0.2.0 every step of the six-step method is user-invoked, in both Claude Code and Codex. The steps change what the agent does next (a long read, an interview, a branch), so they run only when you type them. Type `/s2-clarify` to start it.

## It's working if

- Each question offers concrete options you can answer with a letter or a word.
- The questions target the parts you would have expected to be misread, not trivia.
- It ends by restating the request and its scope, and waits for your confirmation.
- No work on the change starts before that confirmation.

## Where it fits

`s2-clarify` is the second **chain step**: `s1-explore → s2-clarify → s3-define → s4-solutions → s5-plan → s6-implement`. [s2-grill-me](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s2-grill-me.md) is its heavier alternative for the same step, and [s3-define](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s3-define.md) comes next, because a clear request is what a problem statement is written from. For the whole collection, see [the README reference](https://github.com/evanscastonguay/skills#reference).
