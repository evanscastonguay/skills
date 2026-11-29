# handoff

> **Archived.** Removed in 0.2.0, when this collection narrowed to the problem-solving method. Its replacement is `handoff` in [mattpocock/skills](https://github.com/mattpocock/skills/tree/main/skills/productivity/handoff).

## What it does

`handoff` compacts the conversation you are in into a **handoff document** that a fresh agent can read to continue the work. It saves the document where you tell it, or at your project's established handoff location, or otherwise in your operating system's temporary directory, never loose in the workspace.

It does not copy what is already written down. Specs, plans, ADRs, issues, commits and diffs are referenced by path or URL when the next agent can open them, so the document carries only the live thread: what is in flight, why, and what comes next. It also names the skills the next agent should reach for, and redacts keys, passwords and personal details.

## When to reach for it

You invoke this by typing `/handoff`, and the agent won't reach for it on its own. Pass a note about what the next session is for, and the document is written for that purpose.

Reach for this when the work has to continue somewhere this conversation cannot follow: a fresh session, a different agent or harness, a colleague. When you only need to see where the current session stands, use [fog](https://github.com/evanscastonguay/skills/blob/main/docs/productivity/fog.md) instead.

## What travels

The leading idea is the **handoff document** as a save point that travels. A plan file records the route; a handoff records where you are on it right now, in a form the next agent can pick up cold.

What goes in and what stays out:

| In the document | Left out |
| --- | --- |
| The work in flight, the reasoning behind it, the next step | Anything already captured in an artifact the next agent can open |
| Paths and URLs to those artifacts | Copies of their contents |
| A suggested-skills section | Secrets and personal details |

Without file writing, the agent gives the full document in chat labelled **Unsaved**; it reaches the next session only if you carry it there.

## Common questions

**Why doesn't the agent start it on its own any more?**

Since 0.2.0 `handoff` is user-invoked, in both Claude Code and Codex. Writing a handoff means ending or splitting the work, which is your call, so it runs only when you type `/handoff`.

## It's working if

- You know the document's path when the skill finishes.
- The document is much shorter than the conversation, and specs, issues and diffs appear in it as paths and URLs.
- A fresh agent given only the document starts working instead of asking you to re-explain the setup.
- The suggested-skills section names the skill you would have reached for yourself.
- Nothing in it is a key, a token or a password.

## Where it fits

`handoff` is a **reach-for-it-anytime standalone** that works between sessions rather than inside the chain. Its neighbours are [s5-plan](https://github.com/evanscastonguay/skills/blob/main/docs/problem-solving/s5-plan.md), because a plan file is the durable save point a handoff points at instead of copying, and [fog](https://github.com/evanscastonguay/skills/blob/main/docs/productivity/fog.md), because it orients you inside a session where `handoff` carries the work out of one. For the whole collection, see [the README reference](https://github.com/evanscastonguay/skills#reference).
