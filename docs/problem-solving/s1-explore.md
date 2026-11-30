# s1-explore

## What it does

`s1-explore` builds an understanding of a codebase or a subject: what it does, how it works, and why it exists. It first checks that what it reads is current, then traces the main flows, notes the dependencies and conventions, and hands you a summary of what it found.

It changes nothing. The step ends when you have answered the questions whose answers would change the next step, and only then does any change begin. Along the way it keeps what it observed apart from what it assumed, and a source it could not open is reported as a limit, never as evidence.

## When to use it

Only you start it, by typing its name: `/s1-explore` in Claude Code, `$problem-solving:s1-explore` in Codex; the agent is told never to run it unasked.

Use it when you are about to change something you (or the agent) have not read yet: an unfamiliar repo, an inherited module, a document set you are about to rewrite. It works the same way without a codebase: point it at research notes, a strategy draft or a decision memo, and it maps purpose, audience, evidence and open questions instead of entry points and call flows. When you already understand the material and the doubt is about what you are being asked to do, use [s2-clarify](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s2-clarify.md) instead.

## Scout before you move

The leading idea is **scouting**. A good player does not sprint into unknown terrain; they reveal the map first. An agent that edits code it has not read is sprinting: it fills the gaps with guesses, and every guess costs more to unwind the further the change travels.

Scouting starts by checking the map is current. A branch behind its remote, or work already in flight on other branches, can make what the agent reads out of date, and every later step would build on it.

The output is a short map you can check:

- whether the source is current, and what is in flight
- purpose and core features
- architecture and the main call flow
- data flow, key components and external dependencies
- the patterns and conventions the change will have to respect, and anything that duplicates or conflicts
- what was inspected, and what could not be

The questions at the end are the point of the step: not "did I get it right?" but the ones whose answers would change what happens next. If the summary is wrong, it is cheap to correct now and expensive to discover in a pull request.

## Common questions

**Why doesn't the agent start it on its own any more?**

Since 0.2.0 every step of the six-step method is user-invoked, in both Claude Code and Codex. The steps change what the agent does next (a long read, an interview, a branch), so they run only when you type them.

## It's working if

- No file has changed by the end of the step.
- The summary names the files and sources it actually read, and says which ones it could not open.
- Facts and guesses are labelled differently ("the README says", "I assume").
- It says whether the branch is behind its remote or has work in flight.
- It ends with the questions whose answers would change the next step, and proposes nothing before you answer.
- The summary contains something you did not already know, or corrects something you assumed.

## Where it fits

`s1-explore` is the first **chain step**: `s1-explore → s2-clarify → s3-define → s4-solutions → s5-plan → s6-implement`. Its next neighbour is [s2-clarify](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s2-clarify.md), because once the terrain is known the open question is what you are being asked to do. For the whole collection, see [the README reference](https://github.com/evanscastonguay/skills#reference).
