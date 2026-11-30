# s4-solutions

## What it does

`s4-solutions` finds the core of the problem from first principles, lays out options for solving it, and recommends one with its reasoning.

It always gives three genuinely distinct options, from conservative to innovative, each a real contender, and compares them against the constraints and success criteria from step 3 before recommending one. The recommendation is the simplest option that addresses the core of the problem, not the most impressive one, and it says what it gives up.

## When to use it

Only you start it, by typing its name: `/s4-solutions` in Claude Code, `$problem-solving:s4-solutions` in Codex; the agent is told never to run it unasked.

Use it when the problem is defined and more than one way to solve it is plausible, especially when the first idea that came to mind is already pulling everyone toward it. If the problem and its success criteria are not written down yet, use [s3-define](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s3-define.md) first; without criteria, options cannot be compared.

## Three routes, one recommendation

The leading idea is **three routes**. The first workable solution tends to win by default, whether or not it was the simplest. Requiring three options that differ in kind (a quick patch, a structural fix, a staged rollout), not three variations of one idea, forces the comparison that the default skips.

The comparison is the other half. Each option is measured against the criteria you already agreed in [s3-define](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s3-define.md), not against a generic list of pros and cons. "It's better" is not a finding; "meets the deadline but drops offline support" is. A straw man, an option nobody would pick, only makes the favourite look good, so every option must be one you could defend. The recommendation then states its reasons and its trade-off, so you can disagree with the reasoning and not just the conclusion. The step ends when you confirm the choice.

## Common questions

**Why doesn't the agent start it on its own any more?**

Since 0.2.0 every step of the six-step method is user-invoked, in both Claude Code and Codex. The steps change what the agent does next, so they run only when you type them.

## It's working if

- The three options would lead to visibly different work, not the same change with different names.
- Each option is compared against the success criteria from step 3, concretely enough to check.
- The recommendation is decisive, explains why it beats the other two, and says what it gives up.
- It waits for you to confirm the choice before any planning starts.
- The recommended option is the one with the least machinery that still solves the core problem.

## Where it fits

`s4-solutions` is the fourth **chain step**: `s1-explore → s2-clarify → s3-define → s4-solutions → s5-plan → s6-implement`. It compares options against the criteria from [s3-define](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s3-define.md), and [s5-plan](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s5-plan.md) turns the chosen option into phased work. For the whole collection, see [the README reference](https://github.com/evanscastonguay/skills#reference).
