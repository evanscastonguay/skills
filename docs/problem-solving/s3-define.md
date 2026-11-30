# s3-define

## What it does

`s3-define` writes the problem down: a one-sentence problem statement, why it matters, the constraints and context, the success criteria, and the assumptions and unknowns.

It describes the problem, not a solution. The statement says what is wrong and how you will know it is fixed; choosing how to fix it is left to the next step. The success criteria are the part everything after this step is measured against.

## When to use it

Only you start it, by typing its name: `/s3-define` in Claude Code, `$problem-solving:s3-define` in Codex; the agent is told never to run it unasked.

Use it when the request is clear but "done" is not: when two people could finish the work and disagree about whether it succeeded, or when the request arrived as a solution ("add caching") and the underlying problem has not been said out loud. If the request itself is still ambiguous, use [s2-clarify](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s2-clarify.md) first.

## Define the win

The leading idea is **define the win**. Without a stated destination, work is just movement: it can be fast and still go nowhere useful. The definition has five parts, each answering a different question:

| Part | The question it answers |
| --- | --- |
| Problem statement | What is wrong, in one sentence? |
| Impact | Why does it matter? |
| Constraints and context | What must not change? |
| Success criteria | How will we know it is done? |
| Assumptions and unknowns | What are we taking on faith, and what do we not know yet? |

The assumptions and unknowns are where risk hides. Writing them down turns a silent bet into one the next steps can test.

## Common questions

**Why doesn't the agent start it on its own any more?**

Since 0.2.0 every step of the six-step method is user-invoked, in both Claude Code and Codex. The steps change what the agent does next, so they run only when you type them.

## It's working if

- The problem statement is one sentence and names no solution.
- Each success criterion is something you could check, ideally with a number or an observable outcome.
- The constraints include at least one thing that must not change.
- At least one assumption is written down that you had not said out loud.

## Where it fits

`s3-define` is the third **chain step**: `s1-explore → s2-clarify → s3-define → s4-solutions → s5-plan → s6-implement`. [s4-solutions](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s4-solutions.md) comes next, because options can only be compared against criteria that exist, and [s6-implement](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s6-implement.md) verifies the finished change against the same criteria. For the whole collection, see [the README reference](https://github.com/evanscastonguay/skills#reference).
