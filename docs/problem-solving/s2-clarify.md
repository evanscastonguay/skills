# s2-clarify

## What it does

`s2-clarify` turns a vague request into a clear one by asking targeted questions until the scope is agreed. It focuses on the parts of the request most likely to be misunderstood, and confirms understanding and scope before anything else happens.

Its questions come in one numbered batch, multiple-choice, each with the agent's recommended answer and worded so that "yes" accepts it. The agent has to name the ambiguity and lay out the readings it sees, and you pick one. Facts it can look up, it looks up; it asks you only for decisions. That is faster to answer than an open question, and it exposes the agent's interpretation before it acts on it.

## When to use it

Only you start it, by typing its name: `/s2-clarify` in Claude Code, `$problem-solving:s2-clarify` in Codex; the agent is told never to run it unasked.

Use it when the request is short, ambiguous or open to more than one reading, and a wrong guess would waste the work that follows. Pick between the two step-2 skills by the size of what is unclear:

| If you are here | Run |
| --- | --- |
| A request with a few unclear points | `s2-clarify` |
| A plan or design with many branching decisions that depend on each other | [s2-interview](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s2-interview.md) |
| You do not yet understand the code or material the request is about | [s1-explore](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s1-explore.md) first |

## Name the ambiguity, then pick

The leading idea is **multiple-choice clarification**. An open question ("what do you mean by faster?") hands the work back to you. A multiple-choice question ("faster page load, faster build, or faster checkout flow?") shows you what the agent thinks the options are. A wrong or missing option is itself a finding: it tells you where the agent's picture of the request is off.

The step is short on purpose. It stops at the questions that matter for the work ahead, not at every detail that could be asked.

## Common questions

**Why doesn't the agent start it on its own any more?**

Since 0.2.0 every step of the six-step method is user-invoked, in both Claude Code and Codex. The steps change what the agent does next (a long read, an interview, a branch), so they run only when you type them.

## It's working if

- Each question offers concrete options and a recommended answer; "yes" accepts that answer.
- No question asks for something the agent could have read in the repo.
- The questions target the parts you would have expected to be misread, not trivia.
- It ends by restating the request and its scope, including what is out of scope, and waits for your confirmation.
- No work on the change starts before that confirmation.

## Where it fits

`s2-clarify` is the second **chain step**: `s1-explore → s2-clarify → s3-define → s4-solutions → s5-plan → s6-implement`. [s2-interview](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s2-interview.md) is its heavier alternative for the same step, and [s3-define](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s3-define.md) comes next, because a clear request is what a problem statement is written from. For the whole collection, see [the README reference](https://github.com/evanscastonguay/skills#reference).
